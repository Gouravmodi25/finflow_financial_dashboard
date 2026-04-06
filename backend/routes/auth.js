const express = require('express')
const jwt = require('jsonwebtoken')
const { body, validationResult } = require('express-validator')
const User = require('../models/User')
const { auth } = require('../middleware/auth')

const router = express.Router()

const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'changeme_secret',
    { expiresIn: '7d' }
  )
}

// ── Register ──────────────────────────────────────────────────────────────────
router.post('/register', [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Invalid email address'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['admin', 'viewer']).withMessage('Role must be admin or viewer'),
], async (req, res) => {
  try {
    // Validation errors
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: errors.array()[0].msg,
        errors: errors.array(),
      })
    }

    const { name, email, password, role } = req.body

    // Check if email already exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists' })
    }

    // Create user
    const user = new User({
      name,
      email,
      password,
      role: role || 'viewer',
      lastLogin: new Date(),
    })

    await user.save()

    const token = generateToken(user._id)

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: user.toSafeObject(),
    })
  } catch (error) {
    console.error('Register error:', error)
    res.status(500).json({ message: 'Server error during registration' })
  }
})

// ── Login ─────────────────────────────────────────────────────────────────────
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Invalid email address'),
  body('password').notEmpty().withMessage('Password is required'),
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg })
    }

    const { email, password } = req.body

    // Find user
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account has been deactivated' })
    }

    // Check password
    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' })
    }

    // Update last login
    user.lastLogin = new Date()
    await user.save()

    const token = generateToken(user._id)

    res.json({
      message: 'Login successful',
      token,
      user: user.toSafeObject(),
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ message: 'Server error during login' })
  }
})

// ── Get current user ──────────────────────────────────────────────────────────
router.get('/me', auth, async (req, res) => {
  res.json(req.user.toSafeObject())
})

// ── Update profile ────────────────────────────────────────────────────────────
router.put('/profile', auth, [
  body('name').optional().trim().isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),
  body('currentPassword').optional().notEmpty(),
  body('newPassword').optional().isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg })
    }

    const { name, currentPassword, newPassword } = req.body
    const user = await User.findById(req.user._id)

    if (name) user.name = name

    // Change password flow
    if (currentPassword && newPassword) {
      const isMatch = await user.comparePassword(currentPassword)
      if (!isMatch) {
        return res.status(400).json({ message: 'Current password is incorrect' })
      }
      user.password = newPassword
    }

    await user.save()
    res.json({ message: 'Profile updated successfully', user: user.toSafeObject() })
  } catch (error) {
    console.error('Profile update error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// ── Switch role (admin can change any user, user can demo-switch) ─────────────
router.patch('/switch-role', auth, async (req, res) => {
  try {
    const { role } = req.body
    if (!['admin', 'viewer'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' })
    }
    const user = await User.findById(req.user._id)
    user.role = role
    await user.save()
    res.json({ message: 'Role updated', role: user.role })
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
