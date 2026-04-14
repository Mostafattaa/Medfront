// Client-side eligibility display helpers (NOT for calculation — server does that)

export const BLOOD_INTERVAL_DAYS = 56
export const PLASMA_INTERVAL_DAYS = 7
export const PLASMA_MAX_PER_YEAR = 24

export const plasmaVolumeByWeight = (weight) => {
  if (weight >= 70) return 800
  if (weight >= 60) return 750
  if (weight >= 50) return 625
  return 0
}

export const daysUntil = (date) => {
  if (!date) return null
  return Math.max(0, Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24)))
}

export const isEligibleNow = (nextEligibleDate) => {
  if (!nextEligibleDate) return true
  return new Date(nextEligibleDate) <= new Date()
}
