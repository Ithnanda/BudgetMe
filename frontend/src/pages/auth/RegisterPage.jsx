import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { User, Mail, Lock, ShieldCheck } from 'lucide-react'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import { authService } from '../../services/authService'
import useAuthStore from '../../store/authStore'

const schema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Email tidak valid'),
  password: z.string().min(8, 'Password minimal 8 karakter'),
  password_confirmation: z.string().min(8, 'Konfirmasi password wajib'),
}).refine((d) => d.password === d.password_confirmation, {
  message: 'Password tidak cocok', path: ['password_confirmation'],
})

export default function RegisterPage() {
  const [apiError, setApiError] = useState('')
  const [loading, setLoading] = useState(false)
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data) => {
    setApiError('')
    setLoading(true)
    try {
      const res = await authService.register(data)
      login(res.user, res.token)
      navigate('/dashboard')
    } catch (err) {
      const msg = err.response?.data?.message || Object.values(err.response?.data?.errors || {}).flat()[0] || 'Registrasi gagal'
      setApiError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-brand animate-fade">
        <div className="auth-logo">
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none"><path d="M8 12h16M8 16h12M8 20h8M22 18v6l3-2 3 2v-6" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </div>
        <h1>BudgetMe</h1>
        <p>Kelola Keuangan Anda</p>
      </div>

      <div className="auth-card animate-fade" style={{ animationDelay: '.1s' }}>
        <h2>Buat Akun Baru</h2>
        {apiError && <div className="auth-error">{apiError}</div>}
        <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Nama Lengkap" id="reg-name" placeholder="Masukkan nama lengkap Anda"
            icon={<User size={18} />} error={errors.name?.message} {...register('name')} />
          <Input label="Email" id="reg-email" type="email" placeholder="nama@email.com"
            icon={<Mail size={18} />} error={errors.email?.message} {...register('email')} />
          <Input label="Password" id="reg-password" type="password" placeholder="Minimal 8 karakter"
            icon={<Lock size={18} />} error={errors.password?.message} {...register('password')} />
          <Input label="Konfirmasi Password" id="reg-confirm" type="password" placeholder="Ulangi password Anda"
            icon={<ShieldCheck size={18} />} error={errors.password_confirmation?.message} {...register('password_confirmation')} />
          <Button type="submit" fullWidth loading={loading} size="lg">Daftar Sekarang</Button>
        </form>
        <p className="auth-footer">
          Sudah punya akun? <Link to="/login">Masuk di sini</Link>
        </p>
      </div>
    </div>
  )
}
