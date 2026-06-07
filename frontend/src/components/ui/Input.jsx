import { forwardRef, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import './Input.css'

const Input = forwardRef(({ label, error, icon, type = 'text', id, children, ...props }, ref) => {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type

  return (
    <div className="input-group">
      {label && <label className="input-label" htmlFor={id}>{label}</label>}
      <div className={`input-wrapper ${error ? 'input-error' : ''}`}>
        {icon && <span className="input-icon">{icon}</span>}
        {type === 'textarea' ? (
          <textarea ref={ref} id={id} className="input-field input-textarea" {...props} />
        ) : type === 'select' ? (
          <select ref={ref} id={id} className="input-field input-select" {...props}>
            {children}
          </select>
        ) : (
          <input ref={ref} id={id} type={inputType} className="input-field" {...props} />
        )}
        {isPassword && (
          <button
            type="button"
            className="input-eye-btn"
            onClick={() => setShowPassword((v) => !v)}
            tabIndex={-1}
            aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        )}
      </div>
      {error && <span className="input-error-text">{error}</span>}
    </div>
  )
})

Input.displayName = 'Input'
export default Input
