const express = require('express')
const { body, validationResult } = require('express-validator')
const Transaction = require('../models/Transaction')
const { auth, adminOnly } = require('../middleware/auth')

const router = express.Router()

// All transaction routes are scoped to the logged-in user (createdBy)

// ── GET all with filters ──────────────────────────────────────────────────────
router.get('/', auth, async (req, res) => {
  try {
    const { type, category, startDate, endDate, search, sortBy = 'date', sortOrder = 'desc', limit = 100 } = req.query

    const filter = { createdBy: req.user._id }

    if (type && type !== 'all') filter.type = type
    if (category && category !== 'all') filter.category = category
    if (startDate || endDate) {
      filter.date = {}
      if (startDate) filter.date.$gte = new Date(startDate)
      if (endDate) filter.date.$lte = new Date(endDate + 'T23:59:59')
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { note: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ]
    }

    const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 }
    const transactions = await Transaction.find(filter).sort(sort).limit(parseInt(limit))
    const total = await Transaction.countDocuments(filter)

    res.json({ transactions, total })
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// ── GET summary ───────────────────────────────────────────────────────────────
router.get('/summary', auth, async (req, res) => {
  try {
    const { year } = req.query
    const filter = { createdBy: req.user._id }

    if (year) {
      filter.date = {
        $gte: new Date(`${year}-01-01`),
        $lte: new Date(`${year}-12-31T23:59:59`),
      }
    }

    const [incomeRes, expenseRes] = await Promise.all([
      Transaction.aggregate([{ $match: { ...filter, type: 'income' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
      Transaction.aggregate([{ $match: { ...filter, type: 'expense' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    ])

    const totalIncome = incomeRes[0]?.total || 0
    const totalExpenses = expenseRes[0]?.total || 0

    res.json({
      totalBalance: totalIncome - totalExpenses,
      totalIncome,
      totalExpenses,
      savingsRate: totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome * 100).toFixed(1) : 0,
    })
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── GET monthly trends ────────────────────────────────────────────────────────
router.get('/monthly-trends', auth, async (req, res) => {
  try {
    const { months = 6 } = req.query
    const startDate = new Date()
    startDate.setMonth(startDate.getMonth() - parseInt(months) + 1)
    startDate.setDate(1)
    startDate.setHours(0, 0, 0, 0)

    const trends = await Transaction.aggregate([
      { $match: { createdBy: req.user._id, date: { $gte: startDate } } },
      {
        $group: {
          _id: { year: { $year: '$date' }, month: { $month: '$date' }, type: '$type' },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ])

    const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
    const map = {}
    trends.forEach(item => {
      const key = `${item._id.year}-${item._id.month}`
      if (!map[key]) map[key] = { month: MONTHS[item._id.month - 1], year: item._id.year, income: 0, expense: 0 }
      if (item._id.type === 'income') map[key].income = item.total
      if (item._id.type === 'expense') map[key].expense = item.total
    })

    res.json(Object.values(map))
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── GET category breakdown ────────────────────────────────────────────────────
router.get('/category-breakdown', auth, async (req, res) => {
  try {
    const { type = 'expense', year } = req.query
    const filter = { createdBy: req.user._id, type }

    if (year) {
      filter.date = {
        $gte: new Date(`${year}-01-01`),
        $lte: new Date(`${year}-12-31T23:59:59`),
      }
    }

    const breakdown = await Transaction.aggregate([
      { $match: filter },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ])

    res.json(breakdown.map(item => ({ category: item._id, total: item.total, count: item.count })))
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── CREATE ────────────────────────────────────────────────────────────────────
router.post('/', auth, adminOnly, [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be a positive number'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('category').notEmpty().withMessage('Category is required'),
  body('date').optional().isISO8601().withMessage('Invalid date format'),
], async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg })
    }

    const { title, amount, type, category, date, note } = req.body

    const transaction = new Transaction({
      title,
      amount: Math.abs(parseFloat(amount)),
      type,
      category,
      date: date ? new Date(date) : new Date(),
      note: note || '',
      createdBy: req.user._id,
    })

    await transaction.save()
    res.status(201).json(transaction)
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message })
  }
})

// ── UPDATE ────────────────────────────────────────────────────────────────────
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, createdBy: req.user._id })
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' })
    }

    const { title, amount, type, category, date, note } = req.body
    if (title) transaction.title = title
    if (amount) transaction.amount = Math.abs(parseFloat(amount))
    if (type) transaction.type = type
    if (category) transaction.category = category
    if (date) transaction.date = new Date(date)
    if (note !== undefined) transaction.note = note

    await transaction.save()
    res.json(transaction)
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ── DELETE ────────────────────────────────────────────────────────────────────
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id })
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' })
    }
    res.json({ message: 'Transaction deleted successfully' })
  } catch (error) {
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
