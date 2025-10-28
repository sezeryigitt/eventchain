import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import './styles.css'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import CitySelectionModal from './components/CitySelectionModal'
import Home from './pages/Home'
import MapPage from './pages/Map'
import EventDetail from './pages/EventDetail'
import Calendar from './pages/CalendarFixed'
import MyTickets from './pages/MyTickets'
import Admin from './pages/Admin'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminTickets from './pages/admin/AdminTickets'
import AdminManage from './pages/admin/AdminManage'
import AdminVerification from './pages/admin/AdminVerification'
import AdminCreate from './pages/admin/AdminCreate'
import Verify from './pages/Verify'
import Login from './pages/Login'
import { WalletProvider } from './context/WalletContext'
import { AuthProvider } from './context/AuthContext'
import { CityProvider } from './context/CityContext'
import { SearchProvider } from './context/SearchContext'

function App() {
  return (
    <AuthProvider>
      <WalletProvider>
        <CityProvider>
          <SearchProvider>
            <BrowserRouter>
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
              {/* Admin wrapper for auth; child routes are separate pages */}
              <Route element={<ProtectedRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="tickets" element={<AdminTickets />} />
                  <Route path="manage" element={<AdminManage />} />
                  <Route path="verification" element={<AdminVerification />} />
                  <Route path="create" element={<AdminCreate />} />
                </Route>
              </Route>
              <Route path="/verify" element={<Verify />} />
              <Route path="/login" element={<Login />} />
              </Routes>
              </div>
            </BrowserRouter>
            <Toaster position="top-right" />
          </SearchProvider>
        </CityProvider>
      </WalletProvider>
    </AuthProvider>
  )
}

createRoot(document.getElementById('root')).render(<App />)

function AdminLayout() {
  // Keep outer padding/container consistent
  return (
    <div className="max-w-5xl mx-auto p-6">
      <Outlet />
    </div>
  )
}
