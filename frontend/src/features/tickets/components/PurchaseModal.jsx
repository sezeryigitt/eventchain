import { useEffect, useRef } from 'react'

const USD_ESTIMATE_RATE = 3200

export default function PurchaseModal({ open, onClose, event, ticket, onConfirm, isPurchasing }) {
  const confirmRef = useRef(null)

  useEffect(() => {
    if (open && confirmRef.current) {
      confirmRef.current.focus()
    }
  }, [open])

  if (!open || !ticket || !event) return null

  const priceEth = ticket.price_eth || ticket.price || 0
  const priceUsd = parseFloat(priceEth)
    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(parseFloat(priceEth) * USD_ESTIMATE_RATE)
    : null
  const available = (ticket.quantity_total || 0) - (ticket.quantity_sold || 0)

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') onClose()
  }

  return (
    <div className="fixed inset-0 z-[9999]" onKeyDown={handleKeyDown}>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="purchase-modal-title"
          className="w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-gray-200 overflow-hidden animate-fade-in"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6 border-b border-gray-200">
            <h3 id="purchase-modal-title" className="text-xl font-bold text-gray-900">Confirm Purchase</h3>
            <p className="mt-1 text-sm text-gray-600">{event.title}</p>
          </div>

          <div className="p-6 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                {event.ticket_image_url ? (
                  <img src={event.ticket_image_url} alt="" className="w-full h-full object-cover" />
                ) : null}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900">{ticket.name || `Ticket #${ticket.id || ticket._id}`}</p>
                <p className="text-sm text-gray-600 mt-1">{new Date(event.date).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                {event.venue ? (
                  <p className="text-sm text-gray-600 truncate">{event.venue}</p>
                ) : null}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-gray-200 p-4 bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-xs text-gray-500">Price</div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-lg font-bold text-blue-600">{priceEth} ETH</span>
                  {priceUsd ? (<span className="text-sm font-semibold text-gray-600">{priceUsd}</span>) : null}
                </div>
              </div>
              <div className="rounded-xl border border-gray-200 p-4 bg-gradient-to-br from-gray-50 to-gray-100">
                <div className="text-xs text-gray-500">Availability</div>
                <div className={`mt-1 text-sm font-semibold ${available > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>{available > 0 ? `${available} left` : 'Sold out'}</div>
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
              <p className="text-xs font-semibold">Note</p>
              <p className="text-sm">Quantity is currently limited to 1 per transaction.</p>
            </div>
          </div>

          <div className="p-6 border-t border-gray-200 flex items-center justify-end gap-3 bg-gray-50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 font-semibold hover:bg-white min-w-[100px]"
            >
              Cancel
            </button>
            <button
              type="button"
              ref={confirmRef}
              onClick={onConfirm}
              disabled={isPurchasing || available <= 0}
              className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed min-w-[140px] flex items-center justify-center gap-2"
            >
              {isPurchasing ? (
                <>
                  <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Processing...</span>
                </>
              ) : 'Confirm Purchase'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
