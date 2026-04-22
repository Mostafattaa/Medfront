import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { RiMailLine, RiLockLine, RiUserLine, RiPhoneLine, RiEyeLine, RiEyeOffLine, RiCheckLine } from 'react-icons/ri'
import { MdBloodtype } from 'react-icons/md'
import { registerUser } from '../../api/auth.api'
import MapPicker from "../../components/shared/MapPicker.jsx";
import toast from 'react-hot-toast'

const getStrength = (pass = '') => {
  let score = 0
  if (pass.length >= 8) score++
  if (/[A-Z]/.test(pass)) score++
  if (/[a-z]/.test(pass)) score++
  if (/[0-9]/.test(pass)) score++
  if (/[^A-Za-z0-9]/.test(pass)) score++
  return score
}

const RegisterPage = () => {
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState(false);
  const navigate = useNavigate()
  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const password = watch('password', '')
  const strength = getStrength(password)

  const rules = [
    { label: '8+ characters', met: password.length >= 8 },
    { label: 'Uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'Lowercase letter', met: /[a-z]/.test(password) },
    { label: 'Number', met: /[0-9]/.test(password) },
    { label: 'Special character', met: /[^A-Za-z0-9]/.test(password) },
  ]

  const strengthColors = ['bg-gray-200', 'bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-green-400', 'bg-green-500']
  const strengthLabels = ['', 'Very Weak', 'Weak', 'Fair', 'Good', 'Strong']
  
  const onSubmit = async (data) => {
    if (data.password !== data.confirmPassword) return toast.error('Passwords do not match')
    if (!location) {
      setLocationError(true);
      return toast.error("Please select your location on the map");
    }

    setLoading(true)
    try {
      const res = await registerUser({ 
        firstName: data.firstName, 
        lastName: data.lastName, 
        email: data.email, 
        password: data.password, 
        phone: data.phone,
        location: {
          type: "Point",
          coordinates: location.coordinates,
          address: location.address
        }
      })
      console.log('[Register] response:', res.data)
      toast.success('Account created! Please verify your email.')
      navigate('/verify-email', { state: { email: data.email } })
    } catch (err) {
      console.error('[Register] error:', err.response?.data)
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex font-sans">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#1a1a2e] flex-col items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />
        <div className="relative z-10 text-center">
          <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
            <MdBloodtype size={40} className="text-primary" />
          </div>
          <h1 className="text-4xl font-black text-white mb-3"><span className="text-primary">Med</span>Bridge</h1>
          <p className="text-gray-400 text-lg mb-8">Join thousands of Egyptian donors.</p>
          <p className="text-gray-500 text-sm">Already have an account?{' '}
            <Link to="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50 overflow-y-auto">
        <div className="w-full max-w-md py-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
            <h2 className="text-2xl font-black text-gray-900 mb-2">Create Account</h2>
            <p className="text-gray-500 text-sm mb-6">Register as a blood & plasma donor</p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">First Name</label>
                  <div className="relative">
                    <RiUserLine className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input {...register('firstName', { required: 'Required' })} placeholder="Ahmed"
                      className={`w-full pl-9 pr-3 py-3 rounded-xl border text-sm outline-none transition ${errors.firstName ? 'border-red-400' : 'border-gray-200 focus:border-primary'}`} />
                  </div>
                  {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">Last Name</label>
                  <input {...register('lastName', { required: 'Required' })} placeholder="Mohamed"
                    className={`w-full px-3 py-3 rounded-xl border text-sm outline-none transition ${errors.lastName ? 'border-red-400' : 'border-gray-200 focus:border-primary'}`} />
                  {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName.message}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
                <div className="relative">
                  <RiMailLine className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input {...register('email', { required: 'Required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } })}
                    type="email" placeholder="you@example.com"
                    className={`w-full pl-9 pr-3 py-3 rounded-xl border text-sm outline-none transition ${errors.email ? 'border-red-400' : 'border-gray-200 focus:border-primary'}`} />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Phone</label>
                <div className="relative">
                  <RiPhoneLine className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input {...register('phone', { required: 'Required', pattern: { value: /^01[0-9]{9}$/, message: 'Egyptian format: 01xxxxxxxxx' } })}
                    placeholder="01xxxxxxxxx"
                    className={`w-full pl-9 pr-3 py-3 rounded-xl border text-sm outline-none transition ${errors.phone ? 'border-red-400' : 'border-gray-200 focus:border-primary'}`} />
                </div>
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Location</label>
                <div className={`rounded-xl border ${locationError ? 'border-red-400 border-2' : 'border-gray-200'} overflow-hidden focus-within:border-primary transition-colors relative z-0`}>
                  <MapPicker value={location} onChange={(val) => { setLocation(val); setLocationError(false); }} />
                </div>
                {locationError && <p className="text-red-500 text-xs mt-1.5 font-semibold">Please pinpoint your location on the map</p>}
                <p className="text-[10px] text-gray-400 mt-2 leading-relaxed italic">
                  Set your location to help hospitals find you during emergencies and find nearby donation centers.
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <RiLockLine className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input {...register('password', { required: 'Required', minLength: { value: 8, message: 'Min 8 characters' } })}
                    type={showPass ? 'text' : 'password'} placeholder="••••••••"
                    className={`w-full pl-9 pr-10 py-3 rounded-xl border text-sm outline-none transition ${errors.password ? 'border-red-400' : 'border-gray-200 focus:border-primary'}`} />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    {showPass ? <RiEyeOffLine size={16} /> : <RiEyeLine size={16} />}
                  </button>
                </div>
                {password && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1,2,3,4,5].map(i => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= strength ? strengthColors[strength] : 'bg-gray-200'}`} />
                      ))}
                    </div>
                    <p className="text-xs text-gray-400">{strengthLabels[strength]}</p>
                  </div>
                )}
                <div className="mt-2 grid grid-cols-2 gap-1">
                  {rules.map(({ label, met }) => (
                    <div key={label} className={`flex items-center gap-1.5 text-xs ${met ? 'text-green-600' : 'text-gray-400'}`}>
                      <RiCheckLine size={12} className={met ? 'text-green-500' : 'text-gray-300'} />
                      {label}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <RiLockLine className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                  <input {...register('confirmPassword', { required: 'Required' })}
                    type="password" placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-3 rounded-xl border border-gray-200 focus:border-primary text-sm outline-none transition" />
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="w-full bg-primary text-white font-bold py-3 rounded-xl hover:bg-red-700 transition disabled:opacity-60 mt-2">
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>

            <p className="text-center text-sm text-gray-500 mt-6">
              Already have an account?{' '}
              <Link to="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
            </p>
            <p className="text-center text-sm text-gray-500 mt-2">
              Registering a hospital?{' '}
              <Link to="/register/hospital" className="text-secondary font-semibold hover:underline">Hospital registration</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
