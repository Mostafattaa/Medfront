import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { useMutation, useQuery } from '@tanstack/react-query'
import { makeReceiveRequest, updateReceiveRequest, getRequestById } from '../../api/user.api'
import MapPicker from '../../components/shared/MapPicker.jsx'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import { RiAlertLine, RiArrowRightLine } from 'react-icons/ri'
import toast from 'react-hot-toast'

const BLOOD_TYPES = ['O-','O+','A-','A+','B-','B+','AB-','AB+']

const ReceiveRequestPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  
  const [location, setLocation] = useState(null)
  const [isUrgent, setIsUrgent] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  const { data: existingData, isLoading: isFetching } = useQuery({
    queryKey: ['receive-request', id],
    queryFn: () => getRequestById('receive', id),
    enabled: isEdit,
  })

  useEffect(() => {
    if (existingData?.data) {
      const r = existingData.data;
      reset({
        bloodType: r.bloodType,
        receivedDate: r.receivedDate ? new Date(r.receivedDate).toISOString().split('T')[0] : '',
        patientName: r.patientName,
        notes: r.notes
      });
      // eslint-disable-next-line
      setIsUrgent(r.isUrgent);
      if (r.location?.coordinates) {
        setLocation({ 
          coordinates: r.location.coordinates, 
          address: r.location.address 
        });
      }
    }
  }, [existingData, reset]);

  const mut = useMutation({
    mutationFn: (data) => isEdit ? updateReceiveRequest(id, data) : makeReceiveRequest(data),
    onSuccess: () => { 
      toast.success(isEdit ? 'Request updated' : 'Blood request submitted'); 
      navigate('/requests') 
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Submission failed'),
  })

  const onSubmit = (data) => {
    if (!location) return toast.error('Please select your location on the map')
    mut.mutate({ ...data, isUrgent, location: { type: 'Point', ...location } })
  }

  if (isFetching) return <LoadingSpinner fullPage />

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-slide-up">
      <h1 className="text-2xl font-black text-[#0f172a]">{isEdit ? 'Edit Request' : 'Request Blood'}</h1>
      <p className="text-slate-400 text-sm">
        {isEdit ? 'Modify your current blood request details below.' : 'Submit a blood request for yourself or a patient. A verified hospital will review and match a compatible donor.'}
      </p>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 space-y-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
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
          </div>

          <div>
             <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Patient Name (Optional)</label>
             <input {...register('patientName')} placeholder="Enter patient name"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm" />
          </div>

          <div>
             <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Notes (Optional)</label>
             <textarea {...register('notes')} placeholder="Any additional info..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm min-h-[80px] resize-none" />
          </div>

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
              <div className={`w-12 h-6 rounded-full transition-colors flex-shrink-0 relative ${isUrgent ? 'bg-white/30' : 'bg-slate-200'}`}>
                <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${isUrgent ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Location</label>
            <MapPicker value={location} onChange={setLocation} />
          </div>

          <button type="submit" disabled={mut.isPending}
            className="w-full flex items-center justify-center gap-2 bg-[#0060a8] text-white font-bold py-3 rounded-xl hover:opacity-90 transition disabled:opacity-60">
            {mut.isPending ? 'Processing...' : <><RiArrowRightLine size={16} /> {isEdit ? 'Update Request' : 'Submit Blood Request'}</>}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ReceiveRequestPage
