import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getMatchedDonors, setUserAvailability, getEligibleRequestsForDonor, assignDonorToRequest, scheduleAppointment } from '../../api/hospital.api'
import BloodTypeBadge from '../../components/shared/BloodTypeBadge.jsx'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import EmptyState from '../../components/shared/EmptyState.jsx'
import StatusBadge from '../../components/shared/StatusBadge.jsx'
import Pagination from '../../components/shared/Pagination.jsx'
import { RiUserSearchLine, RiMapPinLine, RiMailLine, RiPhoneLine, RiCloseLine, RiCalendarLine, RiCheckLine, RiAlertLine, RiDropLine } from 'react-icons/ri'
import toast from 'react-hot-toast'
import { toLocalISOString } from '../../utils/dateUtils'

const BLOOD_TYPES = ['O-','O+','A-','A+','B-','B+','AB-','AB+']

const MatchedDonorsPage = () => {
  const [filters, setFilters] = useState({ bloodType: '', maxDistanceKm: 30 })
  const [searched, setSearched] = useState(false)
  const [selectedDonor, setSelectedDonor] = useState(null)
  const [assignModal, setAssignModal] = useState({ open: false, donor: null, request: null })
  const [appointmentDate, setAppointmentDate] = useState('')
  const [page, setPage] = useState(1)
  const PER_PAGE = 10
  const qc = useQueryClient()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['matched-donors', filters],
    queryFn: () => getMatchedDonors(filters),
    enabled: searched,
  })
  const donors = data?.data?.donors || []

  // Fetch eligible requests for selected donor
  const { data: requestsData, isLoading: requestsLoading } = useQuery({
    queryKey: ['eligible-requests', selectedDonor],
    queryFn: () => getEligibleRequestsForDonor(selectedDonor),
    enabled: !!selectedDonor,
  })
  const eligibleRequests = requestsData?.data?.requests || []

  useEffect(() => {
    setPage(1)
  }, [filters, searched])

  const totalPages = Math.ceil(donors.length / PER_PAGE)
  const paginated = donors.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const availMut = useMutation({
    mutationFn: ({ userId, isAvailable }) => setUserAvailability(userId, { isAvailable }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['matched-donors'] }); toast.success('Availability updated') },
    onError: () => toast.error('Update failed'),
  })

  const assignMut = useMutation({
    mutationFn: assignDonorToRequest,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['matched-donors'] })
      qc.invalidateQueries({ queryKey: ['eligible-requests'] })
      qc.invalidateQueries({ queryKey: ['hospital-requests'] })
      qc.invalidateQueries({ queryKey: ['hospital-appointments'] })
      toast.success('Donor assigned and appointment scheduled!')
      setAssignModal({ open: false, donor: null, request: null })
      setSelectedDonor(null)
      setAppointmentDate('')
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Assignment failed'),
  })

  const handleAssign = () => {
    if (!appointmentDate) {
      toast.error('Please select an appointment date')
      return
    }

    const isoAppointmentDate = new Date(appointmentDate).toISOString()

    if (assignModal.request) {
      assignMut.mutate({
        donorId: assignModal.donor._id,
        requestId: assignModal.request._id,
        appointmentDate: isoAppointmentDate,
      })
    } else {
      scheduleMut.mutate({
        userId: assignModal.donor._id,
        date: isoAppointmentDate,
        donationType: 'blood'
      });
    }
  }

  const scheduleMut = useMutation({
    mutationFn: (data) => scheduleAppointment(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['matched-donors'] });
      qc.invalidateQueries({ queryKey: ['hospital-appointments'] });
      toast.success('Appointment scheduled for general donation!');
      setAssignModal({ open: false, donor: null, request: null });
      setAppointmentDate('');
    },
    onError: (e) => toast.error(e.response?.data?.message || 'Scheduling failed'),
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-slate-800">Matched Donors</h1>

      {/* Filter form */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Blood Type</label>
            <select value={filters.bloodType} onChange={e => setFilters(f => ({ ...f, bloodType: e.target.value }))}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm bg-white">
              <option value="">All blood types</option>
              {BLOOD_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">Max Distance: {filters.maxDistanceKm} km</label>
            <input type="range" min={5} max={100} step={5} value={filters.maxDistanceKm}
              onChange={e => setFilters(f => ({ ...f, maxDistanceKm: Number(e.target.value) }))}
              className="w-full accent-primary" />
          </div>
          <div className="flex items-end">
            <button
              onClick={() => {
                setSearched(true)
                refetch()
              }}
              className="w-full flex items-center justify-center gap-2 bg-[#0060a8] text-white font-bold py-2.5 rounded-xl hover:opacity-90 transition text-sm">
              <RiUserSearchLine size={16} /> Find Donors
            </button>
          </div>
        </div>
      </div>

      {isLoading ? <LoadingSpinner /> : (
        !searched ? (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-8 text-center">
            <RiUserSearchLine size={48} className="mx-auto text-slate-300 mb-3" />
            <p className="text-slate-500 font-semibold">Select filters and click &quot;Find Donors&quot; to search</p>
          </div>
        ) :
        donors.length === 0
          ? <EmptyState icon={RiUserSearchLine} title="No donors found" message="Try adjusting the blood type or distance filter." />
          : (
            <>
              <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden table-scroll">
                <table className="table-compact text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      <th className="table-cell-nowrap text-left text-xs font-black text-slate-400 uppercase">Donor</th>
                      <th className="table-cell-nowrap text-left text-xs font-black text-slate-400 uppercase">Blood Type</th>
                      <th className="table-cell-nowrap text-left text-xs font-black text-slate-400 uppercase">Email</th>
                      <th className="table-cell-nowrap text-left text-xs font-black text-slate-400 uppercase">Phone</th>
                      <th className="table-cell-nowrap text-left text-xs font-black text-slate-400 uppercase">Distance</th>
                      <th className="table-cell-nowrap text-left text-xs font-black text-slate-400 uppercase">Eligible</th>
                      <th className="table-cell-nowrap text-left text-xs font-black text-slate-400 uppercase">Availability</th>
                      <th className="table-cell-nowrap text-left text-xs font-black text-slate-400 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {paginated.map(d => (
                      <tr key={d._id} className="hover:bg-slate-50 transition">
                        <td className="table-cell-nowrap font-bold text-slate-800">{d.firstName} {d.lastName}</td>
                        <td className="table-cell-nowrap"><BloodTypeBadge type={d.bloodType} /></td>
                        <td className="table-cell-nowrap text-slate-500 text-xs">
                          {d.email ? (
                            <a href={`mailto:${d.email}`} className="flex items-center gap-1 hover:text-[#0060a8]">
                              <RiMailLine size={14} className="flex-shrink-0" /> {d.email}
                            </a>
                          ) : '—'}
                        </td>
                        <td className="table-cell-nowrap text-slate-500 text-xs">
                          {d.phone ? (
                            <a href={`tel:${d.phone}`} className="flex items-center gap-1 hover:text-[#0060a8]">
                              <RiPhoneLine size={14} className="flex-shrink-0" /> {d.phone}
                            </a>
                          ) : '—'}
                        </td>
                        <td className="table-cell-nowrap text-slate-500 flex items-center gap-1">
                          <RiMapPinLine size={14} /> {d.distanceKm !== undefined ? `${d.distanceKm.toFixed(1)} km` : '—'}
                        </td>
                        <td className="table-cell-nowrap">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${d.bloodEligible ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                            {d.bloodEligible ? 'Eligible' : 'Resting'}
                          </span>
                        </td>
                        <td className="table-cell-nowrap">
                          <button onClick={() => availMut.mutate({ userId: d._id, isAvailable: !d.isAvailable })}
                            className={`text-xs font-black px-3 py-1.5 rounded-full transition ${d.isAvailable ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}>
                            {d.isAvailable ? 'Available' : 'Busy'}
                          </button>
                        </td>
                        <td className="table-cell-nowrap">
                          <div className="flex gap-2">
                            <button
                              onClick={() => setSelectedDonor(d._id)}
                              className="flex items-center gap-1 bg-[#0060a8] text-white text-[10px] font-black px-3 py-1.5 rounded-lg hover:opacity-90 transition shadow-sm"
                              title="Assign to a specific receive request"
                            >
                              <RiUserSearchLine size={14} /> Assign
                            </button>
                            <button
                              onClick={() => {
                                setSelectedDonor(null); // Ensure no request is selected
                                setAssignModal({ open: true, donor: d, request: null }); // request: null means general donation
                              }}
                              className="flex items-center gap-1 bg-green-600 text-white text-[10px] font-black px-3 py-1.5 rounded-lg hover:bg-green-700 transition shadow-sm"
                              title="Schedule for general inventory donation"
                            >
                              <RiDropLine size={14} /> Add to Stock
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} theme="hospital" />
            </>
          )
      )}

      {/* Eligible Requests Modal */}
      {selectedDonor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-lg font-black text-slate-800">Eligible Receive Requests</h2>
              <button onClick={() => setSelectedDonor(null)} className="text-slate-400 hover:text-slate-600">
                <RiCloseLine size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {requestsLoading ? (
                <LoadingSpinner />
              ) : eligibleRequests.length === 0 ? (
                <EmptyState 
                  icon={RiUserSearchLine} 
                  title="No eligible requests" 
                  message="No pending receive requests match this donor's blood type." 
                />
              ) : (
                <div className="space-y-3">
                  {eligibleRequests.map(req => (
                    <div key={req._id} className="bg-slate-50 rounded-lg p-4 border border-slate-200 hover:border-primary transition">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <BloodTypeBadge type={req.bloodType} />
                          <StatusBadge status={req.status} />
                          {req.isUrgent && (
                            <span className="flex items-center gap-1 text-xs font-bold text-red-600">
                              <RiAlertLine size={13} /> Urgent
                            </span>
                          )}
                        </div>
                        <button
                          onClick={() => {
                            const donor = donors.find(d => d._id === selectedDonor)
                            setAssignModal({ open: true, donor, request: req })
                          }}
                          className="flex items-center gap-1 bg-primary text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:opacity-90 transition">
                          <RiCheckLine size={14} /> Select
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <span className="text-xs text-slate-400 font-semibold uppercase block mb-0.5">Requester</span>
                          <span className="font-semibold text-slate-700">
                            {req.userId?.firstName} {req.userId?.lastName}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs text-slate-400 font-semibold uppercase block mb-0.5">Date</span>
                          <span className="text-slate-600">
                            {new Date(req.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {req.userId?.email && (
                          <div>
                            <span className="text-xs text-slate-400 font-semibold uppercase block mb-0.5">Email</span>
                            <a href={`mailto:${req.userId.email}`} className="text-primary hover:underline text-xs">
                              {req.userId.email}
                            </a>
                          </div>
                        )}
                        {req.userId?.phone && (
                          <div>
                            <span className="text-xs text-slate-400 font-semibold uppercase block mb-0.5">Phone</span>
                            <a href={`tel:${req.userId.phone}`} className="text-primary hover:underline text-xs">
                              {req.userId.phone}
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Assign Confirmation Modal */}
      {assignModal.open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-black text-slate-800 mb-4">Schedule Appointment</h2>
            
            <div className="space-y-4 mb-6">
              <div className="bg-slate-50 rounded-lg p-3">
                <span className="text-xs text-slate-400 font-semibold uppercase block mb-1">Donor</span>
                <span className="font-bold text-slate-700">
                  {assignModal.donor?.firstName} {assignModal.donor?.lastName}
                </span>
                <span className="ml-2">
                  <BloodTypeBadge type={assignModal.donor?.bloodType} />
                </span>
              </div>

              <div className="bg-slate-50 rounded-lg p-3">
                <span className="text-xs text-slate-400 font-semibold uppercase block mb-1">
                  {assignModal.request ? 'Patient' : 'Fulfillment'}
                </span>
                <span className="font-bold text-slate-700">
                  {assignModal.request 
                    ? `${assignModal.request?.userId?.firstName} ${assignModal.request?.userId?.lastName}`
                    : 'General Inventory Donation'}
                </span>
                {assignModal.request && (
                  <span className="ml-2">
                    <BloodTypeBadge type={assignModal.request?.bloodType} />
                  </span>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1.5">
                  <RiCalendarLine size={14} className="inline mr-1" />
                  Appointment Date & Time
                </label>
                <input
                  type="datetime-local"
                  value={appointmentDate}
                  onChange={e => setAppointmentDate(e.target.value)}
                  min={toLocalISOString(new Date())}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-primary outline-none text-sm"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setAssignModal({ open: false, donor: null, request: null })
                  setAppointmentDate('')
                }}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition text-sm">
                Cancel
              </button>
              <button
                onClick={handleAssign}
                disabled={assignMut.isPending || !appointmentDate}
                className="flex-1 px-4 py-2.5 rounded-xl bg-primary text-white font-bold hover:opacity-90 transition text-sm disabled:opacity-50 disabled:cursor-not-allowed">
                {assignMut.isPending ? 'Assigning...' : 'Confirm & Schedule'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MatchedDonorsPage
