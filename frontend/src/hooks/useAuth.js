import useAuthStore from '../store/authStore'

/**
 * Custom hook for auth state & actions.
 * Wraps authStore for convenient access in components.
 */
export function useAuth() {
  const user = useAuthStore((s) => s.user)
  const token = useAuthStore((s) => s.token)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const isLoading = useAuthStore((s) => s.isLoading)
  const login = useAuthStore((s) => s.login)
  const logout = useAuthStore((s) => s.logout)
  const setUser = useAuthStore((s) => s.setUser)

  return { user, token, isAuthenticated, isLoading, login, logout, setUser }
}

export default useAuth
