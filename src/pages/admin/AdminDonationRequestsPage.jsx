import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getAllDonationRequests, updateDonationRequest } from '../../api/admin.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import BloodTypeBadge from '../../components/shared/BloodTypeBadge.jsx'
import StatusBadge from '../../components/shared/StatusBadge.jsx'
import { RiAlertLine, RiUserLine, RiGlobalLine, RiSearchLine } from 'react-icons/ri'
import useAuthStore from '../../store/authStore'
import toast from 'react-hot-toast'
import { formatDate } from '../../utils/dateUtils'

const STATUSES = ['Pending','Matched','Approved','Completed','Cancelled','Rejected']

const AdminDonationRequestsPage = () => {
  const [statusFilter, setStatusFilter] = useState('')
  const [viewMode, setViewMode] = useState('all') // 'all' or 'personal'
  const { user } = useAuthStore()
  const qc = useQueryClient()

  const { data, isLoading } = useQuery({ 
    queryKey: ['admin-donation-requests'], 
    queryFn: getAllDonationRequests 
  })
  
  // FIX: Accessing the correct nested path from the backend response
  const all = data?.data?.data?.requests || []
  
  let filtered = statusFilter ? all.filter(r => r.status === statusFilter) : all
  
  // Apply personal filter if enabled
  if (viewMode === 'personal') {
    filtered = filtered.filter(r => r.userId?._id === user?._id || r.userId === user?._id)
  }

  const updateMut = useMutation({
    mutationFn: ({ id, status }) => updateDonationRequest(id, { status }),
    onSuccess: () => {
      qc.invalidateQueries(['admin-donation-requests'])
      qc.invalidateQueries(['admin-stats'])
      toast.success('Status updated successfully')
    },
    onError: () => toast.error('Platform override failed'),
  })

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <div className="space-y-8 pb-20 max-w-[1400px] mx-auto animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Donation Oversight</h1>
          <p className="text-slate-500 font-medium mt-1">Global management of blood and plasma contributions.</p>
        </div>
        
        {/* View Toggle */}
        <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 shadow-inner">
            <button 
                onClick={() => setViewMode('all')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${viewMode === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
                <RiGlobalLine size={16} /> Global View
            </button>
            <button 
                onClick={() => setViewMode('personal')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all ${viewMode === 'personal' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
            >
                <RiUserLine size={16} /> My Requests
            </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
        <div className="flex items-center gap-2 px-3 text-slate-400 border-r border-slate-100 mr-2">
            <RiSearchLine size={18} />
            <span className="text-[10px] font-black uppercase tracking-widest">Filters</span>
        </div>
        <button onClick={() => setStatusFilter('')}
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${!statusFilter ? 'bg-slate-900 text-white shadow-lg' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}>
          Show All
        </button>
        {STATUSES.map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${statusFilter === s ? 'bg-red-600 text-white shadow-lg shadow-red-100' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)] overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
            <thead>
                <tr className="bg-slate-50/50 border-b border-slate-50">
                {['Registry ID','Contributor','Blood Type','Date Generated','Urgency','Status','Administrative Override'].map(h => (
                    <th key={h} className="px-6 py-5 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">{h}</th>
                ))}
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
                {filtered.map(r => (
                <tr key={r._id} className="hover:bg-slate-50/50 transition group">
                    <td className="px-6 py-5 text-xs text-slate-400 font-mono font-bold tracking-tighter">#{r.requestId}</td>
                    <td className="px-6 py-5">
                        <div className="flex flex-col">
                            <span className="font-bold text-slate-800">{r.userId?.firstName} {r.userId?.lastName}</span>
                            <span className="text-[10px] text-slate-400 font-medium">{r.userId?.email}</span>
                        </div>
                    </td>
                    <td className="px-6 py-5"><BloodTypeBadge type={r.bloodType} /></td>
                    <td className="px-6 py-5 text-slate-600 font-medium text-xs">{formatDate(r.createdAt)}</td>
                    <td className="px-6 py-5">
                    {r.isUrgent ? (
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-black text-red-600 bg-red-50 px-3 py-1.5 rounded-full uppercase tracking-widest shadow-sm">
                            <RiAlertLine size={14} /> Urgent
                        </span>
                    ) : (
                        <span className="text-[10px] text-slate-300 font-bold uppercase tracking-widest">Standard</span>
                    )}
                    </td>
                    <td className="px-6 py-5"><StatusBadge status={r.status} /></td>
                    <td className="px-6 py-5">
                    <select 
                        value={r.status} 
                        onChange={e => updateMut.mutate({ id: r._id, status: e.target.value })}
                        disabled={updateMut.isPending}
                        className="bg-slate-100 border border-slate-200 text-slate-900 text-[10px] font-black uppercase tracking-widest rounded-xl px-4 py-2 outline-none focus:ring-2 focus:ring-red-100 transition-all cursor-pointer hover:bg-slate-200"
                    >
                        {STATUSES.map(s => <option key={s} value={s} className="bg-white">{s}</option>)}
                    </select>
                    </td>
                </tr>
                ))}
            </tbody>
            </table>
        </div>
        
        {filtered.length === 0 && (
            <div className="py-20 text-center flex flex-col items-center justify-center">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                    <RiSearchLine size={32} className="text-slate-300" />
                </div>
                <p className="text-slate-400 font-bold text-lg tracking-tight">No requests matches your filter</p>
                <p className="text-slate-300 text-sm mt-1">Try adjusted your search or visibility settings.</p>
            </div>
        )}
      </div>
    </div>
  )
}

export default AdminDonationRequestsPage
