import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getDonationHistory } from '../../api/user.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import EmptyState from '../../components/shared/EmptyState.jsx'
import BloodTypeBadge from '../../components/shared/BloodTypeBadge.jsx'
import DonationTypeBadge from '../../components/shared/DonationTypeBadge.jsx'
import {
  RiDropLine,
  RiTimeLine,
  RiHospitalLine,
  RiShieldCheckLine,
  RiCloseLine,
} from 'react-icons/ri'

const DonationHistoryPage = () => {
  const [activeTab, setActiveTab] = useState('Donation') // 'Donation' or 'Receiving'
  const [filter, setFilter] = useState('all')
  const [blockchainModal, setBlockchainModal] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['donation-history'],
    queryFn: getDonationHistory,
  })

  const rawHistory = Array.isArray(data?.data) ? data.data : []

  // Filter by tab (Donation/Receiving) and then by blood/plasma filter
  const history = rawHistory.filter((item) => {
    const matchesTab = item.type === activeTab
    const matchesFilter = filter === 'all' || item.donationType === filter
    return matchesTab && matchesFilter
  })

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex flex-col gap-6">
        {/* Header and Toggle */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <h1 className="text-2xl font-black text-slate-800">History Log</h1>
          
          <div className="flex bg-slate-100 p-1 rounded-xl">
            {['Donation', 'Receiving'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-lg text-sm font-bold transition ${
                  activeTab === tab 
                    ? 'bg-white text-primary shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Filter dropdown */}
        <div className="flex justify-end">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="text-xs font-bold border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-600 focus:outline-none focus:ring-2 focus:ring-red-100"
          >
            <option value="all">All Types</option>
            <option value="blood">Blood</option>
            <option value="plasma">Plasma</option>
          </select>
        </div>
      </div>

      {history.length === 0 ? (
        <EmptyState
          icon={activeTab === 'Donation' ? RiDropLine : RiTimeLine}
          title={`No ${activeTab.toLowerCase()} history yet`}
          message={
            filter === 'all'
              ? `Your completed ${activeTab.toLowerCase()}s will appear here.`
              : `No ${filter} ${activeTab.toLowerCase()}s found.`
          }
        />
      ) : (
        <div className="grid gap-4">
          {history.map((item) => (
            <div
              key={item._id}
              className="group bg-white rounded-2xl shadow-sm border border-slate-100 p-5 hover:border-red-100 transition duration-300"
            >
              <div className="flex flex-wrap items-center gap-4">
                {/* Icon Circle */}
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  activeTab === 'Donation' ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'
                }`}>
                  {activeTab === 'Donation' ? <RiDropLine size={24} /> : <RiShieldCheckLine size={24} />}
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center flex-wrap gap-2">
                    <DonationTypeBadge type={item.donationType || 'blood'} />
                    {item.volume && (
                      <span className="text-xs font-bold px-2 py-0.5 bg-slate-50 text-slate-500 rounded-full border border-slate-100">
                        {item.volume} ml
                      </span>
                    )}
                    <span className="text-[10px] uppercase tracking-wider font-black text-slate-300">
                      ID: {item._id.slice(-6)}
                    </span>
                  </div>

                  {/* Hospital */}
                  <div className="flex items-center gap-1.5 text-sm font-bold text-slate-700">
                    <RiHospitalLine size={14} className="text-slate-400" />
                    <span className="truncate">{item.scheduledBy?.name || 'MedBridge Center'}</span>
                  </div>
                  
                  {/* Date */}
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                    <RiTimeLine size={13} />
                    <span>
                      {new Date(item.date || item.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                </div>

                {/* Status & Blockchain */}
                <div className="flex flex-col items-end gap-2">
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest ${
                    activeTab === 'Donation' ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50 text-blue-600'
                  }`}>
                    Completed
                  </span>
                  
                  {item.blockchainTxHash && (
                    <button
                      onClick={() => setBlockchainModal(item)}
                      className="flex items-center gap-1 text-[10px] font-black text-slate-400 hover:text-primary transition"
                    >
                      <RiShieldCheckLine size={12} className="text-emerald-500" />
                      BC VERIFIED
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Blockchain record modal */}
      {blockchainModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <RiShieldCheckLine className="text-emerald-500" size={20} />
                Blockchain Record
              </h2>
              <button
                onClick={() => setBlockchainModal(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <RiCloseLine size={22} />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wide mb-0.5">
                  Transaction Hash
                </p>
                <p className="font-mono text-xs text-slate-700 break-all bg-slate-50 rounded p-2">
                  {blockchainModal.blockchainTxHash}
                </p>
              </div>
              {blockchainModal.blockIndex !== undefined && (
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wide mb-0.5">
                    Block Index
                  </p>
                  <p className="font-semibold text-slate-700">{blockchainModal.blockIndex}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wide mb-0.5">
                  Donation Type
                </p>
                <DonationTypeBadge type={blockchainModal.donationType || 'blood'} />
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wide mb-0.5">Date</p>
                <p className="text-slate-700">
                  {new Date(blockchainModal.date || blockchainModal.createdAt).toLocaleString()}
                </p>
              </div>
            </div>

            <button
              onClick={() => setBlockchainModal(null)}
              className="w-full py-2 rounded-xl bg-slate-100 text-slate-700 text-sm font-medium hover:bg-slate-200 transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DonationHistoryPage
