import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import TransactionForm from '../components/transaction/TransactionForm'
import TransactionCard from '../components/transaction/TransactionCard'
import useTransactionStore from '../store/transactionStore'
import { formatCurrency } from '../utils/formatCurrency'
import { MONTHS } from '../utils/constants'

const currentDate = new Date()
const PER_PAGE = 10

export default function TransactionPage() {
  const { transactions, isLoading, fetchTransactions, addTransaction, updateTransaction, deleteTransaction } = useTransactionStore()
  const [month, setMonth] = useState(currentDate.getMonth() + 1)
  const [year, setYear] = useState(currentDate.getFullYear())
  const [type, setType] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [formLoading, setFormLoading] = useState(false)
  const [page, setPage] = useState(1)

  useEffect(() => {
    const params = { month, year }
    if (type) params.type = type
    fetchTransactions(params)
    setPage(1)
  }, [month, year, type, fetchTransactions])

  const totalPages = Math.ceil(transactions.length / PER_PAGE)
  const paged = transactions.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const totalBalance = transactions.reduce((sum, t) => sum + (t.type === 'income' ? Number(t.amount) : -Number(t.amount)), 0)

  const handleSubmit = async (data) => {
    setFormLoading(true)
    try {
      if (editItem) {
        await updateTransaction(editItem.id, data)
      } else {
        await addTransaction(data)
      }
      setShowModal(false)
      setEditItem(null)
      const params = { month, year }
      if (type) params.type = type
      fetchTransactions(params)
    } catch (err) {
      console.error(err)
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    try {
      await deleteTransaction(deleteId)
      setDeleteId(null)
    } catch (err) {
      console.error(err)
    }
  }

  const handleEdit = (t) => { setEditItem(t); setShowModal(true) }
  const resetFilters = () => { setMonth(currentDate.getMonth() + 1); setYear(currentDate.getFullYear()); setType('') }

  const monthLabel = MONTHS.find((m) => m.value === month)?.label || ''
  const years = Array.from({ length: 5 }, (_, i) => currentDate.getFullYear() - i)

  return (
    <div className="animate-fade">
      <div className="tx-header">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>Riwayat Transaksi</h1>
        </div>
        <Button icon={<Plus size={18} />} onClick={() => { setEditItem(null); setShowModal(true) }}>
          Tambah Transaksi
        </Button>
      </div>

      {/* Filters */}
      <Card style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <label style={{ fontSize: '.75rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: 4 }}>Bulan</label>
            <select className="tx-filter-select" value={month} onChange={(e) => setMonth(+e.target.value)}>
              {MONTHS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '.75rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: 4 }}>Tahun</label>
            <select className="tx-filter-select" value={year} onChange={(e) => setYear(+e.target.value)}>
              {years.map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '.75rem', color: 'var(--text-secondary)', fontWeight: 600, display: 'block', marginBottom: 4 }}>Tipe</label>
            <select className="tx-filter-select" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">Semua Tipe</option>
              <option value="income">Pemasukan</option>
              <option value="expense">Pengeluaran</option>
            </select>
          </div>
          <Button variant="ghost" size="sm" onClick={resetFilters} style={{ alignSelf: 'flex-end' }}>Reset Filter</Button>
          <div style={{ marginLeft: 'auto' }}>
            <div className="tx-balance-card">
              <div className="tx-balance-label">Total Saldo ({monthLabel.slice(0, 3)})</div>
              <div className="tx-balance-value">{formatCurrency(totalBalance)}</div>
            </div>
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card padding={false}>
        {isLoading ? (
          <div className="page-loader"><div className="spinner" /></div>
        ) : paged.length ? (
          <>
            <table className="tx-table">
              <thead>
                <tr><th>Tanggal</th><th>Deskripsi</th><th>Kategori</th><th>Tipe</th><th style={{ textAlign: 'right' }}>Jumlah</th><th>Aksi</th></tr>
              </thead>
              <tbody>
                {paged.map((t) => (
                  <TransactionCard key={t.id} transaction={t} onEdit={handleEdit} onDelete={(id) => setDeleteId(id)} />
                ))}
              </tbody>
            </table>
            <div className="tx-pagination" style={{ padding: '12px 16px' }}>
              <span>Menampilkan {(page - 1) * PER_PAGE + 1}-{Math.min(page * PER_PAGE, transactions.length)} dari {transactions.length} transaksi</span>
              <div className="tx-pagination-btns">
                <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</Button>
                <Button variant="secondary" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>Selanjutnya</Button>
              </div>
            </div>
          </>
        ) : (
          <div className="empty-state"><p>Tidak ada transaksi untuk periode ini.</p></div>
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditItem(null) }} title={editItem ? 'Edit Transaksi' : 'Tambah Transaksi'}>
        <TransactionForm onSubmit={handleSubmit} initialData={editItem} loading={formLoading} />
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Hapus Transaksi" size="sm">
        <div className="confirm-delete">
          <p>Apakah Anda yakin ingin menghapus transaksi ini?</p>
          <div className="confirm-delete-btns">
            <Button variant="secondary" onClick={() => setDeleteId(null)}>Batal</Button>
            <Button variant="danger" onClick={handleDelete}>Hapus</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
