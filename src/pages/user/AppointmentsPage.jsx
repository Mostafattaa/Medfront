import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { getAppointments, bookAppointment, cancelAppointment } from '../../api/user.api'
import { useAuthStore } from '../../store/authStore'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import StatusBadge from '../../components/shared/StatusBadge.jsx'
import BloodTypeBadge from '../../components/shared/BloodTypeBadge.jsx'
import DonationTypeBadge from '../../components/shared/DonationTypeBadge.jsx'
import ConfirmDialog from '../../components/shared/ConfirmDialog.jsx'
import EmptyState from '../../components/shared/EmptyState.jsx'
import {
  RiCalendarLine,
  RiAddLine,
  RiAlarmLine,
  RiTimeLine,
  RiHospitalLine,
  RiUserLine,
  RiArrowRightUpLine,
  RiHeartLine,
} from 'react-icons/ri'
import toast from 'react-hot-toast'

// Determine the "type" of appointment from context
const getAppointmentType = (apt) => {
  const notes = apt.notes || ''
  if (!apt.scheduledBy) return { label: 'Self-Booked', color: 'bg-slate-100 text-slate-600', icon: RiUserLine }
  if (notes.toLowerCase().includes('transfusion') || notes.toLowerCase().includes('patient')) {
    return { label: 'User → User (Patient)', color: 'bg-blue-100 text-blue-700', icon: RiHeartLine }
  }
  if (notes.toLowerCase().includes('matched donation') || notes.toLowerCase().includes('donor')) {
    return { label: 'User → User (Donor)', color: 'bg-purple-100 text-purple-700', icon: RiArrowRightUpLine }
  }
  return { label: 'User → Hospital', color: 'bg-red-100 text-red-700', icon: RiHospitalLine }
}

