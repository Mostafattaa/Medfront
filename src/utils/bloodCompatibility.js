export const BLOOD_DONATE_TO = {
  'O-': ['O-','O+','A-','A+','B-','B+','AB-','AB+'],
  'O+': ['O+','A+','B+','AB+'],
  'A-': ['A-','A+','AB-','AB+'],
  'A+': ['A+','AB+'],
  'B-': ['B-','B+','AB-','AB+'],
  'B+': ['B+','AB+'],
  'AB-': ['AB-','AB+'],
  'AB+': ['AB+'],
}

export const BLOOD_RECEIVE_FROM = {
  'O-': ['O-'],
  'O+': ['O-','O+'],
  'A-': ['O-','A-'],
  'A+': ['O-','O+','A-','A+'],
  'B-': ['O-','B-'],
  'B+': ['O-','O+','B-','B+'],
  'AB-': ['O-','A-','B-','AB-'],
  'AB+': ['O-','O+','A-','A+','B-','B+','AB-','AB+'],
}

export const PLASMA_DONATE_TO = {
  AB: ['AB','A','B','O'],
  A: ['A','O'],
  B: ['B','O'],
  O: ['O'],
}

export const getABOGroup = (bloodType) => bloodType?.replace(/[+-]$/, '') || ''

export const getDonateTo = (bloodType) => BLOOD_DONATE_TO[bloodType] || []
export const getReceiveFrom = (bloodType) => BLOOD_RECEIVE_FROM[bloodType] || []
export const isCompatible = (donor, recipient) => (BLOOD_RECEIVE_FROM[recipient] || []).includes(donor)
