import { Search, Bell } from 'lucide-react'
import useAuthStore from '../../store/authStore'
import './Navbar.css'

export default function Navbar() {
  const user = useAuthStore((s) => s.user)
  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'U'

  return (
    <header className="navbar">
      <div className="navbar-search">
        <Search size={18} className="navbar-search-icon" />
        <input type="text" placeholder="Cari transaksi..." className="navbar-search-input" />
      </div>
      <div className="navbar-actions">
        <button className="navbar-icon-btn" aria-label="Notifikasi">
          <Bell size={20} />
        </button>
        <div className="navbar-avatar" title={user?.name || 'User'}>
          <span className="navbar-avatar-initial">{initial}</span>
        </div>
      </div>
    </header>
  )
}

