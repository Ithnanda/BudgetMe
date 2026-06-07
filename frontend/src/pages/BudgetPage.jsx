import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import Input from '../components/ui/Input'
import useBudgetStore from '../store/budgetStore'
import { formatCurrency } from '../utils/formatCurrency'
import { EXPENSE_CATEGORIES, MONTHS } from '../utils/constants'

const now = new Date()

const addSchema = z.object({
  category: z.string().min(1, 'Pilih kategori'),
  limit_amount: z.coerce.number().min(1, 'Nominal harus > 0'),
})

const editSchema = z.object({
  limit_amount: z.coerce.number().min(1, 'Nominal harus > 0'),
})

export default function BudgetPage() {
  const { budgets, isLoading, fetchBudgets, addBudget, updateBudget, deleteBudget } = useBudgetStore()
  const [month, setMonth] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [showAdd, setShowAdd] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [formLoading, setFormLoading] = useState(false)
  const [apiError, setApiError] = useState('')
  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - i)

  useEffect(() => { fetchBudgets({ month, year }) }, [month, year, fetchBudgets])

  const addForm = useForm({ resolver: zodResolver(addSchema), defaultValues: { category: '', limit_amount: '' } })
  const editForm = useForm({ resolver: zodResolver(editSchema) })

  useEffect(() => {
    if (editItem) editForm.reset({ limit_amount: editItem.limit_amount })
  }, [editItem, editForm])

  const handleAdd = async (data) => {
    setFormLoading(true)
    setApiError('')
    try {
      await addBudget({ ...data, month, year })
      setShowAdd(false)
      addForm.reset()
      fetchBudgets({ month, year })
    } catch (err) {
      setApiError(err.response?.data?.message || 'Gagal menyimpan anggaran')
    } finally { setFormLoading(false) }
  }

  const handleEdit = async (data) => {
    setFormLoading(true)
    try {
      await updateBudget(editItem.id, data)
      setEditItem(null)
      fetchBudgets({ month, year })
    } catch (err) {
      console.error(err)
    } finally { setFormLoading(false) }
  }

  const handleDelete = async () => {
    try { await deleteBudget(deleteId); setDeleteId(null) } catch (err) { console.error(err) }
  }

  const getBarColor = (pct) => {
    if (pct > 100) return 'var(--danger)'
    if (pct > 70) return 'var(--warning)'
    return 'var(--success)'
  }

  const monthLabel = MONTHS.find((m) => m.value === month)?.label || ''

  return (
    <div className="animate-fade">
      <div className="tx-header">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>Anggaran Bulanan</h1>
          <p>Kelola batas pengeluaran per kategori — {monthLabel} {year}</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <select className="tx-filter-select" value={month} onChange={(e) => setMonth(+e.target.value)}>
            {MONTHS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
          <select className="tx-filter-select" value={year} onChange={(e) => setYear(+e.target.value)}>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
          <Button icon={<Plus size={18} />} onClick={() => setShowAdd(true)}>Tambah Anggaran</Button>
        </div>
      </div>

      {isLoading ? (
        <div className="page-loader"><div className="spinner" /></div>
      ) : budgets.length ? (
        <div className="budget-grid">
          {budgets.map((b) => {
            const pct = Math.min(b.percentage, 150)
            const barColor = getBarColor(b.percentage)
            return (
              <Card key={b.id} className="budget-item" padding={false} style={{ padding: '20px 24px' }}>
                <div className="bi-info">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <h3>{b.category}</h3>
                    <div className="bi-actions">
                      <button className="tc-action-btn" onClick={() => setEditItem(b)} title="Edit"><Pencil size={15} /></button>
                      <button className="tc-action-btn tc-action-delete" onClick={() => setDeleteId(b.id)} title="Hapus"><Trash2 size={15} /></button>
                    </div>
                  </div>
                  <div className="bi-meta">
                    <span>Limit: {formatCurrency(b.limit_amount)}</span>
                    <span>Terpakai: {formatCurrency(b.spent_amount)}</span>
                    <span>Sisa: {formatCurrency(b.remaining)}</span>
                  </div>
                  <div className="bi-progress">
                    <div className="bi-progress-fill" style={{ width: `${Math.min(pct, 100)}%`, background: barColor }} />
                  </div>
                </div>
                <div className="bi-pct" style={{ color: barColor }}>{b.percentage}%</div>
              </Card>
            )
          })}
        </div>
      ) : (
        <Card><div className="empty-state"><p>Belum ada anggaran untuk bulan ini.</p>
          <Button onClick={() => setShowAdd(true)} icon={<Plus size={18} />}>Tambah Anggaran</Button>
        </div></Card>
      )}

      {/* Add Modal */}
      <Modal isOpen={showAdd} onClose={() => { setShowAdd(false); setApiError(''); addForm.reset() }} title="Tambah Anggaran" size="sm">
        <form onSubmit={addForm.handleSubmit(handleAdd)} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {apiError && <div className="auth-error">{apiError}</div>}
          <Input label="Kategori" id="add-budget-cat" type="select" error={addForm.formState.errors.category?.message} {...addForm.register('category')}>
            <option value="">Pilih Kategori</option>
            {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Input>
          <Input label="Limit Anggaran (Rp)" id="add-budget-limit" type="number" placeholder="0" error={addForm.formState.errors.limit_amount?.message} {...addForm.register('limit_amount')} />
          <Button type="submit" fullWidth loading={formLoading}>Simpan</Button>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editItem} onClose={() => setEditItem(null)} title="Edit Anggaran" size="sm">
        <form onSubmit={editForm.handleSubmit(handleEdit)} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <p style={{ fontSize: '.875rem', color: 'var(--text-secondary)' }}>Kategori: <strong>{editItem?.category}</strong></p>
          <Input label="Limit Anggaran (Rp)" id="edit-budget-limit" type="number" placeholder="0" error={editForm.formState.errors.limit_amount?.message} {...editForm.register('limit_amount')} />
          <Button type="submit" fullWidth loading={formLoading}>Simpan Perubahan</Button>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Hapus Anggaran" size="sm">
        <div className="confirm-delete">
          <p>Apakah Anda yakin ingin menghapus anggaran ini?</p>
          <div className="confirm-delete-btns">
            <Button variant="secondary" onClick={() => setDeleteId(null)}>Batal</Button>
            <Button variant="danger" onClick={handleDelete}>Hapus</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
