export const formatDate = (date, opts = {}) =>
  new Date(date).toLocaleDateString('en-EG', { day: 'numeric', month: 'short', year: 'numeric', ...opts })

export const formatDateTime = (date) =>
  new Date(date).toLocaleString('en-EG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

export const formatDistance = (meters) =>
  meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${meters} m`

export const truncateHash = (hash, chars = 20) =>
  hash ? `${hash.slice(0, chars)}...` : '—'

export const capitalize = (str) =>
  str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : ''
