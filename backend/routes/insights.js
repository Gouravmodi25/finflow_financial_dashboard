const express = require('express')
const Transaction = require('../models/Transaction')
const { auth } = require('../middleware/auth')

const router = express.Router()

router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user._id
    const now = new Date()
    const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const lastMonthEnd  = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59)
    const yearStart = new Date(now.getFullYear(), 0, 1)

    const [topCat, thisMonthExp, lastMonthExp, thisMonthInc, lastMonthInc] = await Promise.all([
      Transaction.aggregate([
        { $match: { createdBy: userId, type: 'expense', date: { $gte: yearStart } } },
        { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { total: -1 } },
        { $limit: 1 },
      ]),
      Transaction.aggregate([
        { $match: { createdBy: userId, type: 'expense', date: { $gte: thisMonthStart } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        { $match: { createdBy: userId, type: 'expense', date: { $gte: lastMonthStart, $lte: lastMonthEnd } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        { $match: { createdBy: userId, type: 'income', date: { $gte: thisMonthStart } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        { $match: { createdBy: userId, type: 'income', date: { $gte: lastMonthStart, $lte: lastMonthEnd } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
    ])

    const thisExp = thisMonthExp[0]?.total || 0
    const lastExp = lastMonthExp[0]?.total || 0
    const thisInc = thisMonthInc[0]?.total || 0
    const lastInc = lastMonthInc[0]?.total || 0

    const expenseChange = lastExp > 0 ? parseFloat(((thisExp - lastExp) / lastExp * 100).toFixed(1)) : 0
    const incomeChange  = lastInc > 0 ? parseFloat(((thisInc - lastInc) / lastInc * 100).toFixed(1)) : 0
    const avgDailyExpense = now.getDate() > 0 ? (thisExp / now.getDate()) : 0

    res.json({
      topExpenseCategory: topCat[0] ? { name: topCat[0]._id, total: topCat[0].total, count: topCat[0].count } : null,
      monthlyComparison: {
        thisMonthExpenses: thisExp,
        lastMonthExpenses: lastExp,
        expenseChange,
        thisMonthIncome: thisInc,
        lastMonthIncome: lastInc,
        incomeChange,
      },
      avgDailyExpense: avgDailyExpense.toFixed(2),
      savingsThisMonth: thisInc - thisExp,
    })
  } catch (error) {
    console.error('Insights error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
