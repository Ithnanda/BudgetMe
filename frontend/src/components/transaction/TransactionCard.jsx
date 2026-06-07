import Badge from '../ui/Badge'
import { formatCurrency } from '../../utils/formatCurrency'
import { formatDate } from '../../utils/formatDate'
import { CATEGORY_COLORS } from '../../utils/constants'
import { Trash2, Pencil } from 'lucide-react'
import './TransactionCard.css'

export default function TransactionCard({ transaction, onEdit, onDelete }) {
  const isIncome = transaction.type === 'income'
  const color = CATEGORY_COLORS[transaction.category] || '#9E9E9E'

  return (
    <tr className="tc-row">
      <td className="tc-date">{formatDate(transaction.date)}</td>
      <td className="tc-desc">{transaction.description || '-'}</td>
      <td>
        <span className="tc-category-badge" style={{ background: `${color}18`, color }}>
          {transaction.category}
        </span>
      </td>
      <td className="tc-type">{isIncome ? 'Pemasukan' : 'Pengeluaran'}</td>
      <td className={`tc-amount ${isIncome ? 'tc-income' : 'tc-expense'}`}>
        {isIncome ? '+' : '-'}{formatCurrency(transaction.amount)}
      </td>
      <td className="tc-actions">
        {onEdit && (
          <button className="tc-action-btn" onClick={() => onEdit(transaction)} title="Edit">
            <Pencil size={15} />
          </button>
        )}
        {onDelete && (
          <button className="tc-action-btn tc-action-delete" onClick={() => onDelete(transaction.id)} title="Hapus">
            <Trash2 size={15} />
          </button>
        )}
      </td>
    </tr>
  )
}