const getTimeRemaining = (appointmentDate) => {
  const now = new Date()
  const appt = new Date(appointmentDate)
  const diff = appt - now
  if (diff <= 0) return null
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${minutes}m`
  return `${minutes}m`
}

const AppointmentsPage = () => {
  const [showForm, setShowForm] = useState(false)
  const [cancelId, setCancelId] = useState(null)
  const qc = useQueryClient()
  const { register, handleSubmit, reset } = useForm()

  const { data, isLoading } = useQuery({ queryKey: ['appointments'], queryFn: getAppointments })
  const appointments = data?.data || []

  const { user } = useAuthStore()
  const userBloodType = user?.bloodType

  const bookMut = useMutation({
    mutationFn: bookAppointment,
    onSuccess: () => { qc.invalidateQueries(['appointments']); toast.success('Appointment booked'); reset(); setShowForm(false) },
    onError: (e) => toast.error(e.response?.data?.message || 'Booking failed'),
  })

  const cancelMut = useMutation({
    mutationFn: cancelAppointment,
    onSuccess: () => { qc.invalidateQueries(['appointments']); toast.success('Appointment cancelled') },
    onError: () => toast.error('Cancel failed'),
  })

  if (isLoading) return <LoadingSpinner fullPage />

  const now = new Date()
  const upcomingAppointments = appointments.filter(apt => new Date(apt.date) > now && apt.status === 'Scheduled')
  const pastAppointments = appointments.filter(apt => new Date(apt.date) <= now || apt.status !== 'Scheduled')

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-800">Appointments</h1>
          {userBloodType && (
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs text-slate-400 font-semibold">Your blood type:</span>
              <BloodTypeBadge type={userBloodType} />
            </div>
          )}
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1.5 bg-primary text-white text-sm font-bold px-4 py-2 rounded-xl hover:opacity-90 transition">
          <RiAddLine size={16} /> Book Appointment
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
          <h3 className="font-bold text-slate-700 mb-4">New Appointment</h3>
          <form onSubmit={handleSubmit(d => bookMut.mutate({ ...d, date: new Date(d.date).toISOString() }))} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Date &amp; Time</label>
              <input type="datetime-local" {...register('date', { required: true })}
                min={new Date().toISOString().slice(0, 16)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Donation Type</label>
              <select {...register('donationType', { required: true })}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm bg-white">
                <option value="blood">Blood (450ml)</option>
                <option value="plasma">Plasma (600ml)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Notes (optional)</label>
              <textarea {...register('notes')} rows={2} placeholder="Any special notes..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm resize-none" />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={bookMut.isPending}
                className="bg-primary text-white font-bold px-6 py-2.5 rounded-xl hover:opacity-90 transition disabled:opacity-60 text-sm">
                {bookMut.isPending ? 'Booking...' : 'Book'}
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                className="border border-slate-200 text-slate-600 font-bold px-6 py-2.5 rounded-xl hover:bg-slate-50 transition text-sm">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Upcoming Appointments */}
      {upcomingAppointments.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <RiAlarmLine size={20} className="text-primary" />
            Upcoming Appointments
          </h2>
          {upcomingAppointments.map(apt => {
            const timeRemaining = getTimeRemaining(apt.date)
            const isBlood = apt.donationType === 'blood' || !apt.donationType
            const aptType = getAppointmentType(apt)
            const AptIcon = aptType.icon
            return (
              <div key={apt._id} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${isBlood ? 'bg-red-50' : 'bg-purple-50'}`}>
                      <RiCalendarLine size={20} className={isBlood ? 'text-primary' : 'text-purple-600'} />
                    </div>
                    <div className="flex-1">
                      {/* Date, status, type badges */}
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <p className="font-bold text-slate-800">
                          {new Date(apt.date).toLocaleDateString('en-EG', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                        <StatusBadge status={apt.status} />
                        {apt.donationType && (
                          <DonationTypeBadge type={apt.donationType} />
                        )}
                      </div>

                      {/* Appointment Type + Blood Type row */}
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2.5 py-1 rounded-full ${aptType.color}`}>
                          <AptIcon size={11} />
                          {aptType.label}
                        </span>
                        {userBloodType && (
                          <BloodTypeBadge type={userBloodType} />
                        )}
                      </div>

                      {/* Time */}
                      <div className="flex items-center gap-2 mb-1">
                        <RiTimeLine size={14} className="text-slate-400" />
                        <span className="text-sm text-slate-600 font-semibold">
                          {new Date(apt.date).toLocaleTimeString('en-EG', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>

                      {/* Hospital / Self-booked */}
                      {apt.scheduledBy ? (
                        <div className="flex items-center gap-1.5 mt-1">
                          <RiHospitalLine size={13} className="text-blue-400" />
                          <span className="text-xs text-slate-500">
                            Scheduled by <strong className="text-slate-700">{apt.scheduledBy.name}</strong>
                          </span>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 mt-1">Self-booked</p>
                      )}

                      {/* Time remaining */}
                      {timeRemaining && (
                        <div className="flex items-center gap-2 mt-2">
                          <RiAlarmLine size={14} className="text-primary" />
                          <span className="text-sm font-bold text-primary">{timeRemaining} remaining</span>
                        </div>
                      )}

                      {/* Notes */}
                      {apt.notes && (
                        <p className="text-sm text-slate-500 mt-2 bg-slate-50 rounded-lg p-2">{apt.notes}</p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    {apt.status === 'Scheduled' && (
                      <>
                        {apt.rescheduleCount < 1 && apt.scheduledBy && (
                          <a
                            href={`/dashboard/appointments`}
                            className="text-xs text-blue-500 font-bold border border-blue-200 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition"
                            title="Contact hospital to reschedule, or use the link in your confirmation email"
                          >
                            Reschedule
                          </a>
                        )}
                        <button onClick={() => setCancelId(apt._id)}
                          className="text-xs text-red-500 font-bold hover:underline">
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Past/Completed Appointments */}
      {pastAppointments.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
            <RiCalendarLine size={20} className="text-slate-400" />
            Past Appointments
          </h2>
          {pastAppointments.map(apt => {
            const aptType = getAppointmentType(apt)
            const AptIcon = aptType.icon
            return (
              <div key={apt._id} className="bg-slate-50 rounded-xl p-5 border border-slate-200">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <RiCalendarLine size={20} className="text-slate-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <p className="font-bold text-slate-600 text-sm">
                          {new Date(apt.date).toLocaleDateString('en-EG', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                        {apt.donationType && (
                          <DonationTypeBadge type={apt.donationType} />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full ${aptType.color}`}>
                          <AptIcon size={10} />
                          {aptType.label}
                        </span>
                        {userBloodType && <BloodTypeBadge type={userBloodType} />}
                      </div>
                      <div className="flex items-center gap-2">
                        <RiTimeLine size={12} className="text-slate-400" />
                        <span className="text-xs text-slate-400">
                          {new Date(apt.date).toLocaleTimeString('en-EG', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      {apt.scheduledBy && (
                        <p className="text-xs text-slate-400 mt-0.5">
                          via <strong>{apt.scheduledBy.name}</strong>
                        </p>
                      )}
                      {apt.notes && <p className="text-xs text-slate-400 mt-1">{apt.notes}</p>}
                    </div>
                  </div>
                  <StatusBadge status={apt.status} />
                </div>
              </div>
            )
          })}
        </div>
      )}

      {appointments.length === 0 && (
        <EmptyState icon={RiCalendarLine} title="No appointments" message="Book your first appointment above." />
      )}

      <ConfirmDialog
        open={!!cancelId}
        message="Cancel this appointment?"
        onConfirm={() => { cancelMut.mutate(cancelId); setCancelId(null) }}
        onCancel={() => setCancelId(null)}
        confirmLabel="Yes, Cancel"
      />
    </div>
  )
}

export default AppointmentsPage
