import React, { createContext, useState, useEffect, useContext } from 'react'

export const CityContext = createContext()

export function CityProvider({ children }) {
  const [selectedCity, setSelectedCity] = useState(null)
  const [showCityModal, setShowCityModal] = useState(false)

  // Her açılışta şehir kontrolü yap
  useEffect(() => {
    const savedCity = localStorage.getItem('selectedCity')
    
    // Kayıtlı şehir varsa ve 24 saat geçmişse yeniden sor
    const lastSelectionTime = localStorage.getItem('citySelectionTime')
    const now = Date.now()
    const dayInMs = 24 * 60 * 60 * 1000
    
    if (!savedCity || !lastSelectionTime || (now - parseInt(lastSelectionTime)) > dayInMs) {
      // Şehir yok veya eski, yeniden sor
      setShowCityModal(true)
      localStorage.removeItem('selectedCity')
      localStorage.removeItem('citySelectionTime')
    } else {
      setSelectedCity(savedCity)
    }
  }, [])

  const selectCity = (city) => {
    setSelectedCity(city)
    localStorage.setItem('selectedCity', city)
    localStorage.setItem('citySelectionTime', Date.now().toString())
    setShowCityModal(false)
  }

  const changeCity = () => {
    setShowCityModal(true)
  }

  const clearCity = () => {
    setSelectedCity(null)
    localStorage.removeItem('selectedCity')
    localStorage.removeItem('citySelectionTime')
    setShowCityModal(true)
  }

  const value = {
    selectedCity,
    showCityModal,
    selectCity,
    changeCity,
    clearCity,
  }

  return <CityContext.Provider value={value}>{children}</CityContext.Provider>
}

export function useCity() {
  const context = useContext(CityContext)
  if (!context) {
    throw new Error('useCity must be used within a CityProvider')
  }
  return context
}
