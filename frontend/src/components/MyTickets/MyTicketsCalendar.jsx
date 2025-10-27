import React, { useState, useMemo } from 'react';
import CalendarHeader from '../calendar/CalendarHeader';
import CalendarGrid from '../calendar/CalendarGrid';
import EventDetailsPanel from '../calendar/EventDetailsPanel';
import { groupEventsByDate } from '../../utils/calendar';

/**
 * MyTicketsCalendar Component
 * Displays user's purchased tickets in calendar view
 */
export default function MyTicketsCalendar({ tickets }) {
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
          <EventDetailsPanel
            selectedDate={selectedDate}
            events={selectedDateEvents}
            onClose={handleClosePanel}
          />
        )}
      </div>
    </div>
  );
}
