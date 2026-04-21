import { RiDropLine, RiTestTubeLine } from 'react-icons/ri'

/**
 * Badge component to visually distinguish blood vs plasma donations.
 */
export default function DonationTypeBadge({ type, size = 'sm' }) {
  const isPlasma = type === 'plasma'
  const padding = size === 'lg' ? 'px-3 py-1.5 text-sm' : 'px-2 py-0.5 text-xs'

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-semibold ${padding} ${
        isPlasma
          ? 'bg-amber-100 text-amber-700'
          : 'bg-red-100 text-red-700'
      }`}
    >
      {isPlasma ? <RiTestTubeLine size={12} /> : <RiDropLine size={12} />}
      {isPlasma ? 'Plasma' : 'Blood'}
    </span>
  )
}
