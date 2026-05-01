import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import client from '../../api/client'
import {
  RiCalendarLine,
  RiHospitalLine,
  RiTimeLine,
  RiCheckLine,
  RiAlertLine,
  RiDropLine,
} from 'react-icons/ri'

const getRescheduleDetails = (token) =>
  client.get(`/api/reschedule/${token}`).then((r) => r.data)

const submitReschedule = ({ token, newDate }) =>
  client.post(`/api/reschedule/${token}`, { newDate }).then((r) => r.data)

const ReschedulePage = () => {
  const { token } = useParams()
  const [newDate, setNewDate] = useState('')
  const [confirmed, setConfirmed] = useState(null)

  const { data, isLoading, error } = useQuery({
    queryKey: ['reschedule', token],
    queryFn: () => getRescheduleDetails(token),
    retry: false,
  })

  const mutation = useMutation({
    mutationFn: submitReschedule,
    onSuccess: (result) => setConfirmed(result),
  })

  const today = new Date().toISOString().split('T')[0]

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-slate-500 text-sm">Loading appointment details...</p>
        </div>
      </div>
    )
  }

  // Token error or API error
  const apiError = error?.response?.data?.error || data?.error
  if (apiError || error) {
    const msg = apiError?.message || 'This reschedule link is invalid or has expired.'
    const isLimit = apiError?.code === 'RESCHEDULE_LIMIT'
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-md max-w-md w-full p-8 text-center space-y-4">
          <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto">
            <RiAlertLine size={28} className="text-red-500" />
          </div>
          <h1 className="text-xl font-black text-slate-800">
            {isLimit ? 'Reschedule Limit Reached' : 'Link Unavailable'}
          </h1>
          <p className="text-slate-500 text-sm">{msg}</p>
          {isLimit && (
            <p className="text-xs text-slate-400">
              Please contact the hospital directly to reschedule.
            </p>
          )}
        </div>
      </div>
    )
  }

  const appointment = data?.appointment

  // Confirmation screen
  if (confirmed) {
    const newDateFormatted = new Date(confirmed.appointment?.newDate).toLocaleDateString(
      undefined,
      { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
    )
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-md max-w-md w-full p-8 text-center space-y-4">
          <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            <RiCheckLine size={28} className="text-green-500" />
          </div>
          <h1 className="text-xl font-black text-slate-800">Appointment Rescheduled</h1>
          <p className="text-slate-500 text-sm">
            Your appointment has been successfully rescheduled to:
          </p>
          <div className="bg-slate-50 rounded-xl p-4">
            <p className="font-bold text-slate-700">{newDateFormatted}</p>
            {confirmed.appointment?.hospital?.name && (
              <p className="text-sm text-slate-500 mt-1">
                {confirmed.appointment.hospital.name}
              </p>
            )}
          </div>
          <p className="text-xs text-slate-400">
            A confirmation email has been sent to you. See you soon!
          </p>
        </div>
      </div>
    )
  }

  if (!appointment) return null

  const currentDate = new Date(appointment.date)
  const formattedDate = currentDate.toLocaleDateString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })
  const formattedTime = currentDate.toLocaleTimeString(undefined, {
    hour: 'numeric', minute: '2-digit', hour12: true,
  })

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-md max-w-md w-full p-8 space-y-6">
        {/* Header */}
        <div className="text-center">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <RiDropLine size={24} className="text-red-500" />
          </div>
          <h1 className="text-xl font-black text-slate-800">Reschedule Appointment</h1>
          <p className="text-sm text-slate-500 mt-1">Select a new date for your donation</p>
        </div>

        {/* Current appointment details */}
        <div className="bg-slate-50 rounded-xl p-4 space-y-2">
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">
            Current Appointment
          </p>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <RiCalendarLine size={15} className="text-slate-400" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <RiTimeLine size={15} className="text-slate-400" />
            <span>{formattedTime}</span>
          </div>
          {appointment.hospital?.name && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <RiHospitalLine size={15} className="text-slate-400" />
              <span>{appointment.hospital.name}</span>
            </div>
          )}
          {appointment.hospital?.address && (
            <p className="text-xs text-slate-400 pl-5">{appointment.hospital.address}</p>
          )}
        </div>

        {/* New date picker */}
        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-700">
            Select New Date
          </label>
          <input
            type="datetime-local"
            min={new Date().toISOString().slice(0, 16)}
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-300"
          />
        </div>

        {/* Error from mutation */}
        {mutation.error && (
          <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 rounded-xl p-3">
            <RiAlertLine size={15} />
            <span>
              {mutation.error?.response?.data?.error?.message || 'Failed to reschedule. Please try again.'}
            </span>
          </div>
        )}

        {/* Submit */}
        <button
          onClick={() => mutation.mutate({ token, newDate: new Date(newDate).toISOString() })}
          disabled={!newDate || mutation.isPending}
          className="w-full py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {mutation.isPending ? 'Rescheduling...' : 'Confirm Reschedule'}
        </button>

        <p className="text-xs text-center text-slate-400">
          You can only reschedule once. Contact the hospital for further changes.
        </p>
      </div>
    </div>
  )
}

export default ReschedulePage
