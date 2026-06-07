import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDownLeft, ArrowUpRight, TrendingUp, Plus, Home, Plane } from 'lucide-react'
import Card from '../components/ui/Card'
import Badge from '../components/ui/Badge'
import IncomeExpenseChart from '../components/charts/IncomeExpenseChart'
import { dashboardService } from '../services/dashboardService'
import { formatCurrency } from '../utils/formatCurrency'
import { formatDate } from '../utils/formatDate'
import { CATEGORY_COLORS } from '../utils/constants'

const GOAL_ICONS = [Home, Plane, TrendingUp]

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardService.getDashboard().then(setData).catch(console.error).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="page-loader"><div className="spinner" /></div>

  const { balance, monthly_income, monthly_expense, chart_data, recent_transactions, goals } = data || {}

  return (
    <div className="animate-fade">
      <div className="page-header">
        <h1>Ringkasan Keuangan</h1>
        <p>Gambaran umum aktivitas keuangan Anda bulan ini.</p>
      </div>

      {/* Summary Cards */}
      <div className="summary-grid">
        <Card className="summary-card">
          <span className="sc-label">Saldo Total</span>
          <div className="sc-value">{formatCurrency(balance)}</div>
        </Card>
        <Card className="summary-card">
          <span className="sc-label">Pemasukan Bulan Ini</span>
          <div className="sc-value">{formatCurrency(monthly_income)}</div>
          <div className="sc-icon sc-icon-income"><ArrowDownLeft size={20} /></div>
        </Card>
        <Card className="summary-card">
          <span className="sc-label">Pengeluaran Bulan Ini</span>
          <div className="sc-value">{formatCurrency(monthly_expense)}</div>
          <div className="sc-icon sc-icon-expense"><ArrowUpRight size={20} /></div>
        </Card>
      </div>

      {/* Chart + Goals */}
      <div className="dash-grid">
        <Card>
          <div className="dash-section-header">
            <h2>Arus Kas (6 Bulan Terakhir)</h2>
            <Link to="/reports" style={{ fontSize: '.875rem', fontWeight: 600 }}>Detail</Link>
          </div>
          <IncomeExpenseChart data={chart_data || []} />
        </Card>

        <Card>
          <div className="dash-section-header">
            <h2>Tujuan Finansial</h2>
            <Link to="/goals" style={{ color: 'var(--text-secondary)' }}><Plus size={20} /></Link>
          </div>
          {goals?.length ? goals.slice(0, 3).map((g, i) => {
            const Icon = GOAL_ICONS[i % GOAL_ICONS.length]
            const pct = Math.min(g.percentage, 100)
            const color = pct >= 100 ? 'var(--success)' : pct >= 50 ? 'var(--primary)' : 'var(--danger)'
            return (
              <div key={g.id} className="goal-mini">
                <div className="goal-mini-icon"><Icon size={18} /></div>
                <div className="goal-mini-info">
                  <h4>{g.title}</h4>
                  <p>{formatCurrency(g.current_amount)} / {formatCurrency(g.target_amount)}</p>
                  <div className="goal-mini-bar">
                    <div className="goal-mini-bar-fill" style={{ width: `${pct}%`, background: color }} />
                  </div>
                </div>
                <span className="goal-mini-pct">{pct}%</span>
              </div>
            )
          }) : <p style={{ color: 'var(--text-secondary)', fontSize: '.875rem', padding: '20px 0' }}>Belum ada tujuan</p>}
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <div className="dash-section-header">
          <h2>Transaksi Terakhir</h2>
          <Link to="/transactions" style={{ fontSize: '.875rem', fontWeight: 600 }}>Lihat Semua</Link>
        </div>
        {recent_transactions?.length ? (
          <table className="recent-table">
            <thead>
              <tr><th>Tanggal</th><th>Deskripsi</th><th>Kategori</th><th style={{ textAlign: 'right' }}>Jumlah</th></tr>
            </thead>
            <tbody>
              {recent_transactions.map((t) => {
                const isIncome = t.type === 'income'
                const color = CATEGORY_COLORS[t.category] || '#9E9E9E'
                return (
                  <tr key={t.id} className="tc-row">
                    <td className="tc-date">{formatDate(t.date)}</td>
                    <td className="tc-desc">{t.description || '-'}</td>
                    <td><span className="tc-category-badge" style={{ background: `${color}18`, color }}>{t.category}</span></td>
                    <td className={`tc-amount ${isIncome ? 'tc-income' : 'tc-expense'}`}>
                      {isIncome ? '+ ' : '- '}{formatCurrency(t.amount)}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : <p style={{ color: 'var(--text-secondary)', padding: 20 }}>Belum ada transaksi</p>}
      </Card>
    </div>
  )
}
