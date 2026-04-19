import { useQuery } from '@tanstack/react-query'
import { getDonationHistory } from '../../api/user.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import EmptyState from '../../components/shared/EmptyState.jsx'
import BloodTypeBadge from '../../components/shared/BloodTypeBadge.jsx'
import StatusBadge from '../../components/shared/StatusBadge.jsx'
import { RiDropLine, RiTimeLine, RiHospitalLine } from 'react-icons/ri'

const DonationHistoryPage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['donation-history'],
    queryFn: getDonationHistory,
  })

  const history = data?.data || []

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-black text-slate-800">Donation History</h1>

      {history.length === 0 ? (
        <EmptyState
          icon={RiDropLine}
          title="No donation history yet"
          message="Your completed donations will appear here."
        />
      ) : (
        <div className="space-y-3">
          {history.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex flex-wrap items-center gap-4"
            >
              <BloodTypeBadge type={item.bloodType} />

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 text-sm text-slate-600">
                  <RiHospitalLine size={14} className="text-slate-400 flex-shrink-0" />
                  <span className="font-semibold truncate">
                    {item.reviewedBy?.name || '—'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <RiTimeLine size={13} className="flex-shrink-0" />
                  <span>
                    {item.date
                      ? new Date(item.date).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })
                      : new Date(item.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                  </span>
                </div>
              </div>

              <StatusBadge status="Completed" />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default DonationHistoryPage
