import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { getProfile, updateProfile, uploadAvatar } from '../../api/user.api'
import useAuthStore from '../../store/authStore'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import { RiUserLine, RiSaveLine, RiShieldCheckLine, RiCameraLine } from 'react-icons/ri'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'

const AdminProfilePage = () => {
  const { setAuth, user: storeUser, accessToken, refreshToken, role } = useAuthStore()
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({ queryKey: ['profile'], queryFn: getProfile })
  const user = data?.data || storeUser

  const { register, handleSubmit } = useForm({
    values: {
      firstName: user?.firstName,
      lastName: user?.lastName,
      phone: user?.phone,
      age: user?.age,
      gender: user?.gender,
    },
  })

  const updateMut = useMutation({
    mutationFn: updateProfile,
    onSuccess: (res) => {
      setAuth({ accessToken, refreshToken, user: res.data.user || res.data, role })
      qc.invalidateQueries({ queryKey: ['profile'] })
      toast.success('Profile updated')
    },
    onError: () => toast.error('Update failed'),
  })

  const avatarMut = useMutation({
    mutationFn: (file) => { const fd = new FormData(); fd.append('avatar', file); return uploadAvatar(fd) },
    onSuccess: (res) => {
      setAuth({ accessToken, refreshToken, user: res.data.user || res.data, role })
      qc.invalidateQueries({ queryKey: ['profile'] })
      toast.success('Avatar updated')
    },
    onError: () => toast.error('Upload failed'),
  })

  const { getRootProps, getInputProps } = useDropzone({
    accept: { 'image/*': [] }, maxSize: 5 * 1024 * 1024, multiple: false,
    onDrop: ([file]) => file && avatarMut.mutate(file),
  })

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-black text-gray-900">Admin Profile</h1>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Info card */}
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex flex-col items-center text-center">
          <div {...getRootProps()} className="relative cursor-pointer group mb-4">
            <input {...getInputProps()} />
            <div className="w-20 h-20 rounded-full bg-violet-100 flex items-center justify-center overflow-hidden ring-4 ring-violet-100">
              {user?.profilePicture
                ? <img src={user.profilePicture} alt="" className="w-full h-full object-cover" />
                : <RiUserLine size={32} className="text-violet-600" />
              }
            </div>
            <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              {avatarMut.isPending
                ? <span className="text-white text-xs font-bold">...</span>
                : <RiCameraLine size={18} className="text-white" />
              }
            </div>
          </div>
          <h3 className="font-black text-gray-900">{user?.firstName} {user?.lastName}</h3>
          <p className="text-gray-400 text-sm mt-1">{user?.email}</p>
          <div className="mt-3 flex items-center gap-2 bg-violet-50 text-violet-700 px-3 py-1.5 rounded-full text-xs font-bold">
            <RiShieldCheckLine size={13} /> Administrator
          </div>
        </div>

        {/* Edit form */}
        <div className="md:col-span-2 bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-700 mb-5">Edit Information</h3>
          <form onSubmit={handleSubmit(d => updateMut.mutate(d))} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">First Name</label>
                <input {...register('firstName', { required: true })}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 outline-none text-sm transition" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Last Name</label>
                <input {...register('lastName', { required: true })}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 outline-none text-sm transition" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Phone</label>
              <input {...register('phone')} placeholder="01xxxxxxxxx"
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 outline-none text-sm transition" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Age</label>
                <input {...register('age')} type="number"
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 outline-none text-sm transition" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Gender</label>
                <select {...register('gender')}
                  className="w-full px-3 py-2.5 rounded-xl border border-gray-200 focus:border-violet-400 outline-none text-sm transition bg-white">
                  <option value="">Select</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
            </div>
            <button type="submit" disabled={updateMut.isPending}
              className="flex items-center gap-2 bg-violet-600 text-white font-bold px-6 py-2.5 rounded-xl hover:bg-violet-700 transition disabled:opacity-60 text-sm">
              <RiSaveLine size={16} /> {updateMut.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AdminProfilePage
