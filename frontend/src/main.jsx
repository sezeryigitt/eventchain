import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import './styles.css'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import MyTickets from './pages/MyTickets'
import Admin from './pages/Admin'
import Verify from './pages/Verify'
import { WalletProvider } from './context/WalletContext'

function App() {
  return (
    <WalletProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/my" element={<MyTickets />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/verify" element={<Verify />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" />
    </WalletProvider>
  )
}

createRoot(document.getElementById('root')).render(<App />)
