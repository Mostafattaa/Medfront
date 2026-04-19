import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { submitReceiveRequest } from '../../api/hospital.api'
import MapPicker from '../../components/shared/MapPicker.jsx'
import { RiArrowRightLine, RiInformationLine } from 'react-icons/ri'
import toast from 'react-hot-toast'

const BLOOD_TYPES = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+']

const HospitalReceiveRequestPage = () => {
  const navigate = useNavigate()
  const [location, setLocation] = useState(null)
  const { register, handleSubmit, formState: { errors } } = useForm()

  const mut = useMutation({
    mutationFn: submitReceiveRequest,
    onSuccess: () => {
      toast.success('Blood request submitted successfully')
      navigate('/hospital/requests')
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Submission failed'),
  })

  const onSubmit = (data) => {
    if (!location) return toast.error('Please select a location on the map')
    mut.mutate({
      ...data,
      isUrgent: data.isUrgent === true || data.isUrgent === 'true',
      location: { type: 'Point', ...location },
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

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Location</label>
            <MapPicker value={location} onChange={setLocation} />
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
