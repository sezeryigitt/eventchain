import React from 'react'
import { useParams, Link } from 'react-router-dom'
import client from '../api/client'
import { WalletContext } from '../context/WalletContext'
import { toast } from 'react-hot-toast'
import { ethers } from 'ethers'
import { getCategoryIcon } from '../utils/categoryIcons'

const USD_ESTIMATE_RATE = 3200
const NETWORK_NAME = 'Hardhat Testnet'
const NETWORK_COLOR = 'emerald' // emerald for testnet, blue for mainnet
const ESTIMATED_GAS_FEE_ETH = 0.002 // Approximate gas fee for ticket purchase

export default function EventDetail() {
  const { id } = useParams()
  const { isConnected, isSepolia, address, connect, switchToTargetChain} = React.useContext(WalletContext)
  const [event, setEvent] = React.useState(null)
  const [tickets, setTickets] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  const [ticketQuantities, setTicketQuantities] = React.useState({})
  const [highlightSummary, setHighlightSummary] = React.useState(false)
  const [showConfirmModal, setShowConfirmModal] = React.useState(false)
  const [recentlyChangedTicket, setRecentlyChangedTicket] = React.useState(null)
  const [purchasedTicketCounts, setPurchasedTicketCounts] = React.useState({})

  React.useEffect(() => {
    loadEventData()
  }, [id])
  
  // Reload purchase counts when wallet connects or changes
  React.useEffect(() => {
    if (address && tickets.length > 0) {
      loadPurchasedTicketCounts(tickets)
    }
  }, [address])

  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [id])

  const loadEventData = async () => {
    try {
      setLoading(true)
      const [eventRes, ticketsRes] = await Promise.all([
        client.get(`/api/events/${id}`),
        client.get(`/api/events/${id}/tickets`)
      ])
      
      setEvent(eventRes.data)
      setTickets(ticketsRes.data || [])
      
      // Load purchased ticket counts for this wallet if connected
      if (address && ticketsRes.data) {
        await loadPurchasedTicketCounts(ticketsRes.data)
      }
    } catch (e) {
      toast.error('Event not found')
    } finally {
      setLoading(false)
    }
  }
  
  const loadPurchasedTicketCounts = async (ticketsList) => {
    if (!address) return
    
    try {
      // Get all purchases for this wallet (note: backend uses 'buyer' parameter)
      const purchasesRes = await client.get(`/api/purchases?buyer=${address.toLowerCase()}`)
      const purchases = purchasesRes.data || []
      
      console.log('Loaded purchases for wallet:', address, purchases)
      
      // Count tickets purchased per ticket type
      const counts = {}
      ticketsList.forEach(ticket => {
        // Count individual purchase records (each record = 1 ticket)
        const ticketPurchases = purchases.filter(p => p.ticket_id === ticket.id)
        counts[ticket.id] = ticketPurchases.length // Each purchase is 1 ticket
      })
      
      console.log('Ticket counts:', counts)
      setPurchasedTicketCounts(counts)
    } catch (e) {
      console.error('Failed to load purchase history:', e)
    }
  }
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    })
  }

  const getTicketQuantity = (ticketId) => {
    return ticketQuantities[ticketId] || 0
  }

  const updateTicketQuantity = (ticketId, quantity) => {
    const alreadyPurchased = purchasedTicketCounts[ticketId] || 0
    const totalWithNew = alreadyPurchased + quantity
    
    // Check if trying to exceed limit (including already purchased)
    if (totalWithNew > 5) {
      toast.error(
        `⚠️ Limit Reached: You already own ${alreadyPurchased} ticket(s) of this type.\n\nTo prevent ticket scalping and ensure fair access for everyone, we limit purchases to 5 tickets per wallet address.`,
        { duration: 6000 }
      )
      return
    }
    
    const maxAllowed = 5 - alreadyPurchased
    const newQuantity = Math.max(0, Math.min(quantity, maxAllowed))
    
    setTicketQuantities(prev => ({
      ...prev,
      [ticketId]: newQuantity
    }))
    
    // Show info when reaching limit
    if (totalWithNew === 5 && newQuantity > 0) {
      toast('🎫 You\'ve reached the maximum of 5 tickets for this type. This limit helps prevent scalping and ensures fair distribution.', {
        icon: 'ℹ️',
        duration: 4000
      })
    }
    
    // Highlight order summary when quantity changes
    setHighlightSummary(true)
    setTimeout(() => setHighlightSummary(false), 600)
    
    // Show visual feedback on the ticket card
    if (newQuantity > 0) {
      setRecentlyChangedTicket(ticketId)
      setTimeout(() => setRecentlyChangedTicket(null), 800)
    }
  }

  const getTotalPrice = () => {
    let totalUSD = 0
    let totalETH = 0
    tickets.forEach(ticket => {
      const quantity = getTicketQuantity(ticket.id)
      if (quantity > 0) {
        const priceEth = parseFloat(ticket.price_eth || 0)
        totalETH += priceEth * quantity
        totalUSD += priceEth * USD_ESTIMATE_RATE * quantity
      }
    })
    return { totalUSD, totalETH }
  }

  const getSelectedTickets = () => {
    return tickets.filter(ticket => getTicketQuantity(ticket.id) > 0)
  }

  const handlePurchaseClick = () => {
    const selectedTickets = getSelectedTickets()
    
    if (selectedTickets.length === 0) {
      toast.error('Please select at least one ticket')
      return
    }

    if (!isConnected) {
      toast.error('Please connect your wallet')
      connect()
      return
    }

    if (!isSepolia) {
      toast.error('Please switch to correct network')
      switchToTargetChain()
      return
    }

    // Show confirmation modal
    setShowConfirmModal(true)
  }

  const confirmPurchase = async () => {
    setShowConfirmModal(false)
    
    const selectedTickets = getSelectedTickets()

    try {
      if (!window.ethereum) throw new Error('Wallet not detected')
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      
      const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS
      if (!contractAddress) throw new Error('Contract not configured')

      const abi = ['function buy(uint256 id) payable']
      const contract = new ethers.Contract(contractAddress, abi, signer)
      
      toast.loading(`Processing transaction for ${selectedTickets.length} ticket type(s)...`)
      
      // Process each ticket type
      for (const ticket of selectedTickets) {
        const quantity = getTicketQuantity(ticket.id)
        const priceWei = ethers.parseEther(String(ticket.price_eth || 0))
        const totalPrice = priceWei * BigInt(quantity)
        
        // Use blockchain_id if available, otherwise convert MongoDB ObjectId to uint256
        let ticketBlockchainId
        if (ticket.blockchain_id) {
          ticketBlockchainId = BigInt(ticket.blockchain_id)
        } else {
          // Convert MongoDB ObjectId (24-char hex) to BigInt
          // This is a temporary workaround - ideally tickets should be minted on blockchain first
          const hexId = ticket.id.toString()
          ticketBlockchainId = BigInt('0x' + hexId)
          console.log(`Converting MongoDB ID ${hexId} to blockchain ID:`, ticketBlockchainId.toString())
        }
        
        console.log('Buying ticket:', { 
          name: ticket.name,
          blockchainId: ticketBlockchainId.toString(), 
          quantity, 
          pricePerTicket: ticket.price_eth,
          totalPrice: ethers.formatEther(totalPrice) + ' ETH'
        })
        
        const tx = await contract.buy(ticketBlockchainId, { value: totalPrice })
        await tx.wait()
        
        // Try to record purchase in backend
        try {
          await client.post('/api/purchases', {
            ticket_id: ticket.id,
            buyer_address: address,
            transaction_hash: tx.hash,
            quantity: quantity,
          })
        } catch (backendError) {
          // Check if it's the 5 ticket limit error
          if (backendError.response?.data?.error === 'max_tickets_per_wallet') {
            toast.dismiss()
            const already = backendError.response.data.already_purchased || 0
            toast.error(
              `⚠️ Purchase Blocked: You already own ${already} ticket(s) of this type.\n\nTo combat ticket scalping and black market resale, we enforce a strict limit of 5 tickets per wallet address. This ensures fair access for genuine fans.`,
              { duration: 7000 }
            )
            // Reload to show updated counts
            await loadEventData()
            return
          }
          throw backendError
        }
      }

      toast.dismiss()
      toast.success(`Tickets purchased successfully! 🎉`)
      setTicketQuantities({}) // Reset all quantities
      loadEventData()
    } catch (e) {
      toast.dismiss()
      console.error(e)
      toast.error(e?.message || 'Purchase failed')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 pt-20">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse grid grid-cols-12 gap-6">
            <div className="col-span-3 space-y-4">
              <div className="h-64 bg-slate-200 rounded-lg" />
              <div className="h-96 bg-slate-200 rounded-lg" />
            </div>
            <div className="col-span-6 h-96 bg-slate-200 rounded-lg" />
            <div className="col-span-3 space-y-4">
              <div className="h-64 bg-slate-200 rounded-lg" />
              <div className="h-48 bg-slate-200 rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center pt-20">
        <div className="text-center bg-white p-8 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Event Not Found</h2>
          <Link to="/map" className="text-blue-600 hover:text-blue-800">
            Back to Events
          </Link>
        </div>
      </div>
    )
  }

  const categoryInfo = event.category ? getCategoryIcon(event.category) : null

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 pt-20">
      {/* Header with Event Title and Basic Info */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <Link
            to="/all-events"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 text-sm font-medium"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Events
          </Link>

          <div className="space-y-6">
            <img 
              src={event.ticket_image_url || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200'}
              alt={event.title}
              className="w-full h-[400px] object-cover rounded-2xl shadow-lg"
              style={{ aspectRatio: '16 / 9' }}
            />
            
            <div>
              <div className="flex items-center gap-3 mb-4">
                
              </div>
              
              <h1 className="text-4xl font-bold text-slate-900 mb-6 leading-tight">{event.title}</h1>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                {/* Event Information */}
                <div className="bg-white rounded-lg p-4 border border-slate-200 shadow-sm">
                  <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Event Information
                  </h3>
                  
                  <div className="space-y-3">
                    <div className="flex items-start gap-2">
                      <svg className="w-4 h-4 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <div className="flex-1">
                        <p className="text-xs text-slate-500">Date & Time</p>
                        <p className="text-xs font-semibold text-slate-900">{formatDate(event.date)}</p>
                        <p className="text-xs text-slate-600">{formatTime(event.date)}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-2">
                      <svg className="w-4 h-4 text-emerald-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0L6.343 16.657a8 8 0 1111.314 0z" />
                      </svg>
                      <div className="flex-1">
                        <p className="text-xs text-slate-500">Venue</p>
                        <p className="text-xs font-semibold text-slate-900">{event.venue}</p>
                        <p className="text-xs text-slate-600">{event.city}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-2">
                      <svg className="w-4 h-4 text-purple-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                      </svg>
                      <div className="flex-1">
                        <p className="text-xs text-slate-500">Category</p>
                        <p className="text-xs font-semibold text-slate-900">{event.category}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-2">
                      <svg className="w-4 h-4 text-amber-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                      </svg>
                      <div className="flex-1">
                        <p className="text-xs text-slate-500">Tickets Available</p>
                        <p className="text-xs font-semibold text-slate-900">{tickets.length} ticket type(s)</p>
                      </div>
                    </div>
                    
                    {event.description && (
                      <div className="pt-3 border-t border-slate-200">
                        <p className="text-xs text-slate-500 mb-1">Description</p>
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                          {event.description}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Event Organizer */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                  <h3 className="text-sm font-bold text-blue-900 mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    Event Organizer
                  </h3>
                  
                  <div className="bg-white rounded-lg p-3 mb-2 border border-blue-100">
                    <div className="flex items-start gap-2 mb-2">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-md">
                        {(event.organizer_name || event.venue)?.charAt(0) || 'M'}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{event.organizer_name || event.venue || 'Mirage Hotel & Casino'}</h4>
                        <p className="text-xs text-slate-500">Event Management Company</p>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-xs font-semibold border border-emerald-200 mt-1">
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          Verified Organizer
                        </span>
                      </div>
                    </div>
                    
                    <div className="pt-2 border-t border-slate-200">
                      <p className="text-xs font-semibold text-slate-500 uppercase mb-1">Contact Person</p>
                      <p className="font-semibold text-slate-900 text-xs">Sarah Johnson</p>
                      <p className="text-xs text-slate-500">Event Coordinator</p>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <a
                      href="mailto:contact@eventchain.com"
                      className="flex items-center gap-2 p-2 bg-white hover:bg-blue-50 rounded-lg transition-colors border border-blue-100"
                    >
                      <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <div className="flex-1">
                        <p className="text-xs text-slate-500">Email</p>
                        <p className="text-xs text-slate-900 font-semibold">contact@eventchain.com</p>
                      </div>
                    </a>
                    
                    <a
                      href="tel:+1555123456 7"
                      className="flex items-center gap-2 p-2 bg-white hover:bg-blue-50 rounded-lg transition-colors border border-blue-100"
                    >
                      <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <div className="flex-1">
                        <p className="text-xs text-slate-500">Phone</p>
                        <p className="text-xs text-slate-900 font-semibold">+1 (555) 123-4567</p>
                      </div>
                    </a>
                  </div>
                  
                  <div className="mt-2 pt-2 border-t border-blue-200">
                    <p className="text-xs text-slate-600 text-center">
                      💬 Response time: <span className="font-semibold">Within 24 hours</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content - 3 Column Layout */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-12 gap-6">
          
          {/* Left Column: Important Info Only */}
          <div className="col-span-12 lg:col-span-3 space-y-6">
            
            {/* Important Information - Now the only item in left column */}
            <section className="bg-amber-50 rounded-lg shadow-sm border-2 border-amber-300 p-5">
              <h3 className="text-lg font-bold text-amber-900 mb-4 flex items-center gap-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                Important Information
              </h3>
              
              <ul className="space-y-3 text-sm text-amber-900">
                <li className="flex items-start gap-3">
                  <span className="text-xl flex-shrink-0">📱</span>
                  <span className="leading-relaxed">Entry requires your digital ticket QR code</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-xl flex-shrink-0">🎫</span>
                  <span className="leading-relaxed">Maximum 5 tickets per wallet address</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-xl flex-shrink-0">⏰</span>
                  <span className="leading-relaxed">Doors open 30 minutes before event</span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="text-xl flex-shrink-0">⛽</span>
                  <span className="leading-relaxed"><strong className="font-bold">Gas fees are NOT included</strong> in ticket prices and will be added by your wallet during checkout</span>
                </li>
              </ul>
            </section>
          </div>

          {/* Right Column: Main Content */}
          <div className="col-span-12 lg:col-span-6">
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                    <svg className="w-7 h-7 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                    </svg>
                    Select Your Tickets
                  </h2>
                  <p className="text-sm text-slate-600 mt-2">Choose quantity for each ticket type</p>
                </div>
                <div className="flex items-center gap-2 px-3 py-2 bg-emerald-50 rounded-lg border border-emerald-200">
                  <svg className="w-4 h-4 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-xs font-bold text-emerald-700">{NETWORK_NAME}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
                {tickets.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-xl border border-slate-200">
                    <div className="w-24 h-24 mx-auto bg-gradient-to-br from-slate-100 to-slate-200 rounded-full flex items-center justify-center mb-4 shadow-inner">
                      <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                      </svg>
                    </div>
                    <p className="text-lg font-bold text-slate-900">No tickets available</p>
                    <p className="text-sm text-slate-600 mt-2">Check back soon for updates!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {tickets.map(ticket => {
                      const remaining = (ticket.quantity_total || 0) - (ticket.quantity_sold || 0)
                      const priceEth = parseFloat(ticket.price_eth || 0)
                      const estimatedUsd = new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD',
                        maximumFractionDigits: 0
                      }).format(priceEth * USD_ESTIMATE_RATE)
                      const soldPercentage = ((ticket.quantity_sold || 0) / ticket.quantity_total * 100)
                      const quantity = getTicketQuantity(ticket.id)
                      const isVIP = ticket.name?.toLowerCase().includes('vip')
                      const isEarlyBird = ticket.name?.toLowerCase().includes('early')
                      const alreadyPurchased = purchasedTicketCounts[ticket.id] || 0
                      const maxAllowed = 5 - alreadyPurchased

                      const isRecentlyChanged = recentlyChangedTicket === ticket.id
                      
                      return (
                        <div key={ticket.id} className={`rounded-xl p-4 border-2 transition-all duration-300 relative ${
                          isRecentlyChanged
                            ? 'border-emerald-500 shadow-lg shadow-emerald-200 bg-emerald-50'
                            : isVIP 
                            ? 'bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 border-amber-300 hover:border-amber-400 hover:shadow-xl shadow-amber-100' 
                            : 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-lg'
                        }`}>
                          {/* Success checkmark animation */}
                          {isRecentlyChanged && quantity > 0 && (
                            <div className="absolute top-3 right-3 animate-in zoom-in-50 duration-300">
                              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500 text-white text-xs font-bold rounded-full shadow-lg">
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                                <span>Added!</span>
                              </div>
                            </div>
                          )}
                          
                          {isVIP && !isRecentlyChanged && (
                            <div className="absolute top-3 right-3">
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold rounded-full shadow-md">
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                                VIP
                              </span>
                            </div>
                          )}
                          
                          <div className="mb-4">
                            <div className="flex items-start justify-between mb-2">
                              <h3 className={`text-lg font-bold ${
                                isVIP ? 'text-amber-900' : 'text-slate-900'
                              }`}>{ticket.name}</h3>
                              {isEarlyBird && remaining < 50 && remaining > 0 && (
                                <span className="px-2 py-0.5 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold rounded-full shadow-sm animate-pulse">
                                  🔥 Limited!
                                </span>
                              )}
                              {!isEarlyBird && remaining < 10 && remaining > 0 && (
                                <span className="px-2 py-0.5 bg-red-50 text-red-700 text-xs font-bold rounded-full border border-red-200">
                                  {remaining} left
                                </span>
                              )}
                            </div>
                            {ticket.description && (
                              <p className="text-xs text-slate-600 mt-1 line-clamp-2">{ticket.description}</p>
                            )}
                          </div>
                          
                          <div className="mb-4">
                            <div className={`text-2xl font-bold bg-gradient-to-r ${
                              isVIP ? 'from-amber-600 to-orange-600' : 'from-blue-600 to-indigo-600'
                            } bg-clip-text text-transparent`}>{ticket.price_eth} ETH</div>
                            <div className="text-xs text-slate-500 font-medium">≈ {estimatedUsd} per ticket</div>
                          </div>

                          {/* Already Owned Badge */}
                          {alreadyPurchased > 0 && (
                            <div className="mb-3 px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg">
                              <div className="flex items-center gap-2">
                                <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span className="text-xs font-semibold text-blue-900">
                                  You own {alreadyPurchased} ticket{alreadyPurchased > 1 ? 's' : ''}
                                </span>
                              </div>
                            </div>
                          )}
                          
                          {/* Quantity Selector */}
                          <div className={`rounded-lg p-3 border-2 ${
                            alreadyPurchased >= 5 ? 'bg-red-50 border-red-300' : 'bg-slate-50 border-slate-200'
                          }`}>
                            {alreadyPurchased >= 5 ? (
                              <div className="text-center py-4">
                                <svg className="w-8 h-8 text-red-500 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                                <p className="text-sm font-bold text-red-900">Maximum Reached</p>
                                <p className="text-xs text-red-700 mt-1 leading-relaxed">You've purchased the maximum (5) tickets</p>
                                <p className="text-xs text-red-600 mt-2 leading-relaxed italic">This limit prevents scalping & ensures fair access</p>
                              </div>
                            ) : (
                              <>
                                <div className="flex items-center justify-between mb-2">
                                  <label className="block text-xs font-semibold text-slate-700">Quantity</label>
                                  {quantity >= maxAllowed && maxAllowed < 5 && (
                                    <span className="text-xs font-bold text-amber-700 flex items-center gap-1">
                                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                      </svg>
                                      Max limit
                                    </span>
                                  )}
                                </div>
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => updateTicketQuantity(ticket.id, quantity - 1)}
                                disabled={quantity <= 0}
                                className="w-8 h-8 rounded-lg bg-white border-2 border-slate-300 hover:border-blue-500 hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M20 12H4" />
                                </svg>
                              </button>
                              <div className={`w-12 h-8 rounded-lg bg-white border-2 flex items-center justify-center ${
                                quantity >= 5 ? 'border-amber-500' : 'border-blue-500'
                              }`}>
                                <span className="text-lg font-bold text-slate-900">{quantity}</span>
                              </div>
                              <button
                                onClick={() => updateTicketQuantity(ticket.id, quantity + 1)}
                                disabled={quantity >= Math.min(remaining, maxAllowed)}
                                className="w-8 h-8 rounded-lg bg-white border-2 border-slate-300 hover:border-blue-500 hover:bg-blue-50 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                                </svg>
                              </button>
                            </div>
                                <div className="flex items-center justify-between mt-2">
                                  <p className="text-xs text-slate-500">{remaining} available</p>
                                  <p className="text-xs text-amber-700 font-semibold">
                                    {alreadyPurchased > 0 ? `Can buy: ${maxAllowed} more` : 'Max: 5/wallet'}
                                  </p>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
            </div>
          </div>

          {/* Order Summary - Right Column */}
          <div className="col-span-12 lg:col-span-3">
            <div className="sticky top-24">
              <div className={`bg-white rounded-xl shadow-lg border-2 overflow-hidden transition-all duration-300 ${
                highlightSummary ? 'border-blue-400 shadow-blue-200 shadow-2xl' : 'border-slate-200'
              }`}>
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      Order Summary
                    </h3>
                    <div className="flex items-center gap-1.5 px-2 py-1 bg-white/20 rounded-md">
                      <svg className="w-3.5 h-3.5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-xs font-bold text-white">{NETWORK_NAME}</span>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  {getSelectedTickets().length === 0 ? (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 mx-auto bg-slate-100 rounded-full flex items-center justify-center mb-3">
                        <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                      </div>
                      <p className="text-sm font-medium text-slate-600">No tickets selected</p>
                      <p className="text-xs text-slate-500 mt-1">Select quantity to add tickets</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {getSelectedTickets().map(ticket => {
                        const quantity = getTicketQuantity(ticket.id)
                        const priceEth = parseFloat(ticket.price_eth || 0)
                        const totalUSD = priceEth * USD_ESTIMATE_RATE * quantity
                        
                        return (
                          <div key={ticket.id} className="flex items-start justify-between py-2 border-b border-slate-200 last:border-0 transition-colors hover:bg-slate-50">
                            <div className="flex-1">
                              <p className="text-sm font-semibold text-slate-900">{quantity} × {ticket.name}</p>
                              <p className="text-xs text-slate-500 mt-0.5">{ticket.price_eth} ETH each</p>
                            </div>
                            <div className="text-right ml-3 min-w-[90px]">
                              <p className="text-sm font-bold text-slate-900 tabular-nums">{(priceEth * quantity).toFixed(4)} ETH</p>
                              <p className="text-xs text-slate-500 tabular-nums">
                                ≈ {new Intl.NumberFormat('en-US', {
                                  style: 'currency',
                                  currency: 'USD',
                                  maximumFractionDigits: 0
                                }).format(totalUSD)}
                              </p>
                            </div>
                          </div>
                        )
                      })}
                      
                      <div className="pt-3 border-t-2 border-slate-300 mt-4">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm font-semibold text-slate-600">Total</span>
                          <div className="text-right min-w-[90px]">
                            <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent tabular-nums">
                              {getTotalPrice().totalETH.toFixed(4)} ETH
                            </p>
                            <p className="text-sm text-slate-500 tabular-nums">
                              ≈ {new Intl.NumberFormat('en-US', {
                                style: 'currency',
                                currency: 'USD',
                                maximumFractionDigits: 0
                              }).format(getTotalPrice().totalUSD)}
                            </p>
                          </div>
                        </div>
                        <p className="text-xs text-slate-500 text-right mt-2 italic">+ Gas fees (added by wallet)</p>
                      </div>
                    </div>
                  )}
                </div>

                {getSelectedTickets().length > 0 && (
                  <div className="px-5 pb-5">
                    {/* Gas Fee Warning */}
                    <div className="mb-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
                      <div className="flex items-start gap-2">
                        <svg className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                        <div>
                          <p className="text-xs font-bold text-amber-900">Gas Fees Apply</p>
                          <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                            Network transaction fees (gas) will be added by your wallet and are not included above.
                          </p>
                        </div>
                      </div>
                    </div>
                    
                    {!isConnected ? (
                      <div>
                        <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                              </svg>
                            </div>
                            <div>
                              <p className="text-sm font-bold text-blue-900 mb-1">Connect Your Wallet</p>
                              <p className="text-xs text-blue-800 leading-relaxed">
                                You'll need a Web3 wallet (like MetaMask) to purchase tickets on the blockchain.
                              </p>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={connect}
                          className="w-full py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                          </svg>
                          Connect Wallet to Continue
                        </button>
                      </div>
                    ) : !isSepolia ? (
                      <div>
                        <div className="mb-4 p-4 bg-amber-50 rounded-lg border border-amber-200">
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                              <svg className="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                              </svg>
                            </div>
                            <div>
                              <p className="text-sm font-bold text-amber-900 mb-1">Wrong Network</p>
                              <p className="text-xs text-amber-800 leading-relaxed">
                                Please switch to {NETWORK_NAME} to purchase tickets.
                              </p>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={switchToTargetChain}
                          className="w-full py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                          </svg>
                          Switch to {NETWORK_NAME}
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={handlePurchaseClick}
                        className="w-full py-4 rounded-xl font-bold text-lg bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:from-emerald-600 hover:to-green-700 transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        Complete Purchase
                      </button>
                    )}
                    
                    {isConnected && (
                      <div className="mt-3 flex items-center justify-center gap-2 text-xs text-emerald-700">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                        <span className="font-semibold">Wallet Connected</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <div className="mt-4 space-y-3">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-start gap-2">
                    <svg className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    <p className="text-xs text-blue-900 leading-relaxed">
                      <strong>Secure Payment:</strong> All transactions are processed on the blockchain. Your tickets will be delivered instantly to your wallet.
                    </p>
                  </div>
                </div>
                
                <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200">
                  <div className="flex items-start gap-2">
                    <svg className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <p className="text-xs text-emerald-900 leading-relaxed">
                      <strong>Network:</strong> Purchases are made on {NETWORK_NAME}. Ensure you have ETH for gas fees.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* Purchase Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-start justify-center z-50 p-4 pt-20 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full my-8 animate-in zoom-in-95 duration-200">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-5 rounded-t-2xl">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Confirm Your Purchase
              </h2>
              <p className="text-blue-100 text-sm mt-1">Review your order before completing the transaction</p>
            </div>

            <div className="p-6">
              {/* Event Info */}
              <div className="mb-6 pb-6 border-b border-slate-200">
                <div className="flex items-start gap-4">
                  <img 
                    src={event.ticket_image_url || 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=200'}
                    alt={event.title}
                    className="w-20 h-20 object-cover rounded-lg shadow-md"
                  />
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-900 text-lg">{event.title}</h3>
                    <p className="text-sm text-slate-600 mt-1">
                      <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {formatDate(event.date)}
                    </p>
                    <p className="text-sm text-slate-600">
                      <svg className="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0L6.343 16.657a8 8 0 1111.314 0z" />
                      </svg>
                      {event.venue}
                    </p>
                  </div>
                </div>
              </div>

              {/* Tickets Summary */}
              <div className="mb-6">
                <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                  </svg>
                  Order Summary
                </h4>
                <div className="space-y-3">
                  {getSelectedTickets().map(ticket => {
                    const quantity = getTicketQuantity(ticket.id)
                    const priceEth = parseFloat(ticket.price_eth || 0)
                    const totalETH = priceEth * quantity
                    const totalUSD = totalETH * USD_ESTIMATE_RATE
                    
                    return (
                      <div key={ticket.id} className="flex items-start justify-between p-3 bg-slate-50 rounded-lg">
                        <div className="flex-1">
                          <p className="font-semibold text-slate-900">{quantity} × {ticket.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{ticket.price_eth} ETH each</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-slate-900 tabular-nums">{totalETH.toFixed(4)} ETH</p>
                          <p className="text-xs text-slate-500 tabular-nums">≈ ${totalUSD.toFixed(0)}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Total */}
              <div className="mb-6 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-slate-700">Total Amount</span>
                  <div className="text-right">
                    <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent tabular-nums">
                      {getTotalPrice().totalETH.toFixed(4)} ETH
                    </p>
                    <p className="text-sm text-slate-600 tabular-nums">
                      ≈ ${getTotalPrice().totalUSD.toFixed(0)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Important Notes */}
              <div className="mb-6 space-y-3">
                <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <div className="flex items-start gap-2">
                    <svg className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                    <div>
                      <p className="text-xs font-bold text-amber-900">Gas Fees</p>
                      <p className="text-xs text-amber-800 leading-relaxed mt-0.5">
                        Additional network fees will be added by your wallet
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                  <div className="flex items-start gap-2">
                    <svg className="w-4 h-4 text-emerald-600 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <div>
                      <p className="text-xs font-bold text-emerald-900">Network: {NETWORK_NAME}</p>
                      <p className="text-xs text-emerald-800 leading-relaxed mt-0.5">
                        Tickets will be delivered instantly to your wallet
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 py-3 rounded-xl font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmPurchase}
                  type="button"
                  className="flex-1 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 transition-all shadow-lg hover:shadow-xl active:scale-95 flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Confirm & Pay
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
