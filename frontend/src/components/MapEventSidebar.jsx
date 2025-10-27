import { useMemo } from "react";
import { Link } from "react-router-dom";
import { getCategoryIcon } from "../utils/categoryIcons";

const USD_ESTIMATE_RATE = 3200;

export default function MapEventSidebar({
  isOpen,
  onClose,
  event,
  selectedEventDateLabel,
  tickets,
  ticketsLoading,
  onBuyTicket,
}) {
  console.log("MapEventSidebar rendered:", {
    isOpen,
    event: event?.title || "null",
    eventId: event?._id,
  });
  const cheapestTicketInfo = useMemo(() => {
    if (!tickets?.length) return null;
    return tickets.reduce((min, ticket) => {
      const currentPrice = parseFloat(ticket.price_eth || ticket.price || 0);
      const minPrice = parseFloat(min.price_eth || min.price || 0);
      return currentPrice < minPrice ? ticket : min;
    });
  }, [tickets]);

  const estimatedUsd = useMemo(() => {
    if (!cheapestTicketInfo) return null;
    const price = parseFloat(
      cheapestTicketInfo.price_eth || cheapestTicketInfo.price || 0
    );
    if (!price) return null;
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(price * USD_ESTIMATE_RATE);
  }, [cheapestTicketInfo]);

  const handleBuy = (ticket) => {
    if (ticket && onBuyTicket) {
      onBuyTicket(ticket);
    }
  };

  if (!event) {
    return (
      <aside
        aria-hidden
        className="hidden lg:flex lg:w-[380px] xl:w-[420px] flex-col rounded-3xl border border-dashed border-slate-200 bg-white/60 p-8 text-center text-slate-500 items-center justify-center"
      >
        <svg
          className="mx-auto h-14 w-14 text-slate-300"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0L6.343 16.657a8 8 0 1111.314 0z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
        <h2 className="mt-4 text-lg font-semibold text-slate-700">
          Select an event
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Click any pin on the map to open event details and ticket options.
        </p>
      </aside>
    );
  }

  const categoryInfo = event.category ? getCategoryIcon(event.category) : null;

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300 ease-out ${
          isOpen ? "opacity-100 lg:hidden" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-md transform bg-white shadow-2xl transition-transform duration-300 ease-in-out sm:max-w-lg lg:relative lg:z-auto lg:flex lg:flex-col lg:w-[380px] lg:max-w-none lg:rounded-3xl lg:border lg:border-slate-200 lg:bg-white/90 lg:shadow-xl ${
          isOpen
            ? "translate-x-0 lg:translate-x-0"
            : "translate-x-full lg:translate-x-0 lg:hidden"
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="map-event-sidebar-title"
        aria-describedby="map-event-sidebar-description"
      >
        <div className="flex h-full flex-col">
          <div className="relative h-48 w-full overflow-hidden rounded-b-3xl bg-slate-900">
            <img
              src={
                event.ticket_image_url ||
                "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=900"
              }
              alt=""
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />

            <button
              onClick={onClose}
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              aria-label="Close event details"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            {categoryInfo && (
              <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full bg-white/80 px-3 py-1.5 text-sm font-semibold text-slate-800 shadow">
                <span className="text-base">{categoryInfo.icon}</span>
                {event.category}
              </div>
            )}

            <div className="absolute bottom-0 left-0 right-0 p-4">
              <p className="text-xs uppercase tracking-[0.25em] text-white/60">
                Featured event
              </p>
              <h2
                id="map-event-sidebar-title"
                className="mt-1 text-2xl font-bold leading-tight text-white"
              >
                {event.title}
              </h2>
              {selectedEventDateLabel && (
                <div className="mt-2 flex items-center gap-2 text-sm font-medium text-white/90">
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <span>{selectedEventDateLabel}</span>
                </div>
              )}
            </div>
          </div>

          <div
            id="map-event-sidebar-description"
            className="flex-1 overflow-y-auto px-5 py-6 lg:px-6 lg:py-6"
          >
            <div className="space-y-6">
              {/* Quick Action: View Full Details */}
              <Link
                to={`/events/${event._id || event.id}`}
                className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-indigo-50 to-purple-50 p-4 shadow-sm transition hover:shadow-md hover:from-indigo-100 hover:to-purple-100 group"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-md">
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      View Full Event Details
                    </p>
                    <p className="text-xs text-slate-600">
                      See complete information & photos
                    </p>
                  </div>
                </div>
                <svg
                  className="h-5 w-5 text-indigo-600 transition group-hover:translate-x-1"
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
              </Link>

              <section className="space-y-3">
                <div className="flex items-start gap-3 rounded-3xl bg-white/90 p-4 shadow-sm">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg">
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0L6.343 16.657a8 8 0 1111.314 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900">
                      {event.venue || "Venue to be announced"}
                    </p>
                    {event.city && (
                      <p className="text-xs text-slate-600">{event.city}</p>
                    )}
                    {event.locationDerived && (
                      <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-amber-600">
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        Approximate location
                      </p>
                    )}
                  </div>
                </div>

                {event.description && (
                  <p className="text-sm leading-relaxed text-slate-600">
                    {event.description}
                  </p>
                )}
              </section>

              <section className="rounded-3xl border border-indigo-100 bg-white/90 p-5 shadow-[0_25px_50px_-12px_rgba(79,70,229,0.25)]">
                <header className="mb-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.25em] text-slate-500">
                      Tickets from
                    </p>
                    <div className="mt-1 flex items-baseline gap-2">
                      {ticketsLoading ? (
                        <span className="h-6 w-24 animate-pulse rounded bg-slate-200" />
                      ) : cheapestTicketInfo ? (
                        <>
                          <span className="text-2xl font-bold text-slate-900">
                            {cheapestTicketInfo.price_eth ||
                              cheapestTicketInfo.price}{" "}
                            ETH
                          </span>
                          {estimatedUsd && (
                            <span className="text-sm font-semibold text-emerald-500">
                              ≈ {estimatedUsd}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-sm text-slate-500">
                          No tickets available yet
                        </span>
                      )}
                    </div>
                  </div>
                </header>

                {ticketsLoading ? (
                  <div className="space-y-3">
                    <div className="h-12 animate-pulse rounded-lg bg-slate-100" />
                    <div className="h-12 animate-pulse rounded-lg bg-slate-100" />
                  </div>
                ) : tickets?.length ? (
                  <div className="space-y-3">
                    {tickets.map((ticket, index) => {
                      const priceEth = ticket.price_eth || ticket.price || 0;
                      const priceUsd = parseFloat(priceEth || 0)
                        ? new Intl.NumberFormat("en-US", {
                            style: "currency",
                            currency: "USD",
                            maximumFractionDigits: 0,
                          }).format(parseFloat(priceEth) * USD_ESTIMATE_RATE)
                        : null;

                      const available =
                        (ticket.quantity_total || 0) -
                        (ticket.quantity_sold || 0);

                      return (
                        <div
                          key={ticket.id || ticket._id || index}
                          className="flex items-center justify-between rounded-2xl border border-indigo-100/70 bg-gradient-to-r from-white via-indigo-50/60 to-sky-50/60 p-4 shadow-sm"
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {ticket.name ||
                                `Ticket #${ticket.id || ticket._id}`}
                            </p>
                            <div className="mt-2 flex items-center gap-3 text-xs text-slate-600">
                              <span className="font-semibold text-indigo-600">
                                {priceEth} ETH
                              </span>
                              {priceUsd && (
                                <span className="text-[11px] font-semibold text-indigo-500">
                                  {priceUsd}
                                </span>
                              )}
                              <span
                                className={`text-[11px] font-semibold ${
                                  available > 0
                                    ? "text-emerald-600"
                                    : "text-rose-600"
                                }`}
                              >
                                {available > 0
                                  ? `${available} left`
                                  : "Sold out"}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={available <= 0}
                            onClick={() => handleBuy(ticket)}
                            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-lg transition hover:from-indigo-600 hover:to-purple-700 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Buy
                            <svg
                              className="h-4 w-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M5 12h14M12 5l7 7-7 7"
                              />
                            </svg>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex items-center justify-between rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4">
                    <div>
                      <p className="text-sm font-medium text-slate-600">
                        Tickets coming soon
                      </p>
                      <p className="text-xs text-slate-500">
                        Check back later or follow the event for updates.
                      </p>
                    </div>
                    <svg
                      className="h-5 w-5 text-slate-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z"
                      />
                    </svg>
                  </div>
                )}
              </section>

              <section className="space-y-3">
                {event.age_limit && (
                  <div className="rounded-2xl bg-indigo-50 px-4 py-3 text-indigo-900">
                    <p className="text-xs uppercase tracking-[0.2em] text-indigo-600">
                      Age restriction
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {event.age_limit}+
                    </p>
                    <p className="text-xs text-indigo-700/80">
                      Please bring a valid ID. Checks may be required at entry.
                    </p>
                  </div>
                )}

                {Array.isArray(event.perks) && event.perks.length > 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
                      Highlights
                    </p>
                    <ul className="mt-3 space-y-2 text-sm text-slate-600">
                      {event.perks.slice(0, 4).map((perk, index) => (
                        <li key={index} className="flex gap-3">
                          <span className="text-emerald-500">•</span>
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                    {event.perks.length > 4 && (
                      <p className="mt-2 text-xs text-slate-500">
                        +{event.perks.length - 4} more benefits
                      </p>
                    )}
                  </div>
                )}

                {Array.isArray(event.accessibility) &&
                  event.accessibility.length > 0 && (
                    <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-emerald-800">
                      <p className="text-xs uppercase tracking-[0.2em] font-semibold">
                        Accessibility
                      </p>
                      <ul className="mt-2 space-y-1 text-sm">
                        {event.accessibility.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            <span className="capitalize">
                              {item.replace("-", " ")}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
              </section>
            </div>
          </div>

          <footer className="border-t border-slate-200 bg-white/90 p-4 shadow-inner">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/events/${event._id || event.id}`}
                className="flex-1 rounded-xl bg-slate-900 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
              >
                View details
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
              >
                Close
              </button>
            </div>
          </footer>
        </div>
      </aside>
    </>
  );
}
