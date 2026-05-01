import { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm, useWatch, Controller } from 'react-hook-form'
import { useMutation, useQuery } from '@tanstack/react-query'
import { makeReceiveRequest, updateReceiveRequest, getRequestById } from '../../api/user.api'
import MapPicker from '../../components/shared/MapPicker.jsx'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import { RiAlertLine, RiArrowRightLine, RiInformationLine } from 'react-icons/ri'
import toast from 'react-hot-toast'

const BLOOD_TYPES = ['O-','O+','A-','A+','B-','B+','AB-','AB+']

const ReceiveRequestPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id

  const { register, handleSubmit, reset, control, setValue, formState: { errors } } = useForm({
    defaultValues: { isUrgent: false, location: null },
  })

  // Derived reactive values — fully memoizable by React Compiler
  const isUrgent = useWatch({ control, name: 'isUrgent' }) ?? false
  const selectedBloodType = useWatch({ control, name: 'bloodType' })

  const { data: existingData, isLoading: isFetching } = useQuery({
    queryKey: ['receive-request', id],
    queryFn: () => getRequestById('receive', id),
    enabled: isEdit,
  })

  // Populate form when editing an existing request
  useEffect(() => {
    if (existingData?.data) {
      const r = existingData.data
      reset({
        bloodType: r.bloodType,
        receivedDate: r.receivedDate ? new Date(r.receivedDate).toISOString().split('T')[0] : '',
        patientName: r.patientName,
        notes: r.notes,
        isUrgent: r.isUrgent ?? false,
        location: r.location?.coordinates ? { coordinates: r.location.coordinates, address: r.location.address } : null,
      })
    }
  }, [existingData, reset])

  const mut = useMutation({
    mutationFn: (data) => isEdit ? updateReceiveRequest(id, data) : makeReceiveRequest(data),
    onSuccess: () => {
      toast.success(isEdit ? 'Request updated' : 'Blood request submitted')
      navigate('/requests')
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Submission failed'),
  })

  const onSubmit = (data) => {
    if (!data.location) return toast.error('Please select your location on the map')
    mut.mutate({ ...data, location: { type: 'Point', ...data.location } })
  }

  if (isFetching) return <LoadingSpinner fullPage />

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-slide-up">
      <h1 className="text-2xl font-black text-[#0f172a]">{isEdit ? 'Edit Request' : 'Request Blood'}</h1>
      <p className="text-slate-400 text-sm">
        {isEdit
          ? 'Modify your current blood request details below.'
          : 'Submit a blood request for yourself or a patient. A verified hospital will review and match a compatible donor.'}
      </p>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 space-y-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

          {/* ── Emergency toggle — placed first so it unlocks "Unknown" blood type below ── */}
          <div
            onClick={() => setValue('isUrgent', !isUrgent, { shouldDirty: true })}
            className={`cursor-pointer rounded-xl border-2 p-4 transition-all select-none ${
              isUrgent
                ? 'bg-red-600 border-red-600 shadow-lg shadow-red-200'
                : 'bg-slate-50 border-slate-300 hover:border-slate-400 hover:bg-slate-100'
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

          {/* ── Blood Type + Date ── */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Blood Type Needed</label>
              <select
                {...register('bloodType', {
                  validate: (v) => !!v || 'Please select a blood type',
                })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm bg-white"
              >
                <option value="">Select blood type</option>
                {BLOOD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                {/* "Unknown" only visible when Emergency is ON */}
                {isUrgent && (
                  <option value="Unknown">Unknown — assess on arrival</option>
                )}
              </select>
              {errors.bloodType && <p className="text-red-500 text-xs mt-1">{errors.bloodType.message}</p>}

              {/* Amber tip when Unknown is actively chosen */}
              {isUrgent && selectedBloodType === 'Unknown' && (
                <div className="mt-2 flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3">
                  <RiInformationLine size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700">
                    The hospital will assess the required blood type on the patient&apos;s arrival. Nearby donors will still be notified immediately.
                  </p>
                </div>
              )}

              {/* Subtle hint when urgent is ON but type not chosen yet */}
              {isUrgent && !selectedBloodType && (
                <p className="text-xs text-slate-400 mt-1.5 italic">
                  Don&apos;t know the blood type? Choose &quot;Unknown&quot; for emergency requests.
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Date Needed</label>
              <input
                type="date"
                {...register('receivedDate', { required: true })}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm"
              />
              {errors.receivedDate && <p className="text-red-500 text-xs mt-1">Required</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Patient Name (Optional)</label>
            <input
              {...register('patientName')}
              placeholder="Enter patient name"
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Notes (Optional)</label>
            <textarea
              {...register('notes')}
              placeholder="Any additional info..."
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm min-h-[80px] resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Location</label>
            <Controller
              name="location"
              control={control}
              rules={{ required: true }}
              render={({ field }) => (
                <MapPicker value={field.value} onChange={field.onChange} />
              )}
            />
            {errors.location && <p className="text-red-500 text-xs mt-1">Please select your location on the map</p>}
          </div>

          <button
            type="submit"
            disabled={mut.isPending}
            className="w-full flex items-center justify-center gap-2 bg-[#0060a8] text-white font-bold py-3 rounded-xl hover:opacity-90 transition disabled:opacity-60"
          >
            {mut.isPending ? 'Processing...' : <><RiArrowRightLine size={16} /> {isEdit ? 'Update Request' : 'Submit Blood Request'}</>}
          </button>
        </form>
      </div>
    </div>
  )
}

export default ReceiveRequestPage
