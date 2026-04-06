const mongoose = require('mongoose')

const transactionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters'],
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required'],
    min: [0.01, 'Amount must be positive'],
  },
  type: {
    type: String,
    enum: ['income', 'expense'],
    required: [true, 'Type is required'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Food & Dining', 'Shopping', 'Transport', 'Entertainment',
      'Healthcare', 'Utilities', 'Housing', 'Education',
      'Travel', 'Salary', 'Freelance', 'Investment', 'Other',
    ],
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    default: Date.now,
  },
  note: {
    type: String,
    trim: true,
    default: '',
    maxlength: [500, 'Note cannot exceed 500 characters'],
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
}, { timestamps: true })

// Index for faster queries
transactionSchema.index({ createdBy: 1, date: -1 })
transactionSchema.index({ createdBy: 1, type: 1 })
transactionSchema.index({ createdBy: 1, category: 1 })

module.exports = mongoose.model('Transaction', transactionSchema)
