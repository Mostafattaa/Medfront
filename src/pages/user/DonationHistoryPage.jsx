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
  const [filter, setFilter] = useState('all')
  const [blockchainModal, setBlockchainModal] = useState(null)

  const { data, isLoading } = useQuery({
    queryKey: ['donation-history'],
    queryFn: getDonationHistory,
  })

  const rawHistory = Array.isArray(data?.data) ? data.data : []

  const history = rawHistory.filter((item) => {
    if (filter === 'all') return true
    return item.donationType === filter
  })

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-black text-slate-800">Donation History</h1>

        {/* Filter dropdown */}
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-red-300"
        >
          <option value="all">All Types</option>
          <option value="blood">Blood</option>
          <option value="plasma">Plasma</option>
        </select>
      </div>

      {history.length === 0 ? (
        <EmptyState
          icon={RiDropLine}
          title="No donation history yet"
          message={
            filter === 'all'
              ? 'Your completed donations will appear here.'
              : `No ${filter} donations found.`
          }
        />
      ) : (
        <div className="space-y-3">
          {history.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-xl shadow-sm border border-slate-100 p-5"
            >
              <div className="flex flex-wrap items-center gap-3">
                {/* Blood type badge */}
                {item.scheduledBy?.bloodType && (
                  <BloodTypeBadge type={item.scheduledBy.bloodType} />
                )}

                {/* Donation type badge */}
                <DonationTypeBadge type={item.donationType || 'blood'} />

                {/* Volume */}
                {item.volume && (
                  <span className="text-xs text-slate-500 font-medium">
                    {item.volume} ml
                  </span>
                )}

                <div className="flex-1 min-w-0 space-y-1">
                  {/* Hospital */}
                  <div className="flex items-center gap-1.5 text-sm text-slate-600">
                    <RiHospitalLine size={14} className="text-slate-400 flex-shrink-0" />
                    <span className="font-semibold truncate">
                      {item.scheduledBy?.name || '—'}
                    </span>
                  </div>
                  {item.scheduledBy?.address && (
                    <p className="text-xs text-slate-400 truncate pl-5">
                      {item.scheduledBy.address}
                    </p>
                  )}

                  {/* Date */}
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <RiTimeLine size={13} className="flex-shrink-0" />
                    <span>
                      {new Date(item.date || item.createdAt).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                </div>

                {/* Blockchain verification */}
                {item.blockchainTxHash && (
                  <button
                    onClick={() => setBlockchainModal(item)}
                    className="flex items-center gap-1 text-xs text-emerald-600 hover:text-emerald-700 font-medium"
                    title="View blockchain record"
                  >
                    <RiShieldCheckLine size={15} />
                    Verified
                  </button>
                )}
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
