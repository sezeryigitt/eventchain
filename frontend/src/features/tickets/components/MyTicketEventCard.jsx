import React, { useMemo } from 'react';
import QrIcon from '../../../shared/components/icons/QrIcon';
import { useEthPrice } from '../hooks/useEthPrice';

/**
 * MyTicketEventCard Component
 * Displays user's purchased tickets for an event in the calendar view
 */
export default function MyTicketEventCard({ event, tickets, apiBase }) {
  const { ethToUsd } = useEthPrice();
  
  // Format time
  const formattedTime = useMemo(() => {
    const date = new Date(event.date);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  }, [event.date]);

  // Get total ticket count for this event
  const totalTickets = tickets.length;

  // Group tickets by type
  const ticketsByType = useMemo(() => {
    const grouped = {};
    tickets.forEach(ticket => {
      const typeName = ticket.ticket_name || 'Standard';
      if (!grouped[typeName]) {
        grouped[typeName] = {
          name: typeName,
          price: ticket.ticket_price,
          tickets: []
        };
      }
      grouped[typeName].tickets.push(ticket);
    });
    return Object.values(grouped);
  }, [tickets]);

  return (
    <article className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200">
      {/* Event Image */}
      {event.ticket_image_url && (
        <div className="relative h-32 overflow-hidden bg-gray-100" style={{ aspectRatio: '16/9' }}>
          <img
            src={`${event.ticket_image_url}${event.ticket_image_url.includes('?') ? '&' : '?'}t=${Date.now()}`}
            alt={event.title}
            width="400"
            height="225"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600"><svg class="w-12 h-12 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"></path></svg></div>';
            }}
          />
          {/* Ticket Count Badge */}
          <div className="absolute top-2 right-2 bg-blue-600 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M2 6a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 100 4v2a2 2 0 01-2 2H4a2 2 0 01-2-2v-2a2 2 0 100-4V6z" />
            </svg>
            {totalTickets}
          </div>
        </div>
      )}

      <div className="p-4">
        {/* Event Title */}
        <h3 className="text-base font-bold text-gray-900 mb-2">
          {event.title}
        </h3>

        {/* Event Details */}
        <div className="space-y-1.5 text-sm text-gray-700 mb-3">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 flex-shrink-0 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-semibold">{formattedTime}</span>
          </div>

          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 flex-shrink-0 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0L6.343 16.657a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="truncate font-medium">{event.venue}</span>
          </div>
        </div>

        {/* Ticket Types */}
        <div className="space-y-2 border-t border-gray-200 pt-3">
          <div className="text-xs font-bold text-gray-900 mb-2">Your Tickets:</div>
          {ticketsByType.map((type, idx) => (
            <div key={idx} className="flex items-center justify-between bg-gray-50 rounded-lg p-2.5 border border-gray-300">
              <div className="flex-1">
                <div className="text-sm font-bold text-gray-900">{type.name}</div>
                <div className="text-xs text-gray-700 font-medium">
                  {type.tickets.length} {type.tickets.length === 1 ? 'ticket' : 'tickets'}
                </div>
                <div className="text-xs mt-0.5">
                  <span className="font-bold text-gray-900">{type.price}</span> <span className="text-xs text-gray-700 font-medium">ETH</span>
                  <span className="text-blue-700 font-bold ml-1">{ethToUsd(type.price)}</span>
                </div>
              </div>
              <button
                onClick={() => {
                  const qrUrl = `${apiBase}/api/purchases/${type.tickets[0].id}/qr`;
                  window.open(qrUrl, '_blank', 'noopener,noreferrer');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] rounded-lg font-semibold text-xs shadow-sm hover:shadow-md transition-all duration-200 bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-900 hover:from-amber-500 hover:to-yellow-600 touch-target"
                aria-label={`View QR code for ${type.name} ticket`}
              >
                <QrIcon className="w-3.5 h-3.5" />
                <span>QR</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}
