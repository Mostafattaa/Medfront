import { useState } from 'react'

const useGeolocation = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const getPosition = () =>
    new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject(new Error('Geolocation not supported'))
      setLoading(true)
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLoading(false)
          resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        },
        (err) => {
          setLoading(false)
          setError(err.message)
          reject(err)
        }
      )
    })

  return { getPosition, loading, error }
}

export default useGeolocation
