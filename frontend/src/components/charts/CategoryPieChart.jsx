import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { formatCurrency } from '../../utils/formatCurrency'
import { CATEGORY_COLORS } from '../../utils/constants'

const FALLBACK_COLORS = ['#1565C0', '#2E7D32', '#C62828', '#F57F17', '#7B1FA2', '#00838F', '#E64A19', '#455A64']

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  const d = payload[0]
  return (
    <div style={{ background: '#fff', padding: '10px 14px', borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,.12)', border: '1px solid #E2E8F0' }}>
      <p style={{ fontWeight: 600, fontSize: '.875rem' }}>{d.name}</p>
      <p style={{ color: d.payload.fill, fontSize: '.8125rem' }}>{formatCurrency(d.value)} ({d.payload.percent}%)</p>
    </div>
  )
}

export default function CategoryPieChart({ data = [] }) {
  const chartData = data.map((item, i) => ({
    name: item.category,
    value: parseFloat(item.total),
    percent: item.percentage || 0,
    fill: CATEGORY_COLORS[item.category] || FALLBACK_COLORS[i % FALLBACK_COLORS.length],
  }))

  if (!chartData.length) {
    return <div style={{ textAlign: 'center', padding: 40, color: '#9E9E9E' }}>Tidak ada data</div>
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <PieChart>
        <Pie data={chartData} cx="50%" cy="50%" innerRadius={70} outerRadius={110} paddingAngle={3} dataKey="value">
          {chartData.map((entry, i) => (
            <Cell key={i} fill={entry.fill} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend iconType="circle" wrapperStyle={{ fontSize: '.8125rem' }} />
      </PieChart>
    </ResponsiveContainer>
  )
}
