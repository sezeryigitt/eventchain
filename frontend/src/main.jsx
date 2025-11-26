import React, { Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import './styles.css'
import Navbar from './shared/components/layout/Navbar.jsx'
import BottomNav from './shared/components/layout/BottomNav.jsx'
import LoadingState from './shared/components/ui/LoadingState.jsx'
import { WalletProvider, WalletContext } from './features/wallet/context/WalletContext.jsx'
import { CityProvider } from './features/city/context/CityContext.jsx'
import { SearchProvider } from './features/search/context/SearchContext.jsx'
import { DarkModeProvider } from './shared/context/DarkModeContext.jsx'

// Lazy load pages for better initial load performance
const Home = lazy(() => import('./features/events/pages/HomePage.jsx'))
const MapPage = lazy(() => import('./features/events/pages/MapPage.jsx'))
const EventDetail = lazy(() => import('./features/events/pages/EventDetailPage.jsx'))
const Calendar = lazy(() => import('./features/calendar/pages/CalendarPage.jsx'))
const MyTickets = lazy(() => import('./features/tickets/pages/MyTicketsPage.jsx'))
const Verify = lazy(() => import('./features/tickets/pages/VerifyPage.jsx'))
const CitySelectionModal = lazy(() => import('./features/city/components/CitySelectionModal.jsx'))
const WalletConnectionModal = lazy(() => import('./features/wallet/components/WalletConnectionModal.jsx'))
const WalletSetupGuideModal = lazy(() => import('./features/wallet/components/WalletSetupGuideModal.jsx'))

// AppContent needs to be inside WalletProvider to access context
function AppContent({ showWalletModal, setShowWalletModal }) {
  const { showSetupGuide, setShowSetupGuide, connect } = React.useContext(WalletContext);

  const handleSetupComplete = React.useCallback(() => {
    setShowSetupGuide(false);
    // Try to connect after guide completes
    setTimeout(() => connect(), 100);
  }, [setShowSetupGuide, connect]);

  return (
    <>
      <Suspense fallback={null}>
        <WalletSetupGuideModal
          show={showSetupGuide}
          onClose={() => setShowSetupGuide(false)}
          onComplete={handleSetupComplete}
        />
        <WalletConnectionModal 
          show={showWalletModal} 
          onClose={() => setShowWalletModal(false)} 
        />
        <CitySelectionModal />
      </Suspense>
      <Navbar />
      <div className="min-h-screen pb-16 lg:pb-0" id="main-content">
        <Suspense fallback={
          <div className="flex items-center justify-center min-h-screen">
            <LoadingState />
          </div>
        }>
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
        </Suspense>
      </div>
      <BottomNav />
    </>
  );
}

function App() {
  // Wallet modal no longer opens automatically
  const [showWalletModal, setShowWalletModal] = React.useState(false);

  return (
    <DarkModeProvider>
      <WalletProvider>
        <CityProvider>
          <SearchProvider>
            <BrowserRouter>
              <AppContent showWalletModal={showWalletModal} setShowWalletModal={setShowWalletModal} />
            </BrowserRouter>
            <Toaster 
              position="top-right"
              toastOptions={{
                className: 'dark:bg-slate-800 dark:text-white',
                style: {
                  background: 'var(--bg-primary)',
                  color: 'var(--text-primary)',
                }
              }}
            />
          </SearchProvider>
        </CityProvider>
      </WalletProvider>
    </DarkModeProvider>
  )
}

createRoot(document.getElementById('root')).render(<App />)
