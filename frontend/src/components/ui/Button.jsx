import './Button.css'

export default function Button({
  children, variant = 'primary', size = 'md', fullWidth = false,
  icon, loading = false, disabled = false, type = 'button', ...props
}) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} btn-${size} ${fullWidth ? 'btn-full' : ''}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="spinner btn-spinner" />}
      {!loading && icon && <span className="btn-icon">{icon}</span>}
      {children}
    </button>
  )
}
