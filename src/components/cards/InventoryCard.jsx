import BloodTypeBadge from '../shared/BloodTypeBadge.jsx'
import { RiEditLine } from 'react-icons/ri'

const InventoryCard = ({ item, onEdit }) => {
  const pct = item.requiredBags > 0 ? Math.min((item.availableBags / item.requiredBags) * 100, 100) : 100
  const isCritical = item.availableBags < item.requiredBags
  const isLow = pct < 75 && !isCritical

  return (
    <div className={`bg-white rounded-xl p-6 shadow-sm border-2 transition-all hover:shadow-md ${isCritical ? 'border-red-200' : isLow ? 'border-orange-200' : 'border-slate-100'}`}>
      <div className="flex items-start justify-between mb-4">
        <BloodTypeBadge type={item.bloodType} size="lg" />
        <button onClick={() => onEdit?.(item)} className="p-1.5 rounded-lg hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition">
          <RiEditLine size={16} />
        </button>
      </div>

      <div className="mb-3">
        <div className={`text-4xl font-black mb-0.5 ${isCritical ? 'text-red-600' : 'text-slate-800'}`}>
          {item.availableBags}
        </div>
        <div className="text-xs text-slate-400 font-medium">Available / {item.requiredBags} required</div>
      </div>

      <div className="w-full bg-slate-100 rounded-full h-2 mb-2">
        <div className={`h-2 rounded-full transition-all ${isCritical ? 'bg-red-500' : isLow ? 'bg-orange-400' : 'bg-[#0060a8]'}`}
          style={{ width: `${pct}%` }} />
      </div>

      <p className={`text-xs font-bold uppercase tracking-wide ${isCritical ? 'text-red-500' : isLow ? 'text-orange-500' : 'text-[#0060a8]'}`}>
        {isCritical ? 'Critical — Restock Required' : isLow ? 'Running Low' : 'Stable Supply'}
      </p>
    </div>
  )
}

export default InventoryCard
