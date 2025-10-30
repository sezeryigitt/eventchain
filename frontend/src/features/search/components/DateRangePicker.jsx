import { useState, useEffect } from "react";

export default function DateRangePicker({
  isOpen,
  onClose,
  onApply,
  initialStart,
  initialEnd,
}) {
  const [startDate, setStartDate] = useState(initialStart || "");
  const [endDate, setEndDate] = useState(initialEnd || "");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectingStart, setSelectingStart] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setStartDate(initialStart || "");
      setEndDate(initialEnd || "");
      setCurrentMonth(new Date());
      setSelectingStart(true);
    }
  }, [isOpen, initialStart, initialEnd]);

  if (!isOpen) return null;

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const getMonthData = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startDayOfWeek = firstDay.getDay();

    return { year, month, daysInMonth, startDayOfWeek };
  };

  const getNextMonth = (date) => {
    const nextMonth = new Date(date);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    return nextMonth;
  };

  const getPrevMonth = () => {
    const prevMonth = new Date(currentMonth);
    prevMonth.setMonth(prevMonth.getMonth() - 1);
    setCurrentMonth(prevMonth);
  };

  const getNextMonthNav = () => {
    const nextMonth = new Date(currentMonth);
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    setCurrentMonth(nextMonth);
  };

  const handleDateClick = (year, month, day) => {
    const clickedDate = new Date(year, month, day);
    const dateString = clickedDate.toISOString().split("T")[0];

    if (selectingStart || !startDate || (endDate && dateString < startDate)) {
      setStartDate(dateString);
      setEndDate("");
      setSelectingStart(false);
    } else {
      if (dateString >= startDate) {
        setEndDate(dateString);
        setSelectingStart(true);
      } else {
        setStartDate(dateString);
        setEndDate("");
      }
    }
  };

  const isDateInRange = (year, month, day) => {
    if (!startDate || !endDate) return false;
    const date = new Date(year, month, day);
    const start = new Date(startDate);
    const end = new Date(endDate);
    return date >= start && date <= end;
  };

  const isStartDate = (year, month, day) => {
    if (!startDate) return false;
    const date = new Date(year, month, day);
    const start = new Date(startDate);
    return date.toDateString() === start.toDateString();
  };

  const isEndDate = (year, month, day) => {
    if (!endDate) return false;
    const date = new Date(year, month, day);
    const end = new Date(endDate);
    return date.toDateString() === end.toDateString();
  };

  const formatDateInput = (dateStr) => {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    return `${String(date.getMonth() + 1).padStart(2, "0")}/${String(
      date.getDate()
    ).padStart(2, "0")}/${date.getFullYear()}`;
  };

  const handleReset = () => {
    setStartDate("");
    setEndDate("");
    setSelectingStart(true);
  };

  const handleApply = () => {
    if (startDate && endDate) {
      onApply(startDate, endDate);
      onClose();
    }
  };

  const renderCalendar = (monthDate) => {
    const { year, month, daysInMonth, startDayOfWeek } =
      getMonthData(monthDate);
    const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    return (
      <div className="flex-1 min-w-0">
        <div className="text-center mb-2">
          <h3 className="text-sm font-bold text-gray-900">
            {months[month]} {year}
          </h3>
        </div>

        <div className="grid grid-cols-7 gap-0.5 mb-1">
          {weekDays.map((day) => (
            <div
              key={day}
              className="text-center text-[10px] font-semibold text-gray-600 py-1"
            >
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-0.5">
          {Array.from({ length: startDayOfWeek }).map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square"></div>
          ))}

          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const isInRange = isDateInRange(year, month, day);
            const isStart = isStartDate(year, month, day);
            const isEnd = isEndDate(year, month, day);
            const isToday =
              new Date().toDateString() ===
              new Date(year, month, day).toDateString();

            return (
              <button
                key={day}
                onClick={() => handleDateClick(year, month, day)}
                className={`
                  aspect-square flex items-center justify-center text-xs font-medium rounded transition-all
                  ${
                    isStart || isEnd
                      ? "bg-blue-600 text-white font-bold hover:bg-blue-700"
                      : isInRange
                      ? "bg-blue-100 text-blue-900 hover:bg-blue-200"
                      : "text-gray-700 hover:bg-gray-100"
                  }
                  ${
                    isToday && !isStart && !isEnd
                      ? "border border-blue-500"
                      : ""
                  }
                `}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div
      className="bg-white rounded-lg shadow-xl border border-gray-200 p-3 w-full"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header with Date Inputs */}
      <div className="mb-3">
        <div className="grid grid-cols-2 gap-2 mb-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Start Date
            </label>
            <input
              type="text"
              value={formatDateInput(startDate)}
              readOnly
              placeholder="MM/DD/YYYY"
              className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded bg-gray-50 text-gray-700"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              End Date
            </label>
            <input
              type="text"
              value={formatDateInput(endDate)}
              readOnly
              placeholder="MM/DD/YYYY"
              className="w-full px-3 py-1.5 text-sm border border-gray-200 rounded bg-gray-50 text-gray-700"
            />
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mb-2">
        <button
          onClick={getPrevMonth}
          className="p-1.5 hover:bg-gray-100 rounded transition-colors"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>
        <button
          onClick={getNextMonthNav}
          className="p-1.5 hover:bg-gray-100 rounded transition-colors"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
        </button>
      </div>

      {/* Calendars */}
      <div className="mb-3">
        {renderCalendar(currentMonth)}
      </div>

      {/* Footer Buttons */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-200">
        <button
          onClick={handleReset}
          className="px-3 py-1.5 text-sm text-blue-600 font-semibold hover:bg-blue-50 rounded transition-colors"
        >
          Reset
        </button>
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-sm border border-gray-300 text-gray-700 font-semibold rounded hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            disabled={!startDate || !endDate}
            className="px-4 py-1.5 text-sm bg-blue-600 text-white font-semibold rounded hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}
