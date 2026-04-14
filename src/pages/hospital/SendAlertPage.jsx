import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { sendAlert } from '../../api/hospital.api'
import MapPicker from '../../components/shared/MapPicker.jsx'
import { RiAlertLine, RiSendPlaneLine } from 'react-icons/ri'
import toast from 'react-hot-toast'

const BLOOD_TYPES = ['O-','O+','A-','A+','B-','B+','AB-','AB+']

const SendAlertPage = () => {
  const [location, setLocation] = useState(null)
  const [radius, setRadius] = useState(20)
  const [success, setSuccess] = useState(null)
  const { register, handleSubmit, reset } = useForm()

  const mut = useMutation({
    mutationFn: sendAlert,
    onSuccess: (res) => { setSuccess(res.data); reset(); toast.success('Alert sent') },
    onError: (e) => toast.error(e.response?.data?.message || 'Alert failed'),
  })

  const onSubmit = (data) => {
    if (!location) return toast.error('Please select alert location on the map')
    mut.mutate({ ...data, radiusKm: radius, location: { type: 'Point', ...location } })
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-black text-slate-800">Send Emergency Alert</h1>
      <p className="text-slate-400 text-sm">Send an urgent blood request alert to all eligible donors within the specified radius.</p>

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5 flex items-start gap-3">
          <RiAlertLine size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-green-700">Alert Sent Successfully</p>
            <p className="text-sm text-green-600 mt-1">
              {success.notifiedUsers || 0} donors notified within {radius}km radius.
            </p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Blood Type (optional)</label>
            <select {...register('bloodType')} className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm bg-white">
              <option value="">Any blood type</option>
              {BLOOD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Required Bags</label>
            <input type="number" min={1} {...register('requiredBags', { required: true })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Alert Radius: {radius} km</label>
            <input type="range" min={5} max={50} step={5} value={radius} onChange={e => setRadius(Number(e.target.value))}
              className="w-full accent-primary" />
            <div className="flex justify-between text-xs text-slate-400 mt-1">
              <span>5 km</span><span>50 km</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Alert Location</label>
            <MapPicker value={location} onChange={setLocation} />
          </div>

          <button type="submit" disabled={mut.isPending}
            className="w-full flex items-center justify-center gap-2 bg-primary text-white font-bold py-3 rounded-xl hover:opacity-90 transition disabled:opacity-60 shadow-lg shadow-red-900/20">
            <RiSendPlaneLine size={18} /> {mut.isPending ? 'Sending...' : 'Send Alert'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default SendAlertPage
