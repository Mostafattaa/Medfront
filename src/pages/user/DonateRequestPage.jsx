import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { useMutation, useQuery } from '@tanstack/react-query'
import { makeRequest, updateDonateRequest, getRequestById, getEligibility } from '../../api/user.api'
import MapPicker from '../../components/shared/MapPicker.jsx'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import { RiAlertLine, RiArrowRightLine, RiInformationLine } from 'react-icons/ri'
import toast from 'react-hot-toast'

const BLOOD_TYPES = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+']
const PLASMA_TYPES = ['O', 'A', 'B', 'AB']

const DonateRequestPage = () => {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const [location, setLocation] = useState(null)

  const { register, handleSubmit, control, reset, formState: { errors } } = useForm({
    defaultValues: { donationType: 'blood' },
  })

  const donationType = useWatch({ control, name: 'donationType' })
  const selectedBloodType = useWatch({ control, name: 'bloodType' })
  const bloodTypeOptions = donationType === 'plasma' ? PLASMA_TYPES : BLOOD_TYPES
  const isPlasma = donationType === 'plasma'

  // Fetch existing request when editing
  const { data: existingData, isLoading: isFetching } = useQuery({
    queryKey: ['donation-request', id],
    queryFn: () => getRequestById('donation', id),
    enabled: isEdit,
  })

  // Pre-fill the form in edit mode
  useEffect(() => {
    if (existingData?.data) {
      const r = existingData.data
      reset({
        donationType: r.donationType || 'blood',
        bloodType: r.bloodType,
        date: r.date ? new Date(r.date).toISOString().split('T')[0] : '',
        notes: r.notes || '',
      })
      if (r.location?.coordinates) {
        setLocation({ coordinates: r.location.coordinates, address: r.location.address })
      }
    }
  }, [existingData, reset])

  const { data: eligData } = useQuery({ queryKey: ['eligibility'], queryFn: getEligibility })

  const notEligible = isPlasma
    ? eligData?.data?.plasma?.eligible === false
    : eligData?.data?.blood?.eligible === false

  const mut = useMutation({
    mutationFn: (data) => isEdit ? updateDonateRequest(id, data) : makeRequest(data),
    onSuccess: () => {
      toast.success(isEdit ? 'Donation request updated' : 'Donation request submitted')
      navigate('/requests')
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Submission failed'),
  })

  const onSubmit = (data) => {
    if (!location) return toast.error('Please select your location on the map')
    mut.mutate({ ...data, location: { type: 'Point', ...location } })
  }

  if (isFetching) return <LoadingSpinner fullPage />

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-black text-slate-800">
        {isEdit ? 'Edit Donation Request' : 'Create Donation Request'}
      </h1>

      {!isEdit && notEligible && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <RiAlertLine size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-600 font-medium">
            Your medical record indicates you are currently not eligible for {donationType} donation. You can still submit a request, but it may be rejected by the hospital.
          </p>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 space-y-5">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

          {/* Donation Type */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Donation Type</label>
            <div className="flex gap-3">
              {['blood', 'plasma'].map((type) => (
                <label key={type} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value={type}
                    {...register('donationType')}
                    className="accent-primary"
                  />
                  <span className="text-sm font-semibold text-slate-700 capitalize">{type}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Blood / Plasma Type */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
              {isPlasma ? 'Plasma Type' : 'Blood Type'}
            </label>
            <select
              {...register('bloodType', {
                validate: (v) => !!v || 'Please select a blood type'
              })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm bg-white"
            >
              <option value="">Select {isPlasma ? 'plasma' : 'blood'} type</option>
              {bloodTypeOptions.map(t => <option key={t} value={t}>{t}</option>)}
              {!isPlasma && (
                <option value="Unknown">I don&apos;t know my blood type</option>
              )}
            </select>
            {errors.bloodType && <p className="text-red-500 text-xs mt-1">{errors.bloodType.message}</p>}

            {selectedBloodType === 'Unknown' && (
              <div className="mt-2 flex items-start gap-2 bg-blue-50 border border-blue-200 rounded-lg p-3">
                <RiInformationLine size={16} className="text-blue-500 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-blue-700">
                  No worries! The hospital will perform a quick blood type checkup when you arrive. Your donation request will still be reviewed and matched normally.
                </p>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Donation Date</label>
            <input type="date" {...register('date', { required: true })}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm" />
            {errors.date && <p className="text-red-500 text-xs mt-1">Required</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Notes (Optional)</label>
            <textarea
              {...register('notes')}
              placeholder="Any additional notes..."
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm resize-none min-h-[70px]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Your Location</label>
            <MapPicker value={location} onChange={setLocation} />
          </div>

          <button type="submit" disabled={mut.isPending}
            className="w-full flex items-center justify-center gap-2 bg-primary text-white font-bold py-3 rounded-xl hover:opacity-90 transition disabled:opacity-60">
            {mut.isPending
              ? (isEdit ? 'Updating...' : 'Submitting...')
              : <><RiArrowRightLine size={16} /> {isEdit ? 'Update Donation Request' : 'Submit Donation Request'}</>
            }
          </button>
        </form>
      </div>
    </div>
  )
}

export default DonateRequestPage
