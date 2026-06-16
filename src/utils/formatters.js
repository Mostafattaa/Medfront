export const formatDate = (date, opts = {}) =>
  new Date(date).toLocaleDateString('en-EG', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Cairo', ...opts })

export const formatDateTime = (date, opts = {}) =>
  new Date(date).toLocaleString('en-EG', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Cairo', ...opts })

export const formatDistance = (meters) =>
  meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${meters} m`

export const truncateHash = (hash, chars = 20) =>
  hash ? `${hash.slice(0, chars)}...` : '—'

export const capitalize = (str) =>
  str ? str.charAt(0).toUpperCase() + str.slice(1).toLowerCase() : ''
