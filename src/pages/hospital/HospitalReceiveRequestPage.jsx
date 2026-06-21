import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { submitReceiveRequest } from '../../api/hospital.api'
import MapPicker from '../../components/shared/MapPicker.jsx'
import useAuthStore from '../../store/authStore'
import {
  RiArrowRightLine,
  RiInformationLine,
  RiMapPinLine,
  RiEditLine,
  RiHospitalLine,
  RiAlertLine,
} from 'react-icons/ri'
import toast from 'react-hot-toast'

const BLOOD_TYPES = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+']

const HospitalReceiveRequestPage = () => {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const { register, handleSubmit, formState: { errors } } = useForm()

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

  // The active location: custom (if editing) else hospital default
  const activeLocation = editingLocation ? customLocation : defaultLocation

  const mut = useMutation({
    mutationFn: submitReceiveRequest,
    onSuccess: () => {
      toast.success('Blood request submitted successfully')
      navigate('/hospital/requests')
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Submission failed'),
  })

  const onSubmit = (data) => {
    if (!activeLocation) {
      return toast.error('Your hospital location is not set. Please contact support or edit the location.')
    }
    if (editingLocation && !customLocation) {
      return toast.error('Please pin a location on the map')
    }
    mut.mutate({
      ...data,
      isUrgent: data.isUrgent === true || data.isUrgent === 'true',
      location: activeLocation,
    })
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-black text-slate-800">Submit Blood Request</h1>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
        <RiInformationLine size={18} className="text-blue-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-blue-700 font-medium">
          This request will appear on the public Live Blood Board.
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 space-y-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Blood Type</label>
            <select {...register('bloodType', { required: true })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm bg-white">
              <option value="">Select blood type</option>
              {BLOOD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            {errors.bloodType && <p className="text-red-500 text-xs mt-1">Required</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Patient Name</label>
            <input type="text" {...register('patientName')}
              placeholder="Patient full name (optional)"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Patient Phone</label>
            <input type="tel" {...register('patientPhone')}
              placeholder="Patient phone number (optional)"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Notes</label>
            <textarea {...register('notes')} rows={3}
              placeholder="Additional notes (optional)"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm resize-none" />
          </div>

          <div className="flex items-center gap-3">
            <input type="checkbox" id="isUrgent" {...register('isUrgent')}
              className="w-4 h-4 accent-red-600 cursor-pointer" />
            <label htmlFor="isUrgent" className="text-sm font-semibold text-slate-700 cursor-pointer">
              Mark as Urgent — notify nearby donors immediately
            </label>
          </div>

          {/* ─── Location Section ─────────────────────────────── */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-500 uppercase">Request Location</label>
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
              /* Show hospital's registered location as a read-only banner */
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
                      Donors will see your hospital&apos;s registered address. Click &quot;Edit Location&quot; to use a different location.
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
                      Your hospital profile doesn&apos;t have a location. Please use &quot;Edit Location&quot; to pin a location, or update your hospital profile.
                    </p>
                  </div>
                </div>
              )
            ) : (
              /* Show the MapPicker for custom location */
              <div className="space-y-2">
                <p className="text-xs text-slate-500 font-medium">
                  Pin a different location (e.g., off-site clinic or accident scene)
                </p>
                <MapPicker value={customLocation} onChange={setCustomLocation} />
                {customLocation && (
                  <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
                    <RiMapPinLine size={13} className="text-green-600" />
                    Location selected — this will override the hospital address.
                  </div>
                )}
              </div>
            )}
          </div>

          <button type="submit" disabled={mut.isPending}
            className="w-full flex items-center justify-center gap-2 bg-primary text-white font-bold py-3 rounded-xl hover:opacity-90 transition disabled:opacity-60">
            {mut.isPending ? 'Submitting...' : <><RiArrowRightLine size={16} /> Submit Request</>}
          </button>
        </form>
      </div>
    </div>
  )
}

export default HospitalReceiveRequestPage
