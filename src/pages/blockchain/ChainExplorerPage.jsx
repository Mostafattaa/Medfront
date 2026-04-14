import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { getChain, verifyChain } from '../../api/blockchain.api'
import LoadingSpinner from '../../components/shared/LoadingSpinner.jsx'
import { RiShieldCheckLine, RiShieldLine, RiArrowRightLine } from 'react-icons/ri'

const EVENT_STYLES = {
  DONATION_REQUEST_CREATED: { bg: 'bg-red-50 border-red-200', text: 'text-red-700', label: 'Donation Created' },
  RECEIVE_REQUEST_CREATED: { bg: 'bg-blue-50 border-blue-200', text: 'text-blue-700', label: 'Receive Created' },
  REQUEST_REVIEWED: { bg: 'bg-green-50 border-green-200', text: 'text-green-700', label: 'Request Reviewed' },
}

const ChainExplorerPage = () => {
  const { data: chainData, isLoading } = useQuery({ queryKey: ['chain'], queryFn: getChain })
  const { data: verifyData } = useQuery({ queryKey: ['chain-verify'], queryFn: verifyChain })

  const blocks = [...(chainData?.data?.chain || chainData?.data || [])].reverse()
  const isValid = verifyData?.data?.valid

  if (isLoading) return <LoadingSpinner fullPage />

  return (
    <div className="min-h-screen bg-[#f8f9fa]">
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <h1 className="text-3xl font-black text-slate-800">Blockchain Explorer</h1>
        <p className="text-slate-400 text-sm">Every blood and plasma donation request recorded on the MedBridge immutable ledger.</p>

        <div className={`rounded-xl p-4 flex items-center gap-3 border ${isValid ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          {isValid ? <RiShieldCheckLine size={20} className="text-green-600" /> : <RiShieldLine size={20} className="text-red-500" />}
          <div>
            <p className={`font-bold text-sm ${isValid ? 'text-green-700' : 'text-red-600'}`}>
              {isValid ? 'Chain Valid — All blocks verified' : 'Chain Invalid — Integrity check failed'}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">{blocks.length} blocks · {blocks.length > 0 ? `Latest: Block #${blocks[0]?.index}` : ''}</p>
          </div>
        </div>

        <div className="space-y-3">
          {blocks.map(block => {
            const event = block.data?.event
            const style = EVENT_STYLES[event] || { bg: 'bg-slate-50 border-slate-200', text: 'text-slate-500', label: 'Genesis Block' }
            const isGenesis = block.index === 0
            return (
              <div key={block.hash} className={`rounded-xl border p-5 ${isGenesis ? 'bg-[#1a1a2e] border-white/10' : 'bg-white border-slate-100'} hover:shadow-md transition-all`}>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center flex-shrink-0 ${isGenesis ? 'bg-white/10' : 'bg-slate-100'}`}>
                      <span className={`text-[10px] font-bold uppercase ${isGenesis ? 'text-white/40' : 'text-slate-400'}`}>Block</span>
                      <span className={`text-sm font-black ${isGenesis ? 'text-white' : 'text-slate-700'}`}>#{block.index}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        {isGenesis
                          ? <span className="text-xs font-black text-white/60 uppercase tracking-widest bg-white/10 px-2 py-0.5 rounded-full">Genesis Block</span>
                          : <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${style.bg} ${style.text}`}>{style.label}</span>
                        }
                        <span className={`text-xs ${isGenesis ? 'text-white/30' : 'text-slate-400'}`}>
                          {new Date(block.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p className={`text-xs font-mono truncate max-w-xs ${isGenesis ? 'text-white/40' : 'text-slate-400'}`}>{block.hash}</p>
                    </div>
                  </div>
                  {!isGenesis && (
                    <Link to={`/blockchain/block/${block.hash}`} className="flex items-center gap-1 text-xs font-bold text-[#b7131a] hover:underline flex-shrink-0">
                      View <RiArrowRightLine size={12} />
                    </Link>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default ChainExplorerPage
