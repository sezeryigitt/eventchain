import React from "react";
import { countdownText, formatEventDate } from "../../utils/date";
import { addToCalendar } from "../../utils/calendar";
import ClockIcon from "../../components/icons/ClockIcon";
import MapPinIcon from "../../components/icons/MapPinIcon";
import CalendarIcon from "../../components/icons/CalendarIcon";
import OutlookIcon from "../../components/icons/OutlookIcon";
import AppleIcon from "../../components/icons/AppleIcon";
import TicketTypeRow from "./TicketTypeRow";

const TicketSection = ({ title, items, status, groupByEvent, apiBase }) => {
  const groups = groupByEvent(items);
  const styles = React.useMemo(() => {
    switch (status) {
      case "past":
        return {
          border: "border-slate-200",
          chip: "bg-slate-100 text-slate-700 border-slate-200",
          dot: "bg-slate-400",
        };
      case "refunded":
        return {
          border: "border-rose-200",
          chip: "bg-rose-50 text-rose-700 border-rose-200",
          dot: "bg-rose-400",
        };
      case "upcoming":
      default:
        return {
          border: "border-blue-200",
          chip: "bg-blue-50 text-blue-700 border-blue-200",
          dot: "bg-blue-400",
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
          {groups.map((ev) => {
            // Build per-event ordinal map: purchase.id -> 1..N across all ticket types of this event
            const allPurchases = ev.tickets.flatMap((t) => t.purchases || []);
            const ordinals = new Map();
            [...allPurchases]
              .sort((a, b) => (a.id || 0) - (b.id || 0))
              .forEach((p, i) => ordinals.set(p.id, i + 1));
            return (
              <div
                key={ev.event_id || ev.title}
                className={`rounded-2xl border shadow-sm overflow-hidden bg-white ${styles.border} hover:shadow-md transition-shadow`}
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
                          {/* Enhanced Calendar Button */}
                          <div className="relative group">
                            <button className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105">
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
                  <div className="mt-4 space-y-3">
                    {ev.tickets.map((t) => (
                      <TicketTypeRow
                        key={t.ticket_id}
                        type={t}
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
