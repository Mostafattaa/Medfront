import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getMatchedDonors, setUserAvailability } from '../../api/hospital.api'
import BloodTypeBadge from '../../components/shared/BloodTypeBadge.jsx'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import EmptyState from '../../components/shared/EmptyState.jsx'
import { RiUserSearchLine, RiMapPinLine, RiMailLine, RiPhoneLine } from 'react-icons/ri'
import toast from 'react-hot-toast'

const BLOOD_TYPES = ['O-','O+','A-','A+','B-','B+','AB-','AB+']

const MatchedDonorsPage = () => {
  const [filters, setFilters] = useState({ bloodType: '', maxDistanceKm: 30 })
  const [searched, setSearched] = useState(false)
  const qc = useQueryClient()

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['matched-donors', filters],
    queryFn: () => getMatchedDonors(filters),
    enabled: searched,
  })
  const donors = data?.data?.donors || []

  const availMut = useMutation({
    mutationFn: ({ userId, isAvailable }) => setUserAvailability(userId, { isAvailable }),
    onSuccess: () => { qc.invalidateQueries(['matched-donors']); toast.success('Availability updated') },
    onError: () => toast.error('Update failed'),
  })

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
              <option value="">Any blood type</option>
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
                if (!filters.bloodType) return toast.error('Please select a blood type')
                setSearched(true)
                refetch()
              }}
              className="w-full flex items-center justify-center gap-2 bg-primary text-white font-bold py-2.5 rounded-xl hover:opacity-90 transition text-sm">
              <RiUserSearchLine size={16} /> Find Donors
            </button>
          </div>
        </div>
      </div>

      {isLoading ? <LoadingSpinner /> : (
        !searched ? null :
        donors.length === 0
          ? <EmptyState icon={RiUserSearchLine} title="No donors found" message="Try adjusting the blood type or distance filter." />
          : (
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-4 py-3 text-left text-xs font-black text-slate-400 uppercase">Donor</th>
                    <th className="px-4 py-3 text-left text-xs font-black text-slate-400 uppercase">Blood Type</th>
                    <th className="px-4 py-3 text-left text-xs font-black text-slate-400 uppercase">Email</th>
                    <th className="px-4 py-3 text-left text-xs font-black text-slate-400 uppercase">Phone</th>
                    <th className="px-4 py-3 text-left text-xs font-black text-slate-400 uppercase">Distance</th>
                    <th className="px-4 py-3 text-left text-xs font-black text-slate-400 uppercase">Blood Eligible</th>
                    <th className="px-4 py-3 text-left text-xs font-black text-slate-400 uppercase">Availability</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {donors.map(d => (
                    <tr key={d._id} className="hover:bg-slate-50 transition">
                      <td className="px-4 py-3 font-semibold text-slate-800">{d.firstName} {d.lastName}</td>
                      <td className="px-4 py-3"><BloodTypeBadge type={d.bloodType} /></td>
                      <td className="px-4 py-3 text-slate-500 text-xs">
                        <span className="flex items-center gap-1">
                          <RiMailLine size={13} className="flex-shrink-0" /> {d.email || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 text-xs">
                        <span className="flex items-center gap-1">
                          <RiPhoneLine size={13} className="flex-shrink-0" /> {d.phone || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-500 flex items-center gap-1">
                        <RiMapPinLine size={13} /> {d.distance ? `${(d.distance / 1000).toFixed(1)} km` : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${d.bloodEligible ? 'bg-green-50 text-green-600' : 'bg-slate-100 text-slate-400'}`}>
                          {d.bloodEligible ? 'Eligible' : 'Not Eligible'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => availMut.mutate({ userId: d._id, isAvailable: !d.isAvailable })}
                          className={`text-xs font-bold px-3 py-1 rounded-full transition ${d.isAvailable ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}>
                          {d.isAvailable ? 'Available' : 'Unavailable'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
      )}
    </div>
  )
}

export default MatchedDonorsPage
