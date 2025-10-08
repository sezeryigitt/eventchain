import React from 'react';
import { countdownText } from '../../utils/date';
import { addToCalendar } from '../../utils/calendar';

// Enhanced Calendar view component with advanced features
const CalendarView = ({ items, groupByEvent, now, setViewMode }) => {
  const groups = groupByEvent(items);
  const upcomingEvents = groups.filter(g => g._dt && g._dt >= now);
  const [selectedMonth, setSelectedMonth] = React.useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = React.useState(new Date().getFullYear());
  
  // Generate calendar grid for selected month
  const generateCalendarDays = (year, month) => {
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const currentDate = new Date(startDate);
    
    while (currentDate <= lastDay || days.length < 42) {
      days.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    return days;
  };
  
  const calendarDays = generateCalendarDays(selectedYear, selectedMonth);
  
  // Group events by date for calendar display
  const eventsByDate = React.useMemo(() => {
    const dateMap = new Map();
    upcomingEvents.forEach(event => {
      if (event.date) {
        const dateKey = new Date(event.date).toDateString();
        if (!dateMap.has(dateKey)) {
          dateMap.set(dateKey, []);
        }
        dateMap.get(dateKey).push(event);
      }
    });
    return dateMap;
  }, [upcomingEvents]);
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const navigateMonth = (direction) => {
    if (direction === 'prev') {
      if (selectedMonth === 0) {
        setSelectedMonth(11);
        setSelectedYear(selectedYear - 1);
      } else {
        setSelectedMonth(selectedMonth - 1);
      }
    } else {
      if (selectedMonth === 11) {
        setSelectedMonth(0);
        setSelectedYear(selectedYear + 1);
      } else {
        setSelectedMonth(selectedMonth + 1);
      }
    }
  };
  
  return (
    <div className="space-y-6">
      {/* Calendar Navigation */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigateMonth('prev')}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h3 className="text-2xl font-bold text-gray-900">
              {monthNames[selectedMonth]} {selectedYear}
            </h3>
            <button
              onClick={() => navigateMonth('next')}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSelectedMonth(new Date().getMonth());
                setSelectedYear(new Date().getFullYear());
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Today
            </button>
          </div>
        </div>
        
        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1">
          {/* Day Headers */}
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="p-3 text-center text-sm font-semibold text-gray-600 bg-gray-50 rounded-lg">
              {day}
            </div>
          ))}
          
          {/* Calendar Days */}
          {calendarDays.map((date, idx) => {
            const dateKey = date.toDateString();
            const events = eventsByDate.get(dateKey) || [];
            const isCurrentMonth = date.getMonth() === selectedMonth;
            const isToday = date.toDateString() === new Date().toDateString();
            const hasEvents = events.length > 0;
            
            return (
              <div
                key={idx}
                className={`min-h-[100px] p-2 border border-gray-100 rounded-lg transition-all duration-200 ${
                  isCurrentMonth ? 'bg-white' : 'bg-gray-50'
                } ${isToday ? 'ring-2 ring-blue-500' : ''} ${
                  hasEvents ? 'bg-gradient-to-br from-blue-50 to-indigo-50' : ''
                }`}
              >
                <div className={`text-sm font-medium mb-1 ${
                  isCurrentMonth ? 'text-gray-900' : 'text-gray-400'
                } ${isToday ? 'text-blue-600 font-bold' : ''}`}>
                  {date.getDate()}
                </div>
                
                {/* Events for this day */}
                {events.slice(0, 2).map((event, eventIdx) => (
                  <div
                    key={eventIdx}
                    className="text-xs p-1 mb-1 bg-blue-100 text-blue-700 rounded truncate cursor-pointer hover:bg-blue-200 transition-colors"
                    title={`${event.title} - ${event.venue}`}
                  >
                    {event.title}
                  </div>
                ))}
                
                {events.length > 2 && (
                  <div className="text-xs text-blue-600 font-medium">
                    +{events.length - 2} more
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Upcoming Events List */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h4 className="text-xl font-semibold text-gray-900 mb-4">Upcoming Events</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {upcomingEvents.map((event, idx) => (
            <div key={event.event_id || idx} className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200 p-4 hover:shadow-lg transition-all duration-300 hover:scale-105 group">
              <div className="text-center mb-3">
                <div className="text-3xl font-bold text-blue-600 mb-1 group-hover:text-blue-700 transition-colors">
                  {event.date ? new Date(event.date).getDate() : '-'}
                </div>
                <div className="text-sm text-gray-600 capitalize">
                  {event.date ? new Date(event.date).toLocaleDateString('tr-TR', { weekday: 'short' }) : '-'}
                </div>
              </div>
              <div className="text-center mb-3">
                <h4 className="font-semibold text-gray-900 text-sm mb-2 truncate">{event.title || 'Event'}</h4>
                <p className="text-xs text-gray-600 mb-2 truncate">{event.venue || '-'}</p>
                <div className="text-xs text-blue-600 font-medium">
                  {event.tickets?.length || 0} ticket types
                </div>
              </div>
              <div className="text-center mb-3">
                <span className="text-xs px-3 py-1.5 bg-blue-100 text-blue-700 rounded-full font-medium">
                  {countdownText(event.date)}
                </span>
              </div>
              <div className="space-y-2">
                <button 
                  onClick={() => addToCalendar({ title: event.title, description: '', date: event.date, venue: event.venue }, 'google')}
                  className="w-full text-xs px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Add to Calendar
                </button>
                <button 
                  onClick={() => setViewMode('cards')}
                  className="w-full text-xs px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CalendarView;
