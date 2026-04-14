import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { makeReceiveRequest } from '../../api/user.api'
import MapPicker from '../../components/shared/MapPicker.jsx'
import { RiAlertLine, RiArrowRightLine } from 'react-icons/ri'
import toast from 'react-hot-toast'

const BLOOD_TYPES = ['O-','O+','A-','A+','B-','B+','AB-','AB+']

const ReceiveRequestPage = () => {
  const navigate = useNavigate()
  const [location, setLocation] = useState(null)
  const [isUrgent, setIsUrgent] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm()

  const mut = useMutation({
    mutationFn: makeReceiveRequest,
    onSuccess: () => { toast.success('Blood request submitted'); navigate('/requests') },
    onError: (e) => toast.error(e.response?.data?.message || 'Submission failed'),
  })

  const onSubmit = (data) => {
    if (!location) return toast.error('Please select your location on the map')
    mut.mutate({ ...data, isUrgent, location: { type: 'Point', ...location } })
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-black text-slate-800">Request Blood</h1>
      <p className="text-slate-400 text-sm">Submit a blood request for yourself or a patient. A verified hospital will review and match a compatible donor.</p>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 space-y-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Blood Type Needed</label>
            <select {...register('bloodType', { required: true })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm bg-white">
              <option value="">Select blood type</option>
              {BLOOD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            {errors.bloodType && <p className="text-red-500 text-xs mt-1">Required</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Date Needed</label>
            <input type="date" {...register('receivedDate', { required: true })}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm" />
            {errors.receivedDate && <p className="text-red-500 text-xs mt-1">Required</p>}
          </div>

          {/* Emergency toggle — prominent card */}
          <div
            onClick={() => setIsUrgent(!isUrgent)}
            className={`cursor-pointer rounded-xl border-2 p-4 transition-all select-none ${
              isUrgent
                ? 'bg-red-600 border-red-600 shadow-lg shadow-red-200'
                : 'bg-white border-slate-200 hover:border-red-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isUrgent ? 'bg-white/20' : 'bg-red-50'}`}>
                  <RiAlertLine size={20} className={isUrgent ? 'text-white' : 'text-red-500'} />
                </div>
                <div>
                  <p className={`font-black text-sm ${isUrgent ? 'text-white' : 'text-slate-800'}`}>
                    🚨 Emergency Request
                  </p>
                  <p className={`text-xs mt-0.5 ${isUrgent ? 'text-red-100' : 'text-slate-400'}`}>
                    Notifies all nearby donors within 15km instantly
                  </p>
                </div>
              </div>
              {/* Toggle pill */}
              <div className={`w-12 h-6 rounded-full transition-colors flex-shrink-0 relative ${isUrgent ? 'bg-white/30' : 'bg-slate-200'}`}>
                <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${isUrgent ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </div>
            </div>
          </div>

          {isUrgent && (
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 flex items-start gap-2">
              <RiAlertLine size={15} className="text-orange-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-orange-700 font-medium">
                Emergency mode active — push notifications will be sent immediately to eligible donors near your location.
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Location</label>
            <MapPicker value={location} onChange={setLocation} />
          </div>

          <button type="submit" disabled={mut.isPending}
            className="w-full flex items-center justify-center gap-2 bg-[#0060a8] text-white font-bold py-3 rounded-xl hover:opacity-90 transition disabled:opacity-60">
            {mut.isPending ? 'Submitting...' : <><RiArrowRightLine size={16} /> Submit Blood Request</>}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ReceiveRequestPage
