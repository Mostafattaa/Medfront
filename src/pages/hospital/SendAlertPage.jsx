import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { sendAlert } from '../../api/hospital.api'
import MapPicker from '../../components/shared/MapPicker.jsx'
import useAuthStore from '../../store/authStore'
import {
  RiAlertLine,
  RiSendPlaneLine,
  RiMapPinLine,
  RiEditLine,
  RiHospitalLine,
} from 'react-icons/ri'
import toast from 'react-hot-toast'

const BLOOD_TYPES = ['O-','O+','A-','A+','B-','B+','AB-','AB+']

const SendAlertPage = () => {
  const user = useAuthStore((s) => s.user)
  const [radius, setRadius] = useState(20)
  const [success, setSuccess] = useState(null)
  const { register, handleSubmit, reset } = useForm()

  // Build the hospital's registered location from auth store
  const hospitalCoords = user?.location?.coordinates // GeoJSON [lng, lat]
  const hospitalAddress = user?.location?.address || null
  const hasHospitalLocation =
    hospitalCoords &&
    hospitalCoords[0] !== 0 &&
    hospitalCoords[1] !== 0

  const defaultLocation = hasHospitalLocation
    ? {
        type: 'Point',
        coordinates: hospitalCoords,
        address: hospitalAddress || `${hospitalCoords[1].toFixed(4)}, ${hospitalCoords[0].toFixed(4)}`,
      }
    : null

  const [editingLocation, setEditingLocation] = useState(false)
  const [customLocation, setCustomLocation] = useState(null)

  const activeLocation = editingLocation ? customLocation : defaultLocation

  const mut = useMutation({
    mutationFn: sendAlert,
    onSuccess: (res) => { setSuccess(res.data); reset(); toast.success('Alert sent') },
    onError: (e) => toast.error(e.response?.data?.message || 'Alert failed'),
  })

  const onSubmit = (data) => {
    if (!activeLocation) {
      return toast.error('Your hospital location is not set. Please edit the location to proceed.')
    }
    if (editingLocation && !customLocation) {
      return toast.error('Please pin a location on the map')
    }
    mut.mutate({ ...data, radiusKm: radius, location: activeLocation })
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

          {/* ─── Alert Location ─────────────────────────────── */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-500 uppercase">Alert Location</label>
              <button
                type="button"
                onClick={() => {
                  setEditingLocation(!editingLocation)
                  setCustomLocation(null)
                }}
                className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg transition border ${
                  editingLocation
                    ? 'bg-slate-800 text-white border-slate-800'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                }`}
              >
                <RiEditLine size={13} />
                {editingLocation ? 'Use Hospital Location' : 'Edit Location'}
              </button>
            </div>

            {!editingLocation ? (
              hasHospitalLocation ? (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
                  <RiHospitalLine size={18} className="text-blue-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-black text-blue-700 uppercase tracking-wide mb-1">
                      Hospital Location (Fixed)
                    </p>
                    <p className="text-sm text-blue-800 font-medium leading-relaxed">
                      {hospitalAddress || `${hospitalCoords[1].toFixed(5)}, ${hospitalCoords[0].toFixed(5)}`}
                    </p>
                    <p className="text-[10px] text-blue-500 mt-1.5">
                      Alert will be broadcast from your hospital&apos;s registered location. Click &quot;Edit Location&quot; to use a different origin point.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                  <RiAlertLine size={18} className="text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-black text-amber-700 uppercase tracking-wide mb-1">
                      No Hospital Location Set
                    </p>
                    <p className="text-sm text-amber-800">
                      Your hospital profile doesn&apos;t have a location. Please use &quot;Edit Location&quot; below to pin a location manually.
                    </p>
                  </div>
                </div>
              )
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-slate-500 font-medium">
                  Pin a different origin point (e.g., accident scene or off-site clinic)
                </p>
                <MapPicker value={customLocation} onChange={setCustomLocation} />
                {customLocation && (
                  <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                    <RiMapPinLine size={13} className="text-green-600" />
                    Location selected — alert will be broadcast from this point.
                  </div>
                )}
              </div>
            )}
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
