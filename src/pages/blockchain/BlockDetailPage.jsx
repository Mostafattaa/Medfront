import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getBlockByHash } from '../../api/blockchain.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import { RiArrowLeftLine, RiFileCopyLine } from 'react-icons/ri'
import toast from 'react-hot-toast'

const EVENT_COLORS = {
  DONATION_REQUEST_CREATED: 'bg-red-100 text-red-700',
  RECEIVE_REQUEST_CREATED: 'bg-blue-100 text-blue-700',
  REQUEST_REVIEWED: 'bg-green-100 text-green-700',
}

const BlockDetailPage = () => {
  const { hash } = useParams()
  const { data, isLoading } = useQuery({ queryKey: ['block', hash], queryFn: () => getBlockByHash(hash) })
  const block = data?.data

  const copy = (text) => { navigator.clipboard.writeText(text); toast.success('Copied') }

  if (isLoading) return <LoadingSpinner fullPage />
  if (!block) return <p className="text-center text-slate-400 py-16">Block not found</p>

  const eventStyle = EVENT_COLORS[block.data?.event] || 'bg-slate-100 text-slate-500'

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      <div className="max-w-3xl mx-auto px-6 py-10 space-y-6">
        <Link to="/blockchain" className="flex items-center gap-2 text-slate-500 hover:text-slate-700 text-sm font-semibold">
          <RiArrowLeftLine size={16} /> Back to Chain Explorer
        </Link>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="bg-[#1a1a2e] px-6 py-5 flex items-center justify-between">
            <div>
              <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-1">Block</p>
              <p className="text-white font-black text-3xl">#{block.index}</p>
            </div>
            {block.data?.event && (
              <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${eventStyle}`}>
                {block.data.event.replace(/_/g, ' ')}
              </span>
            )}
          </div>

          <div className="p-6 space-y-5">
            {[
              { label: 'Hash', value: block.hash },
              { label: 'Previous Hash', value: block.previousHash },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-xs font-bold text-slate-400 uppercase mb-1.5">{label}</p>
                <div className="flex items-center gap-2 bg-slate-50 rounded-xl px-4 py-3">
                  <p className="text-xs font-mono text-slate-600 flex-1 break-all">{value}</p>
                  <button onClick={() => copy(value)} className="text-slate-400 hover:text-slate-600 flex-shrink-0">
                    <RiFileCopyLine size={14} />
                  </button>
                </div>
              </div>
            ))}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase mb-1.5">Timestamp</p>
                <p className="text-sm text-slate-700 font-semibold">{new Date(block.timestamp).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase mb-1.5">Nonce</p>
                <p className="text-sm text-slate-700 font-mono">{block.nonce}</p>
              </div>
            </div>

            {block.data && (
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase mb-1.5">Block Data</p>
                <pre className="bg-slate-900 text-green-400 text-xs rounded-xl p-4 overflow-x-auto leading-relaxed">
                  {JSON.stringify(block.data, null, 2)}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default BlockDetailPage
