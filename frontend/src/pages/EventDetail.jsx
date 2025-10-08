import React from 'react'
import { useParams, Link } from 'react-router-dom'
import client from '../api/client'
import { WalletContext } from '../context/WalletContext'
import { toast } from 'react-hot-toast'
import { ethers } from 'ethers'

export default function EventDetail() {
  const { id } = useParams()
  const { isConnected, isSepolia, address } = React.useContext(WalletContext)
  const [event, setEvent] = React.useState(null)
  const [tickets, setTickets] = React.useState([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    loadEventData()
  }, [id])

  const loadEventData = async () => {
    try {
      const [eventRes, ticketsRes] = await Promise.all([
        client.get(`/api/events/${id}`),
        client.get(`/api/events/${id}/tickets`)
      ])
      
      setEvent(eventRes.data)
      setTickets(ticketsRes.data || [])
    } catch (e) {
      toast.error('Etkinlik bulunamadı')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    })
  }

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const buyTicket = async (ticket) => {
    if (!isConnected || !isSepolia) {
      toast.error('Lütfen cüzdanınızı bağlayın')
      return
    }

    try {
      if (!window.ethereum) throw new Error('Cüzdan bulunamadı')
      const provider = new ethers.BrowserProvider(window.ethereum)
      const signer = await provider.getSigner()
      
      const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS
      if (!contractAddress) throw new Error('Kontrat yapılandırılmamış')

      const abi = ['function buy(uint256 id) payable']
      const contract = new ethers.Contract(contractAddress, abi, signer)
      const priceWei = ethers.parseEther(String(ticket.price_eth || 0))
      
      const tx = await contract.buy(ticket.id, { value: priceWei })
      await tx.wait()
      
      await client.post('/api/purchases', {
        ticket_id: ticket.id,
        buyer_address: address,
        transaction_hash: tx.hash,
        quantity: 1,
      })

      toast.success('Bilet satın alındı!')
      loadEventData() // Refresh data
    } catch (e) {
      console.error(e)
      toast.error('Satın alma başarısız')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="animate-pulse max-w-6xl mx-auto px-4 py-8">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="h-96 bg-gray-200 rounded-lg mb-6" />
              <div className="space-y-4">
                <div className="h-6 bg-gray-200 rounded" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
            <div className="h-64 bg-gray-200 rounded-lg" />
          </div>
        </div>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Etkinlik Bulunamadı</h2>
          <Link to="/events" className="text-blue-600 hover:text-blue-800">
            Etkinliklere Geri Dön
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-3">
          <nav className="flex items-center gap-2 text-sm text-gray-600">
            <Link to="/" className="hover:text-gray-900">Etkinlikler</Link>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className="text-gray-900">{event.title}</span>
          </nav>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Content */}
          <div className="lg:col-span-2">
            
            {/* Event Header */}
            <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{event.title}</h1>
              
              {/* Event Image */}
              <div className="relative mb-6">
                <img 
                  src={event.ticket_image_url || 'https://placehold.co/800x400/1F2937/FFFFFF?text=Event+Image'} 
                  alt={event.title}
                  className="w-full h-64 object-cover rounded-lg"
                />
              </div>

              {/* Event Info */}
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-900">Biletler</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <div>
                      <div className="font-medium">{formatDate(event.date)}</div>
                      <div className="text-sm text-gray-500">{formatTime(event.date)}</div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <div>
                      <div className="font-medium">{event.venue}</div>
                      <div className="text-sm text-gray-500">{event.city}</div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.99 1.99 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                    {event.category || 'Etkinlik'}
                  </span>
                </div>
              </div>

              {/* Description */}
              {event.description && (
                <div className="mt-6 pt-6 border-t">
                  <h3 className="text-lg font-bold text-gray-900 mb-3">Bilgiler</h3>
                  <p className="text-gray-700 leading-relaxed">{event.description}</p>
                </div>
              )}

              {/* Event Rules */}
              <div className="mt-6 pt-6 border-t">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h4 className="font-semibold text-yellow-800 mb-2">⚠️ Etkinlik Kuralları</h4>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• Biletler kişisel kullanım içindir</li>
                    <li>• İkinci el satış yasaktır</li>
                    <li>• Maksimum 5 bilet alınabilir</li>
                    <li>• QR kod ile giriş yapılacaktır</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Etkinlik Kuralları Dropdown */}
            <div className="bg-white rounded-lg shadow-sm border">
              <button className="w-full p-4 text-left flex items-center justify-between hover:bg-gray-50">
                <span className="font-medium">⚠️ Etkinlik Kuralları</span>
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Venue Info */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Mekan</h3>
              
              <div className="mb-4">
                <h4 className="font-bold text-gray-900">{event.venue}</h4>
                <div className="flex items-center gap-2 text-gray-600 mt-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>Haritada Gör</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 mt-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  <span>Mekanı İncele</span>
                </div>
              </div>

              <h4 className="font-bold text-gray-900 mb-3">MEKANDAKI DİĞER ETKİNLİKLER</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Yüzüklerin Efendisi Krallık Dönüşü</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Yalın "Bir Büyülü Gece"</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">Monolink Tour 2025</span>
                </div>
              </div>
            </div>

            {/* Tickets */}
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">Biletler</h3>
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-sm text-gray-600">Güvenli Alışveriş</span>
                </div>
              </div>

              {tickets.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-gray-500">Henüz bilet bulunmuyor</div>
                </div>
              ) : (
                <div className="space-y-4">
                  {tickets.map(ticket => {
                    const remaining = (ticket.quantity_total || 0) - (ticket.quantity_sold || 0)
                    
                    return (
                      <div key={ticket.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="font-bold text-gray-900">{ticket.name}</h4>
                            {ticket.description && (
                              <p className="text-sm text-gray-600 mt-1">{ticket.description}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-gray-900">
                              {ticket.price_eth} ETH
                            </div>
                            <div className="text-sm text-gray-500">
                              ≈ {(parseFloat(ticket.price_eth || 0) * 1950).toFixed(0)} ₺
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-gray-600">
                            {remaining > 0 ? `${remaining} adet kaldı` : 'Tükendi'}
                          </div>
                          
                          <button
                            onClick={() => buyTicket(ticket)}
                            disabled={remaining <= 0 || !isConnected}
                            className={`px-4 py-2 rounded font-medium text-sm transition-colors ${
                              remaining > 0 && isConnected
                                ? 'bg-green-500 text-white hover:bg-green-600'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                          >
                            {!isConnected ? 'Cüzdan Bağlayın' : remaining > 0 ? 'SATIN AL' : 'Tükendi'}
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}