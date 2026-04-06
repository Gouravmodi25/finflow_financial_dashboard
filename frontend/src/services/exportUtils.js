import { format } from 'date-fns'

/**
 * Export transactions to CSV file
 */
export function exportCSV(transactions, filename = 'transactions') {
  const headers = ['Date', 'Title', 'Category', 'Type', 'Amount (₹)', 'Note']

  const rows = transactions.map(t => [
    format(new Date(t.date), 'yyyy-MM-dd'),
    `"${t.title.replace(/"/g, '""')}"`,
    t.category,
    t.type,
    t.amount,
    `"${(t.note || '').replace(/"/g, '""')}"`,
  ])

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
  downloadFile(csv, `${filename}_${format(new Date(), 'yyyy-MM-dd')}.csv`, 'text/csv')
}

/**
 * Export transactions to JSON file
 */
export function exportJSON(transactions, filename = 'transactions') {
  const data = transactions.map(t => ({
    date: format(new Date(t.date), 'yyyy-MM-dd'),
    title: t.title,
    category: t.category,
    type: t.type,
    amount: t.amount,
    note: t.note || '',
  }))

  const json = JSON.stringify({ exportedAt: new Date().toISOString(), count: data.length, transactions: data }, null, 2)
  downloadFile(json, `${filename}_${format(new Date(), 'yyyy-MM-dd')}.json`, 'application/json')
}

/**
 * Export summary report as CSV
 */
export function exportSummaryCSV(summary, categories) {
  const lines = [
    ['FinFlow Export - Summary Report'],
    [`Generated: ${format(new Date(), 'PPP')}`],
    [],
    ['OVERVIEW'],
    ['Total Balance', summary?.totalBalance || 0],
    ['Total Income', summary?.totalIncome || 0],
    ['Total Expenses', summary?.totalExpenses || 0],
    ['Savings Rate (%)', summary?.savingsRate || 0],
    [],
    ['CATEGORY BREAKDOWN (Expenses)'],
    ['Category', 'Amount (₹)', 'Transactions'],
    ...categories.map(c => [c.category, c.total, c.count]),
  ]

  const csv = lines.map(r => Array.isArray(r) ? r.join(',') : r).join('\n')
  downloadFile(csv, `finflow_summary_${format(new Date(), 'yyyy-MM-dd')}.csv`, 'text/csv')
}

function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
