import { useMemo } from "react";
import { Link } from "react-router-dom";
import { getCategoryIcon } from '../../../shared/utils/categoryIcons';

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
        className="hidden md:block md:w-[260px] lg:w-[260px] xl:w-[280px] flex-shrink-0 rounded-3xl border border-dashed border-slate-200 bg-white/60 p-6 text-center text-slate-500"
      >
        <svg
          className="mx-auto h-12 w-12 text-slate-300"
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
        <h2 className="mt-3 text-base font-semibold text-slate-700">
          Select an event
        </h2>
        <p className="mt-2 text-xs text-slate-500">
          Click any pin on the map for quick ticket purchase.
        </p>
      </aside>
    );
  }

  const categoryInfo = event.category ? getCategoryIcon(event.category) : null;

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm transition-opacity duration-300 ease-out ${
          isOpen ? "opacity-100 md:hidden" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-md transform bg-white shadow-2xl transition-transform duration-300 ease-in-out sm:max-w-lg md:relative md:z-auto md:flex md:flex-col md:w-[260px] lg:w-[260px] xl:w-[280px] md:flex-shrink-0 md:max-w-none md:rounded-3xl md:border md:border-slate-200 md:bg-white/90 md:shadow-xl ${
          isOpen
            ? "translate-x-0"
            : "translate-x-full md:translate-x-0 md:hidden"
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="map-event-sidebar-title"
        aria-describedby="map-event-sidebar-description"
      >
        <div className="flex h-full flex-col">
          <div className="relative h-24 w-full overflow-hidden md:rounded-t-3xl bg-slate-900">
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
              className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              aria-label="Close event details"
            >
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
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            {categoryInfo && (
              <div className="absolute left-2 top-2 flex items-center gap-2 rounded-full bg-white/80 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow">
                <span className="text-sm">{categoryInfo.icon}</span>
                <span className="truncate">{event.category}</span>
              </div>
            )}

            <div className="absolute bottom-0 left-0 right-0 p-2">
              <h2
                id="map-event-sidebar-title"
                className="text-sm font-bold leading-tight text-white line-clamp-1"
              >
                {event.title}
              </h2>
              {selectedEventDateLabel && (
                <p className="mt-0.5 text-[10px] text-white/80 truncate">
                  {selectedEventDateLabel}
                </p>
              )}
            </div>
          </div>

          <div
            id="map-event-sidebar-description"
            className="flex-1 overflow-y-auto px-3 py-2 lg:px-3 lg:py-2"
          >
            <div className="space-y-2">
              <section className="rounded-xl border border-indigo-100 bg-white/90 p-2.5 shadow-sm">

                {ticketsLoading ? (
                  <div className="space-y-2">
                    <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
                    <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
                  </div>
                ) : tickets?.length ? (
                  <div className="space-y-2">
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
                          className="flex flex-col gap-2 rounded-xl border border-indigo-100/70 bg-gradient-to-r from-white to-indigo-50/40 p-2.5 shadow-sm"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-slate-900 truncate">
                                {ticket.name || `Ticket #${ticket.id || ticket._id}`}
                              </p>
                              <div className="mt-1 flex items-center gap-2">
                                <span className="font-bold text-indigo-600 text-xs">
                                  {priceEth} ETH
                                </span>
                                {priceUsd && (
                                  <span className="text-[10px] font-semibold text-indigo-500">
                                    {priceUsd}
                                  </span>
                                )}
                              </div>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold flex-shrink-0 ${
                                available > 0
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-rose-100 text-rose-700"
                              }`}
                            >
                              {available > 0 ? `${available} left` : 'Sold out'}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={available <= 0}
                            onClick={() => handleBuy(ticket)}
                            className="w-full px-4 py-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white rounded-lg font-bold text-xs hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
                          >
                            {available > 0 ? 'Buy Now' : 'Sold Out'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center rounded-lg border border-dashed border-slate-200 bg-slate-50 p-3">
                    <p className="text-xs font-medium text-slate-600">
                      Tickets coming soon
                    </p>
                  </div>
                )}
              </section>

              <Link
                to={`/events/${event._id || event.id}`}
                className="block text-center rounded-lg bg-slate-100 hover:bg-slate-200 px-3 py-2 text-xs font-medium text-slate-700 transition"
              >
                View Full Details →
              </Link>
            </div>
          </div>

          <footer className="border-t border-slate-200 bg-white/90 p-4 shadow-inner md:hidden">
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl border-2 border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-300"
            >
              Close
            </button>
          </footer>
        </div>
      </aside>
    </>
  );
}
