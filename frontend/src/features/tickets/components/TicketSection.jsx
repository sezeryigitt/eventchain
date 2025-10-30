import React from "react";
import { countdownText, formatEventDate } from "../../calendar/utils/date";
import { addToCalendar } from '../../calendar/utils/calendar';
import ClockIcon from '../../../shared/components/icons/ClockIcon';
import MapPinIcon from '../../../shared/components/icons/MapPinIcon';
import CalendarIcon from '../../../shared/components/icons/CalendarIcon';
import OutlookIcon from "../../../shared/components/icons/OutlookIcon";
import AppleIcon from "../../../shared/components/icons/AppleIcon";
import TicketTypeRow from "./TicketTypeRow";

const TicketSection = ({ title, items, status, groupByEvent, apiBase }) => {
  const groups = groupByEvent(items);
  const styles = React.useMemo(() => {
    switch (status) {
      case "past":
        return {
          border: "border-slate-200",
          chip: "bg-slate-100 text-slate-600 border-slate-200",
          dot: "bg-slate-400",
          cardBg: "bg-white/60",
          opacity: "opacity-60",
        };
      case "refunded":
        return {
          border: "border-rose-200",
          chip: "bg-rose-50 text-rose-700 border-rose-200",
          dot: "bg-rose-400",
          cardBg: "bg-rose-50/20",
          opacity: "opacity-50",
        };
      case "upcoming":
      default:
        return {
          border: "border-slate-200",
          chip: "bg-emerald-50 text-emerald-700 border-emerald-200",
          dot: "bg-emerald-500",
          cardBg: "bg-white",
          opacity: "opacity-100",
        };
    }
  }, [status]);

  return (
    <div className="mb-8">
      <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
        <span
          className={`inline-block h-2.5 w-2.5 rounded-full ${styles.dot}`}
        ></span>
        {title}
      </h3>
      {groups.length === 0 ? (
        <div className="rounded-md border bg-white p-4 text-gray-500">
          No tickets.
        </div>
      ) : (
        <div className="space-y-5">
          {groups.map((ev, index) => {
            // Build per-event ordinal map: purchase.id -> 1..N across all ticket types of this event
            const allPurchases = ev.tickets.flatMap((t) => t.purchases || []);
            const ordinals = new Map();
            [...allPurchases]
              .sort((a, b) => (a.id || 0) - (b.id || 0))
              .forEach((p, i) => ordinals.set(p.id, i + 1));
            
            // Highlight the first upcoming event
            const isFirstUpcoming = status === "upcoming" && index === 0;
            const highlightClass = isFirstUpcoming ? "ring-2 ring-emerald-500/50 shadow-md" : "";
            
            return (
              <div
                key={ev.event_id || ev.title}
                className={`rounded-2xl border ${styles.cardBg} ${styles.border} ${styles.opacity} ${highlightClass} hover:shadow-md transition-all duration-200`}
              >
                {/* Content only; page-level background is applied outside */}
                <div className="p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
                        {ev.title || "Event"}
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm sm:text-[15px] text-gray-700">
                          <ClockIcon className="text-blue-500" />
                          <span className="font-medium">
                            {formatEventDate(ev.date)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPinIcon className="text-green-500" />
                          <span>{ev.venue || "-"}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-3">
                      {status === "upcoming" ? (
                        <>
                          <span
                            className={`text-xs px-3 py-1.5 rounded-full border font-medium ${styles.chip}`}
                          >
                            {countdownText(ev.date)}
                          </span>
                          {isFirstUpcoming && (
                            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                              Next Event
                            </span>
                          )}
                          {/* Enhanced Calendar Button */}
                          <div className="relative group">
                            <button className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg bg-white text-slate-700 border-2 border-slate-300 hover:border-slate-400 hover:bg-slate-50 transition-all duration-200">
                              <CalendarIcon />
                              <span>Add to Calendar</span>
                            </button>
                            {/* Calendar Options Dropdown */}
                            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                              <div className="py-1">
                                <button
                                  onClick={() =>
                                    addToCalendar(
                                      {
                                        title: ev.title,
                                        description: "",
                                        date: ev.date,
                                        venue: ev.venue,
                                      },
                                      "google"
                                    )
                                  }
                                  className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                                >
                                  <CalendarIcon className="text-blue-500" />
                                  Google Calendar
                                </button>
                                <button
                                  onClick={() =>
                                    addToCalendar(
                                      {
                                        title: ev.title,
                                        description: "",
                                        date: ev.date,
                                        venue: ev.venue,
                                      },
                                      "outlook"
                                    )
                                  }
                                  className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                                >
                                  <OutlookIcon className="text-blue-500" />
                                  Outlook
                                </button>
                                <button
                                  onClick={() =>
                                    addToCalendar(
                                      {
                                        title: ev.title,
                                        description: "",
                                        date: ev.date,
                                        venue: ev.venue,
                                      },
                                      "apple"
                                    )
                                  }
                                  className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                                >
                                  <AppleIcon className="text-blue-500" />
                                  Apple Calendar
                                </button>
                              </div>
                            </div>
                          </div>
                        </>
                      ) : (
                        <span
                          className={`text-xs px-3 py-1.5 rounded-full border font-medium ${styles.chip}`}
                        >
                          {status === "past" ? "Past event" : "Canceled / refunded"}
                        </span>
                      )}
                    </div>
                  </div>
                  {/* Ticket type list */}
                  <div className="mt-4 space-y-3 relative">
                    {ev.tickets.map((t) => (
                      <TicketTypeRow
                        key={t.ticket_id}
                        type={t}
                        event={ev}
                        apiBase={apiBase}
                        ordinals={ordinals}
                      />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TicketSection;
