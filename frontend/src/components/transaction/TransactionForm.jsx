import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Input from '../ui/Input'
import Button from '../ui/Button'
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '../../utils/constants'
import { toISODateString } from '../../utils/formatDate'
import './TransactionForm.css'

const schema = z.object({
  type: z.enum(['income', 'expense'], { required_error: 'Pilih tipe' }),
  category: z.string().min(1, 'Pilih kategori'),
  amount: z.coerce.number().min(1, 'Nominal harus lebih dari 0'),
  description: z.string().optional(),
  date: z.string().min(1, 'Pilih tanggal'),
})

export default function TransactionForm({ onSubmit, initialData, loading }) {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      type: initialData?.type || 'expense',
      category: initialData?.category || '',
      amount: initialData?.amount || '',
      description: initialData?.description || '',
      date: initialData?.date ? toISODateString(initialData.date) : toISODateString(new Date()),
    },
  })

  const selectedType = watch('type')
  const categories = selectedType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="transaction-form">
      <div className="tf-type-toggle">
        <label className={`tf-type-option ${selectedType === 'income' ? 'tf-type-active-income' : ''}`}>
          <input type="radio" value="income" {...register('type')} hidden />
          Pemasukan
        </label>
        <label className={`tf-type-option ${selectedType === 'expense' ? 'tf-type-active-expense' : ''}`}>
          <input type="radio" value="expense" {...register('type')} hidden />
          Pengeluaran
        </label>
      </div>

      <Input label="Kategori" id="tf-category" type="select" error={errors.category?.message} {...register('category')}>
        <option value="">Pilih Kategori</option>
        {categories.map((c) => <option key={c} value={c}>{c}</option>)}
      </Input>

      <Input label="Nominal (Rp)" id="tf-amount" type="number" placeholder="0" error={errors.amount?.message} {...register('amount')} />
      <Input label="Deskripsi" id="tf-desc" placeholder="Opsional" error={errors.description?.message} {...register('description')} />
      <Input label="Tanggal" id="tf-date" type="date" error={errors.date?.message} {...register('date')} />

      <Button type="submit" fullWidth loading={loading}>
        {initialData ? 'Simpan Perubahan' : 'Tambah Transaksi'}
      </Button>
    </form>
  )
}
