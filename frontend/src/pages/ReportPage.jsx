import { useState, useEffect } from 'react'
import { ArrowDownLeft, ArrowUpRight, TrendingUp } from 'lucide-react'
import Card from '../components/ui/Card'
import CategoryPieChart from '../components/charts/CategoryPieChart'
import { reportService } from '../services/reportService'
import { formatCurrency } from '../utils/formatCurrency'
import { MONTHS, CATEGORY_COLORS } from '../utils/constants'

const now = new Date()

export default function ReportPage() {
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [summary, setSummary] = useState(null)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - i)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      reportService.getMonthly({ month, year }),
      reportService.getCategory({ month, year }),
    ]).then(([s, c]) => {
      setSummary(s)
      // Process category data for expense only
      const expenses = (c.categories || []).filter((cat) => cat.type === 'expense')
      const totalExp = expenses.reduce((sum, e) => sum + parseFloat(e.total), 0)
      const processed = expenses.map((e) => ({
        ...e,
        total: parseFloat(e.total),
        percentage: totalExp > 0 ? Math.round((parseFloat(e.total) / totalExp) * 100) : 0,
      }))
      setCategories(processed)
    }).catch(console.error).finally(() => setLoading(false))
  }, [month, year])

  if (loading) return <div className="page-loader"><div className="spinner" /></div>

  const net = summary ? summary.net : 0

  return (
    <div className="animate-fade">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>Laporan Keuangan</h1>
          <p>Analisis mendalam arus kas Anda.</p>
        </div>
        <div className="rp-filter-row" style={{ marginBottom: 0 }}>
          <select className="tx-filter-select" value={month} onChange={(e) => setMonth(+e.target.value)}>
            {MONTHS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
          <select className="tx-filter-select" value={year} onChange={(e) => setYear(+e.target.value)}>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {/* Summary */}
      <div className="rp-summary-grid">
        <Card className="summary-card">
          <span className="sc-label">Total Pemasukan</span>
          <div className="sc-value">{formatCurrency(summary?.total_income)}</div>
          <div className="sc-icon sc-icon-income"><ArrowDownLeft size={20} /></div>
        </Card>
        <Card className="summary-card">
          <span className="sc-label">Total Pengeluaran</span>
          <div className="sc-value">{formatCurrency(summary?.total_expense)}</div>
          <div className="sc-icon sc-icon-expense"><ArrowUpRight size={20} /></div>
        </Card>
        <Card className="summary-card rp-net-card">
          <span className="sc-label">Selisih Bersih</span>
          <div className="sc-value">{formatCurrency(net)}</div>
          <span style={{ display: 'inline-block', marginTop: 6, padding: '2px 10px', borderRadius: 999, background: 'rgba(255,255,255,.2)', fontSize: '.75rem', fontWeight: 600 }}>
            {net >= 0 ? 'Surplus' : 'Defisit'}
          </span>
        </Card>
      </div>

      {/* Chart + Category Table */}
      <div className="rp-content-grid">
        <Card>
          <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, marginBottom: 16 }}>Distribusi Pengeluaran</h2>
          <CategoryPieChart data={categories} />
        </Card>
        <Card>
          <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, marginBottom: 16 }}>Rincian Kategori</h2>
          {categories.length ? (
            <table className="rp-category-table">
              <thead>
                <tr><th>Kategori</th><th style={{ textAlign: 'right' }}>Jumlah (Rp)</th><th>% dari Total</th></tr>
              </thead>
              <tbody>
                {categories.map((c) => {
                  const color = CATEGORY_COLORS[c.category] || '#9E9E9E'
                  return (
                    <tr key={c.category}>
                      <td style={{ fontWeight: 500 }}>
                        <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: color, marginRight: 8 }} />
                        {c.category}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatCurrency(c.total)}</td>
                      <td>
                        <span style={{ marginRight: 8 }}>{c.percentage}%</span>
                        <span className="rp-pct-bar">
                          <span className="rp-pct-bar-fill" style={{ width: `${c.percentage}%`, background: color }} />
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          ) : <p style={{ color: 'var(--text-secondary)', padding: 20 }}>Tidak ada data pengeluaran</p>}
        </Card>
      </div>
    </div>
  )
}
