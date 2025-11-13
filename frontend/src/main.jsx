import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import './styles.css'
import Navbar from './shared/components/layout/Navbar.jsx'
import CitySelectionModal from './features/city/components/CitySelectionModal.jsx'
import WalletConnectionModal from './features/wallet/components/WalletConnectionModal.jsx'
import Home from './features/events/pages/HomePage.jsx'
import MapPage from './features/events/pages/MapPage.jsx'
import EventDetail from './features/events/pages/EventDetailPage.jsx'
import Calendar from './features/calendar/pages/CalendarPage.jsx'
import MyTickets from './features/tickets/pages/MyTicketsPage.jsx'
import Verify from './features/tickets/pages/VerifyPage.jsx'
import { WalletProvider } from './features/wallet/context/WalletContext.jsx'
import { CityProvider } from './features/city/context/CityContext.jsx'
import { SearchProvider } from './features/search/context/SearchContext.jsx'

function App() {
  // Wallet modal artık otomatik açılmıyor
  const [showWalletModal, setShowWalletModal] = React.useState(false);

  return (
    <WalletProvider>
      <CityProvider>
        <SearchProvider>
            <BrowserRouter>
              <WalletConnectionModal 
                show={showWalletModal} 
                onClose={() => setShowWalletModal(false)} 
              />
              <CitySelectionModal />
              <Navbar />
              <div className="min-h-screen">
                <Routes>
              <Route path="/" element={<Navigate to="/all-events" replace />} />
              <Route path="/calendar" element={<Calendar />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/all-events" element={<Home />} />
              <Route path="/events" element={<Navigate to="/map" replace />} />
              <Route path="/events/:id" element={<EventDetail />} />
              <Route path="/mytickets" element={<MyTickets />} />
              <Route path="/verify" element={<Verify />} />
              </Routes>
              </div>
            </BrowserRouter>
            <Toaster position="top-right" />
        </SearchProvider>
      </CityProvider>
    </WalletProvider>
  )
}

createRoot(document.getElementById('root')).render(<App />)
