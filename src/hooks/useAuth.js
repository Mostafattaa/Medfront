import useAuthStore from '../store/authStore'

const useAuth = () => {
  const { accessToken, user, role, setAuth, clearAuth } = useAuthStore()
  return {
    isAuthenticated: !!accessToken,
    user,
    role,
    isUser: role === 'User',
    isHospital: role === 'Hospital',
    isAdmin: role === 'Admin',
    setAuth,
    clearAuth,
  }
}

export default useAuth
