import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import './styles.css'
import Navbar from './components/Navbar'
import CitySelectionModal from './components/CitySelectionModal'
import WalletConnectionModal from './components/WalletConnectionModal'
import Home from './pages/Home'
import MapPage from './pages/Map'
import EventDetail from './pages/EventDetail'
import Calendar from './pages/CalendarFixed'
import MyTickets from './pages/MyTickets'
import Verify from './pages/Verify'
import { WalletProvider } from './context/WalletContext'
import { CityProvider } from './context/CityContext'
import { SearchProvider } from './context/SearchContext'

function App() {
  const [showWalletModal, setShowWalletModal] = React.useState(() => {
    const hasConnected = localStorage.getItem('walletHasConnected');
    return !hasConnected;
  });
  const [walletConnected, setWalletConnected] = React.useState(() => {
    return localStorage.getItem('walletHasConnected') === 'true';
  });

  const handleWalletConnect = () => {
    setWalletConnected(true);
    setShowWalletModal(false);
    localStorage.setItem('walletHasConnected', 'true');
  };

  return (
    <WalletProvider>
      <CityProvider>
        <SearchProvider>
            <BrowserRouter>
              <WalletConnectionModal 
                show={showWalletModal && !walletConnected} 
                onConnect={handleWalletConnect} 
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
