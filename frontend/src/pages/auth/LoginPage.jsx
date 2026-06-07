import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { User, Lock } from 'lucide-react'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import { authService } from '../../services/authService'
import useAuthStore from '../../store/authStore'

const schema = z.object({
  email: z.string().email('Email tidak valid'),
  password: z.string().min(1, 'Password wajib diisi'),
})

export default function LoginPage() {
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
      const res = await authService.login(data)
      login(res.user, res.token)
      navigate('/dashboard')
    } catch (err) {
      setApiError(err.response?.data?.message || err.response?.data?.errors?.email?.[0] || 'Login gagal')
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
        <p>Masuk ke akun Anda untuk melanjutkan</p>
      </div>

      <div className="auth-card animate-fade" style={{ animationDelay: '.1s' }}>
        <h2>Masuk</h2>
        {apiError && <div className="auth-error">{apiError}</div>}
        <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
          <Input label="Email atau Username" id="login-email" type="email" placeholder="contoh@email.com"
            icon={<User size={18} />} error={errors.email?.message} {...register('email')} />
          <Input label="Password" id="login-password" type="password" placeholder="••••••••"
            icon={<Lock size={18} />} error={errors.password?.message} {...register('password')} />
          <Button type="submit" fullWidth loading={loading} size="lg">Masuk →</Button>
        </form>
        <p className="auth-footer">
          Belum punya akun? <Link to="/register">Daftar di sini</Link>
        </p>
      </div>
    </div>
  )
}
