import React, { useState, useMemo } from 'react';
import CalendarHeader from './CalendarHeader';
import CalendarGrid from './CalendarGrid';
import MyTicketEventCard from '../../tickets/components/MyTicketEventCard';
import { groupEventsByDate } from '../utils/calendar';

/**
 * MyTicketsCalendar Component
 * Displays user's purchased tickets in calendar view
 */
export default function MyTicketsCalendar({ tickets, apiBase }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  // Convert tickets to event format for calendar
  const events = useMemo(() => {
    const eventMap = new Map();
    
    tickets.forEach(ticket => {
      const eventId = ticket.event_id;
      
      if (!eventMap.has(eventId)) {
        eventMap.set(eventId, {
          id: eventId,
          title: ticket.event_title,
          date: ticket.event_date,
          venue: ticket.event_venue,
          ticket_image_url: ticket.event_image_url,
          city: ticket.event_city,
          // Add custom flag to identify as user's ticket
          isMyTicket: true,
          ticketCount: 1
        });
      } else {
        // Increment ticket count for same event
        const existing = eventMap.get(eventId);
        existing.ticketCount += 1;
      }
    });
    
    return Array.from(eventMap.values());
  }, [tickets]);

  // Group events by date
  const eventsByDate = useMemo(() => groupEventsByDate(events), [events]);

  const handlePreviousMonth = () => {
    const prev = new Date(currentDate);
    prev.setMonth(prev.getMonth() - 1);
    setCurrentDate(prev);
    setSelectedDate(null);
  };

  const handleNextMonth = () => {
    const next = new Date(currentDate);
    next.setMonth(next.getMonth() + 1);
    setCurrentDate(next);
    setSelectedDate(null);
  };

  const handleToday = () => {
    const today = new Date();
    setCurrentDate(today);
    setSelectedDate(today);
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
  };

  const handleClosePanel = () => {
    setSelectedDate(null);
  };

  // Get events for selected date
  const selectedDateEvents = useMemo(() => {
    if (!selectedDate) return [];
    const dateKey = selectedDate.toISOString().split('T')[0];
    return eventsByDate[dateKey] || [];
  }, [selectedDate, eventsByDate]);

  // Get tickets for selected date
  const selectedDateTickets = useMemo(() => {
    if (!selectedDate) return {};
    const ticketsMap = {};
    tickets.forEach(ticket => {
      const ticketDate = new Date(ticket.event_date).toISOString().split('T')[0];
      const selectedDateKey = selectedDate.toISOString().split('T')[0];
      if (ticketDate === selectedDateKey) {
        if (!ticketsMap[ticket.event_id]) {
          ticketsMap[ticket.event_id] = [];
        }
        ticketsMap[ticket.event_id].push(ticket);
      }
    });
    return ticketsMap;
  }, [selectedDate, tickets]);

  const formattedSelectedDate = useMemo(
    () => selectedDate ? selectedDate.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    }) : '',
    [selectedDate],
  );

  return (
    <div className="space-y-4">
      {/* Stats Bar */}
      <div className="flex items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-200">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">My Events Calendar</h3>
          <p className="text-sm text-gray-600">View your purchased tickets by date</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{events.length}</div>
            <div className="text-xs text-gray-600">Events</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{tickets.length}</div>
            <div className="text-xs text-gray-600">Tickets</div>
          </div>
        </div>
      </div>

      {/* Calendar Container */}
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
        {/* Calendar Section */}
        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden p-4 md:p-6">
            <CalendarHeader
              currentDate={currentDate}
              onPreviousMonth={handlePreviousMonth}
              onNextMonth={handleNextMonth}
              onToday={handleToday}
            />
            
            <CalendarGrid
              currentDate={currentDate}
              events={events}
              eventsByDate={eventsByDate}
              selectedDate={selectedDate}
              onDateSelect={handleDateSelect}
            />
          </div>

          {/* Empty State */}
          {events.length === 0 && (
            <div className="mt-4 bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No Tickets Yet
              </h3>
              <p className="text-gray-600 mb-6">
                Purchase tickets to see them on your calendar
              </p>
            </div>
          )}
        </div>

        {/* Event Details Panel */}
        {selectedDate && selectedDateEvents.length > 0 && (
          <>
            {/* Overlay for mobile */}
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
              onClick={handleClosePanel}
              aria-hidden="true"
            />

            {/* Panel */}
            <aside
              className="fixed inset-y-0 right-0 z-50 w-full max-w-md transform bg-white shadow-2xl lg:relative lg:max-w-sm lg:rounded-2xl lg:border lg:border-gray-200 flex flex-col"
              role="dialog"
              aria-modal="true"
            >
              {/* Header */}
              <div className="flex-shrink-0 px-5 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h2 className="text-lg font-bold text-gray-900 mb-1 truncate">
                      {selectedDateEvents.length} {selectedDateEvents.length === 1 ? 'Event' : 'Events'}
                    </h2>
                    <p className="text-sm text-gray-600 font-medium truncate">
                      {formattedSelectedDate}
                    </p>
                  </div>

                  <button
                    onClick={handleClosePanel}
                    className="flex-shrink-0 p-2 rounded-full hover:bg-white/50 transition-colors flex items-center justify-center"
                    aria-label="Close panel"
                  >
                    <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto px-5 py-4">
                <div className="space-y-4">
                  {selectedDateEvents.map((event) => {
                    const eventTickets = selectedDateTickets[event.id] || [];
                    return (
                      <MyTicketEventCard
                        key={event.id}
                        event={event}
                        tickets={eventTickets}
                        apiBase={apiBase}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Footer */}
              <div className="flex-shrink-0 px-5 py-3 border-t border-gray-200 bg-gray-50">
                <p className="text-sm text-gray-600 text-center">
                  {Object.values(selectedDateTickets).flat().length} {Object.values(selectedDateTickets).flat().length === 1 ? 'ticket' : 'tickets'} in focus
                </p>
              </div>
            </aside>
          </>
        )}
      </div>
    </div>
  );
}
