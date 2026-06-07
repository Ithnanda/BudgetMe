import { useState, useEffect } from 'react'
import { Plus, Pencil, Trash2, Calendar, Target } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import Input from '../components/ui/Input'
import useGoalStore from '../store/goalStore'
import { formatCurrency } from '../utils/formatCurrency'
import { formatDate } from '../utils/formatDate'
import { toISODateString } from '../utils/formatDate'

const goalSchema = z.object({
  title: z.string().min(1, 'Judul wajib diisi'),
  description: z.string().optional(),
  target_amount: z.coerce.number().min(1, 'Target harus > 0'),
  deadline: z.string().optional(),
})

const topupSchema = z.object({
  current_amount: z.coerce.number().min(0, 'Nominal harus >= 0'),
})

export default function GoalPage() {
  const { goals, isLoading, fetchGoals, addGoal, updateGoal, deleteGoal } = useGoalStore()
  const [showAdd, setShowAdd] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [topupItem, setTopupItem] = useState(null)
  const [deleteId, setDeleteId] = useState(null)
  const [formLoading, setFormLoading] = useState(false)

  useEffect(() => { fetchGoals() }, [fetchGoals])

  const addForm = useForm({ resolver: zodResolver(goalSchema), defaultValues: { title: '', description: '', target_amount: '', deadline: '' } })
  const editForm = useForm({ resolver: zodResolver(goalSchema) })
  const topupForm = useForm({ resolver: zodResolver(topupSchema) })

  useEffect(() => {
    if (editItem) editForm.reset({
      title: editItem.title, description: editItem.description || '',
      target_amount: editItem.target_amount, deadline: editItem.deadline ? toISODateString(editItem.deadline) : '',
    })
  }, [editItem, editForm])

  useEffect(() => {
    if (topupItem) topupForm.reset({ current_amount: topupItem.current_amount })
  }, [topupItem, topupForm])

  const handleAdd = async (data) => {
    setFormLoading(true)
    try { await addGoal(data); setShowAdd(false); addForm.reset(); fetchGoals() }
    catch (err) { console.error(err) }
    finally { setFormLoading(false) }
  }

  const handleEdit = async (data) => {
    setFormLoading(true)
    try { await updateGoal(editItem.id, data); setEditItem(null); fetchGoals() }
    catch (err) { console.error(err) }
    finally { setFormLoading(false) }
  }

  const handleTopup = async (data) => {
    setFormLoading(true)
    try { await updateGoal(topupItem.id, data); setTopupItem(null); fetchGoals() }
    catch (err) { console.error(err) }
    finally { setFormLoading(false) }
  }

  const handleDelete = async () => {
    try { await deleteGoal(deleteId); setDeleteId(null) } catch (err) { console.error(err) }
  }

  const getProgressColor = (pct) => {
    if (pct >= 100) return 'var(--success)'
    if (pct >= 50) return 'var(--primary)'
    return 'var(--warning)'
  }

  const getStatusBadge = (goal) => {
    if (goal.is_achieved) return <Badge variant="success">Tercapai</Badge>
    const pct = goal.percentage || 0
    if (pct >= 75) return <Badge variant="info">Hampir</Badge>
    if (pct >= 50) return <Badge variant="primary">Berjalan</Badge>
    return <Badge variant="warning">Mulai</Badge>
  }

  return (
    <div className="animate-fade">
      <div className="tx-header">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>Tujuan Finansial</h1>
          <p>Tetapkan dan lacak target keuangan Anda.</p>
        </div>
        <Button icon={<Plus size={18} />} onClick={() => { addForm.reset(); setShowAdd(true) }}>Tambah Tujuan</Button>
      </div>

      {isLoading ? (
        <div className="page-loader"><div className="spinner" /></div>
      ) : goals.length ? (
        <div className="goal-grid">
          {goals.map((g) => {
            const pct = Math.min(g.percentage || 0, 100)
            const color = getProgressColor(pct)
            return (
              <Card key={g.id} className="goal-card">
                <div className="gc-header">
                  <div>
                    <h3>{g.title}</h3>
                    {getStatusBadge(g)}
                  </div>
                  <div className="gc-actions">
                    <button className="tc-action-btn" onClick={() => setTopupItem(g)} title="Top Up"><Target size={15} /></button>
                    <button className="tc-action-btn" onClick={() => setEditItem(g)} title="Edit"><Pencil size={15} /></button>
                    <button className="tc-action-btn tc-action-delete" onClick={() => setDeleteId(g.id)} title="Hapus"><Trash2 size={15} /></button>
                  </div>
                </div>
                {g.description && <p className="gc-desc">{g.description}</p>}
                <div className="gc-progress">
                  <div className="gc-progress-fill" style={{ width: `${pct}%`, background: color }} />
                </div>
                <div className="gc-amounts">
                  <span><strong>{formatCurrency(g.current_amount)}</strong> dari {formatCurrency(g.target_amount)}</span>
                  <strong style={{ color }}>{pct}%</strong>
                </div>
                {g.deadline && (
                  <div className="gc-footer">
                    <span className="gc-deadline"><Calendar size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />{formatDate(g.deadline)}</span>
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      ) : (
        <Card><div className="empty-state"><p>Belum ada tujuan finansial.</p>
          <Button onClick={() => setShowAdd(true)} icon={<Plus size={18} />}>Tambah Tujuan</Button>
        </div></Card>
      )}

      {/* Add Modal */}
      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Tambah Tujuan">
        <form onSubmit={addForm.handleSubmit(handleAdd)} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Input label="Judul" id="add-goal-title" placeholder="Beli Rumah" error={addForm.formState.errors.title?.message} {...addForm.register('title')} />
          <Input label="Deskripsi" id="add-goal-desc" type="textarea" placeholder="Opsional" {...addForm.register('description')} />
          <Input label="Target (Rp)" id="add-goal-target" type="number" placeholder="0" error={addForm.formState.errors.target_amount?.message} {...addForm.register('target_amount')} />
          <Input label="Deadline" id="add-goal-deadline" type="date" {...addForm.register('deadline')} />
          <Button type="submit" fullWidth loading={formLoading}>Simpan</Button>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal isOpen={!!editItem} onClose={() => setEditItem(null)} title="Edit Tujuan">
        <form onSubmit={editForm.handleSubmit(handleEdit)} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <Input label="Judul" id="edit-goal-title" error={editForm.formState.errors.title?.message} {...editForm.register('title')} />
          <Input label="Deskripsi" id="edit-goal-desc" type="textarea" {...editForm.register('description')} />
          <Input label="Target (Rp)" id="edit-goal-target" type="number" error={editForm.formState.errors.target_amount?.message} {...editForm.register('target_amount')} />
          <Input label="Deadline" id="edit-goal-deadline" type="date" {...editForm.register('deadline')} />
          <Button type="submit" fullWidth loading={formLoading}>Simpan Perubahan</Button>
        </form>
      </Modal>

      {/* Top Up Modal */}
      <Modal isOpen={!!topupItem} onClose={() => setTopupItem(null)} title="Update Progress" size="sm">
        <form onSubmit={topupForm.handleSubmit(handleTopup)} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <p style={{ fontSize: '.875rem', color: 'var(--text-secondary)' }}>
            {topupItem?.title} — Target: {formatCurrency(topupItem?.target_amount)}
          </p>
          <Input label="Nominal Saat Ini (Rp)" id="topup-amount" type="number" error={topupForm.formState.errors.current_amount?.message} {...topupForm.register('current_amount')} />
          <Button type="submit" fullWidth loading={formLoading}>Update</Button>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={!!deleteId} onClose={() => setDeleteId(null)} title="Hapus Tujuan" size="sm">
        <div className="confirm-delete">
          <p>Apakah Anda yakin ingin menghapus tujuan ini?</p>
          <div className="confirm-delete-btns">
            <Button variant="secondary" onClick={() => setDeleteId(null)}>Batal</Button>
            <Button variant="danger" onClick={handleDelete}>Hapus</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
