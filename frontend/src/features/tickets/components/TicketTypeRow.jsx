import React from "react";
import { toast } from "react-hot-toast";
import { ethers } from "ethers";
import QrIcon from '../../../shared/components/icons/QrIcon';
import GiftIcon from '../../../shared/components/icons/GiftIcon';
import TransferIcon from '../../../shared/components/icons/TransferIcon';
import CalendarIcon from '../../../shared/components/icons/CalendarIcon';
import ClockIcon from '../../../shared/components/icons/ClockIcon';
import MapPinIcon from '../../../shared/components/icons/MapPinIcon';
import { addToCalendar } from '../../calendar/utils/calendar';
import { useEthPrice } from '../hooks/useEthPrice';
import client from "../../../api/client";
import Modal from '../../../shared/components/ui/Modal';
import TicketQRModal from "./modals/TicketQRModal";
import TicketEventDetailsModal from "./modals/TicketEventDetailsModal";
import TicketGiftModal from "./modals/TicketGiftModal";
import TicketGiftConfirmationModal from "./modals/TicketGiftConfirmationModal";

// Three Dots Menu Icon
const ThreeDotsIcon = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
  </svg>
);

function TicketTypeRow({ type, event, apiBase, ordinals }) {
  const { ethToUsd } = useEthPrice();
  const [qrModalOpen, setQrModalOpen] = React.useState(false);
  const [fullScreenQR, setFullScreenQR] = React.useState(false);
  const [selectedQRPurchase, setSelectedQRPurchase] = React.useState(null);
  const [giftModalOpen, setGiftModalOpen] = React.useState(false);
  const [eventDetailsOpen, setEventDetailsOpen] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef(null);
  const [selectedWallet, setSelectedWallet] = React.useState("");
  const [recipient, setRecipient] = React.useState("");
  const [transferLoading, setTransferLoading] = React.useState(false);
  const [transferError, setTransferError] = React.useState("");
  const [savedWallets, setSavedWallets] = React.useState([]);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [showConfirmation, setShowConfirmation] = React.useState(false);
  const [pendingGift, setPendingGift] = React.useState(null);
  const [calendarOpen, setCalendarOpen] = React.useState(false);
  const calendarTimeoutRef = React.useRef(null);
  const count = type.purchases.length;
  // Stable ascending order for user-facing numbering starting from 1
  const purchasesSorted = React.useMemo(() => {
    return [...type.purchases].sort((a, b) => (a.id || 0) - (b.id || 0));
  }, [type.purchases]);

  // Load users from API
  React.useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await client.get("/api/users");
        setSavedWallets(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to load users:", err);
        setSavedWallets([]);
      }
    };

    if (giftModalOpen) {
      fetchUsers();
    }
  }, [giftModalOpen]);

  // Close menu when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [menuOpen]);

  // Cleanup calendar timeout on unmount
  React.useEffect(() => {
    return () => {
      if (calendarTimeoutRef.current) {
        clearTimeout(calendarTimeoutRef.current);
      }
    };
  }, []);

  // Filter wallets based on search query
  const filteredWallets = React.useMemo(() => {
    if (!searchQuery.trim()) return savedWallets;
    const query = searchQuery.toLowerCase();
    return savedWallets.filter(
      (w) =>
        w.address.toLowerCase().includes(query) ||
        w.name.toLowerCase().includes(query)
    );
  }, [savedWallets, searchQuery]);

  // Update recipient when wallet selection changes
  React.useEffect(() => {
    if (selectedWallet) {
      const user = savedWallets.find((w) => w.address === selectedWallet);
      setRecipient(user ? user.address : selectedWallet);
    } else {
      setRecipient("");
    }
  }, [selectedWallet, savedWallets]);

  const copyTx = async (tx) => {
    try {
      await navigator.clipboard.writeText(String(tx || ""));
      toast("Transaction hash copied");
    } catch {}
  };

  const openFullScreenQR = (purchase) => {
    // Open QR code in a new tab/window
    const qrUrl = `${apiBase}/api/purchases/${purchase.id}/qr`;
    window.open(qrUrl, '_blank', 'noopener,noreferrer');
  };

  const closeFullScreenQR = () => {
    setFullScreenQR(false);
    setSelectedQRPurchase(null);
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Show confirmation dialog before gifting
  const handleGiftClick = (purchaseId) => {
    // Validate address before showing confirmation
    if (!recipient || !recipient.trim()) {
      setTransferError("Please enter a recipient address");
      return;
    }

    try {
      // Validate Ethereum address
      ethers.getAddress(recipient.trim());
    } catch (err) {
      setTransferError("Invalid Ethereum address format");
      return;
    }

    // Show confirmation dialog
    setPendingGift(purchaseId);
    setShowConfirmation(true);
  };

  // Actual gift logic after confirmation
  const confirmGift = async () => {
    if (!pendingGift) return;

    setTransferLoading(true);
    setTransferError("");
    setShowConfirmation(false);

    try {
      // Backend API call
      await client.post(`/api/transfer`, {
        purchaseId: pendingGift,
        recipient: recipient.trim(),
      });
      toast.success("Ticket gifted successfully!");
      setGiftModalOpen(false);
      setRecipient("");
      setSelectedWallet("");
      setSearchQuery("");
      setPendingGift(null);
      // Refresh the page or refetch data
      window.location.reload();
    } catch (err) {
      setTransferError(
        "Gift failed: " + (err?.response?.data?.error || err.message)
      );
    } finally {
      setTransferLoading(false);
    }
  };

  // Cancel confirmation
  const cancelGift = () => {
    setShowConfirmation(false);
    setPendingGift(null);
  };

  // Calendar hover handlers with delay
  const handleCalendarMouseEnter = () => {
    if (calendarTimeoutRef.current) {
      clearTimeout(calendarTimeoutRef.current);
    }
    setCalendarOpen(true);
  };

  const handleCalendarMouseLeave = () => {
    calendarTimeoutRef.current = setTimeout(() => {
      setCalendarOpen(false);
    }, 200); // 200ms delay before closing
  };

  // Check if this is a VIP ticket
  const isVIP = type.name?.toLowerCase().includes('vip');
  
  return (
    <div className="rounded-xl border p-4 hover:shadow-md transition-all duration-200 relative bg-white border-slate-200">
      {/* VIP Badge */}
      {isVIP && (
        <div className="absolute -top-2.5 -right-2.5 bg-purple-100 text-purple-700 text-xs font-bold px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1 border border-purple-300">
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          VIP
        </div>
      )}
      
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="text-lg font-semibold text-slate-900">
              {type.name || "Ticket"}
            </div>
            <div className="flex flex-col items-end gap-0.5">
              <span className="text-sm font-medium px-3 py-1 rounded-full text-slate-700 bg-slate-100 border border-slate-200">
                <span className="font-bold">{type.price}</span> <span className="text-xs">ETH</span>
              </span>
              <span className="text-xs text-blue-600 font-medium px-2">
                {ethToUsd(type.price)}
              </span>
            </div>
          </div>
          <div className={`text-sm mt-1 ${
            isVIP ? 'text-slate-600' : 'text-slate-600'
          }`}>
            You own <span className="font-semibold">{count}</span>{" "}
            {count > 1 ? "tickets" : "ticket"} for this type.
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Primary Action: Show QR Code */}
          <button
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold shadow-sm hover:shadow-md transition-all duration-200 bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-900 hover:from-amber-500 hover:to-yellow-600"
            onClick={() => count === 1 ? openFullScreenQR(purchasesSorted[0]) : setQrModalOpen(true)}
          >
            <QrIcon />
            <span>Show QR Code</span>
          </button>
          
          {/* Secondary Actions: Three Dots Menu */}
          <div className="relative" ref={menuRef}>
            <button
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-300 hover:bg-slate-50 transition-colors z-10"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <ThreeDotsIcon />
            </button>
            
            {menuOpen && (
              <div 
                className="absolute mt-2 w-56 bg-white rounded-lg shadow-2xl border border-slate-200 py-2 z-[9999]"
                style={{
                  top: '100%',
                  right: '0'
                }}
              >
                <button
                  onClick={() => {
                    setEventDetailsOpen(true);
                    setMenuOpen(false);
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center gap-3 text-gray-700"
                >
                  <svg className="w-5 h-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-medium">View Event Details</span>
                </button>
                
                <div className="border-t border-gray-100 my-1"></div>
                
                <button
                  onClick={() => {
                    setGiftModalOpen(true);
                    setMenuOpen(false);
                  }}
                  className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center gap-3 text-gray-700"
                >
                  <GiftIcon className="w-5 h-5 text-purple-600" />
                  <span className="font-medium">Gift Ticket</span>
                </button>
                
                {type.purchases && type.purchases.length > 0 && type.purchases[0].transaction_hash && (
                  <a
                    href={`https://etherscan.io/tx/${type.purchases[0].transaction_hash}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setMenuOpen(false)}
                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50 flex items-center gap-3 text-gray-700"
                  >
                    <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                    <span className="font-medium">View on Etherscan</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Event Details Modal */}
      <Modal
        open={eventDetailsOpen}
        onClose={() => setEventDetailsOpen(false)}
        title={event?.title || "Event Details"}
      >
        <div className="space-y-4">
          {/* Event Info */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
            <h3 className="font-semibold text-gray-900 mb-2">Event Information</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <ClockIcon className="text-blue-600" />
                <span className="text-gray-700">{event?.date ? new Date(event.date).toLocaleString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'TBA'}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPinIcon className="text-green-600" />
                <span className="text-gray-700">{event?.venue || 'Venue TBA'}</span>
              </div>
              {event?.description && (
                <div className="mt-3 pt-3 border-t border-blue-200">
                  <p className="text-gray-600 leading-relaxed">{event.description}</p>
                </div>
              )}
            </div>
          </div>

          {/* Ticket Type Details */}
          <div className={`rounded-lg p-4 border ${
            isVIP 
              ? 'bg-gradient-to-br from-amber-50 to-yellow-50 border-amber-300' 
              : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center gap-2 mb-3">
              {isVIP && (
                <svg className="w-6 h-6 text-amber-500" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              )}
              <h3 className={`font-semibold ${
                isVIP ? 'text-amber-900' : 'text-gray-900'
              }`}>Your Ticket: {type.name}</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Ticket Price</span>
                <div className="flex flex-col items-end gap-0.5">
                  <span className="font-semibold text-gray-900">
                    <span className="text-base">{type.price}</span> <span className="text-xs">ETH</span>
                  </span>
                  <span className="text-xs text-blue-600 font-medium">
                    {ethToUsd(type.price)}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Tickets Owned</span>
                <span className="font-semibold text-gray-900">{count}</span>
              </div>
              
              {/* Ticket Benefits/Description */}
              {type.description && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Ticket Benefits</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">{type.description}</p>
                </div>
              )}
              
              {/* Default benefits based on ticket name if no description */}
              {!type.description && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Includes</h4>
                  <ul className="space-y-1.5">
                    {type.name?.toLowerCase().includes('vip') && (
                      <>
                        <li className="text-sm text-amber-800 flex items-start gap-2 font-medium">
                          <span className="text-amber-500 mt-0.5">★</span>
                          <span>Priority entrance and VIP seating</span>
                        </li>
                        <li className="text-sm text-amber-800 flex items-start gap-2 font-medium">
                          <span className="text-amber-500 mt-0.5">★</span>
                          <span>Exclusive meet & greet opportunity</span>
                        </li>
                        <li className="text-sm text-amber-800 flex items-start gap-2 font-medium">
                          <span className="text-amber-500 mt-0.5">★</span>
                          <span>Complimentary refreshments & premium catering</span>
                        </li>
                        <li className="text-sm text-amber-800 flex items-start gap-2 font-medium">
                          <span className="text-amber-500 mt-0.5">★</span>
                          <span>Limited edition merchandise & gift bag</span>
                        </li>
                        <li className="text-sm text-amber-800 flex items-start gap-2 font-medium">
                          <span className="text-amber-500 mt-0.5">★</span>
                          <span>Private VIP lounge access</span>
                        </li>
                        <li className="text-sm text-amber-800 flex items-start gap-2 font-medium">
                          <span className="text-amber-500 mt-0.5">★</span>
                          <span>Dedicated concierge service</span>
                        </li>
                      </>
                    )}
                    {type.name?.toLowerCase().includes('general') && (
                      <>
                        <li className="text-sm text-gray-600 flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">✓</span>
                          <span>General admission to the event</span>
                        </li>
                        <li className="text-sm text-gray-600 flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">✓</span>
                          <span>Access to main event area</span>
                        </li>
                        <li className="text-sm text-gray-600 flex items-start gap-2">
                          <span className="text-green-500 mt-0.5">✓</span>
                          <span>Standard seating or standing area</span>
                        </li>
                      </>
                    )}
                    {!type.name?.toLowerCase().includes('vip') && !type.name?.toLowerCase().includes('general') && (
                      <li className="text-sm text-gray-600 flex items-start gap-2">
                        <span className="text-green-500 mt-0.5">✓</span>
                        <span>Admission to the event</span>
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Important Notes */}
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div className="text-xs text-amber-800">
                <p className="font-semibold mb-1">Important Information:</p>
                <ul className="space-y-1">
                  <li>• Please arrive 30 minutes before the event starts</li>
                  <li>• Have your QR code ready for scanning at the entrance</li>
                  <li>• Tickets are non-refundable after purchase</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      {/* Full Screen QR Modal */}
      {fullScreenQR && selectedQRPurchase && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-4">
          {/* Close Button - Top Right */}
          <button
            onClick={closeFullScreenQR}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 w-14 h-14 rounded-full bg-slate-900 text-white hover:bg-slate-800 flex items-center justify-center shadow-xl z-10 transition-all duration-200 hover:scale-110"
            aria-label="Close QR Code"
          >
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          
          {/* Content - Clickable to close */}
          <div className="flex flex-col items-center" onClick={closeFullScreenQR}>
            <div className="text-center mb-6">
              <h2 className="text-3xl font-bold text-slate-900 mb-2">{type.name || "Ticket"}</h2>
              <p className="text-lg text-slate-600">
                Ticket #{ordinals && ordinals.get(selectedQRPurchase.id) ? ordinals.get(selectedQRPurchase.id) : selectedQRPurchase.id}
              </p>
            </div>
            
            {/* QR Code - Stop propagation to prevent closing when clicking QR */}
            <div className="bg-white p-8 rounded-2xl shadow-2xl border-2 border-slate-200" onClick={(e) => e.stopPropagation()}>
              <img 
                src={`${apiBase}/api/purchases/${selectedQRPurchase.id}/qr`}
                alt="QR Code"
                className="w-[350px] h-[350px] sm:w-[450px] sm:h-[450px]"
              />
            </div>
            
            <p className="mt-6 text-slate-600 text-center max-w-md">
              Present this QR code at the venue entrance for verification
            </p>
            
            {/* Close Button - Bottom */}
            <button
              onClick={closeFullScreenQR}
              className="mt-8 inline-flex items-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-xl hover:bg-slate-800 shadow-lg hover:shadow-xl transition-all duration-200 font-semibold text-lg"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
              Close
            </button>
          </div>
        </div>
      )}

      {/* QR Modal (for multiple tickets) */}
      <Modal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        title={`${type.name || "Ticket"} • QR Codes (${count})`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {purchasesSorted.map((p, idx) => (
            <div key={p.id} className="rounded-lg border border-gray-200 p-3 hover:border-blue-300 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="text-sm font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded">
                    #
                    {ordinals && ordinals.get(p.id)
                      ? ordinals.get(p.id)
                      : idx + 1}
                  </div>
                </div>
              </div>
              <button
                onClick={() => openFullScreenQR(p)}
                className="w-full text-sm px-3 py-2 rounded bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 font-semibold transition-colors shadow-md hover:shadow-lg"
              >
                Show QR Code
              </button>
            </div>
          ))}
        </div>
      </Modal>

      {/* Gift Modal */}
      <Modal
        open={giftModalOpen}
        onClose={() => {
          setGiftModalOpen(false);
          setTransferError("");
          setSelectedWallet("");
          setRecipient("");
          setSearchQuery("");
          setShowConfirmation(false);
          setPendingGift(null);
        }}
        title={`Gift Ticket • ${type.name || "Ticket"}`}
      >
        <p className="text-sm text-gray-600 mb-4">
          Gift this ticket to another wallet address. Select a recipient
          from registered users.
        </p>

        {/* Wallet Selection with Search */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Select Recipient Wallet
          </label>

          {/* Search Input */}
          <div className="relative mb-2">
            <input
              type="text"
              placeholder="Search by address or name..."
              className="w-full border-2 border-gray-300 rounded-lg px-3 py-2 pl-10 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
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
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            )}
          </div>

          {/* Wallet Dropdown */}
          <select
            className="w-full border-2 border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white transition-all"
            value={selectedWallet}
            onChange={(e) => setSelectedWallet(e.target.value)}
            size="8"
          >
            <option value="" disabled>
              -- Select a wallet address --
            </option>
            {filteredWallets.length > 0 ? (
              filteredWallets.map((user, idx) => (
                <option key={idx} value={user.address}>
                  {user.name} - {user.address}
                </option>
              ))
            ) : (
              <option value="" disabled>
                No wallets found
              </option>
            )}
          </select>
          <p className="text-xs text-gray-500 mt-2">
            {filteredWallets.length} of {savedWallets.length} wallet
            {savedWallets.length !== 1 ? "s" : ""}{" "}
            {searchQuery ? "matching search" : "available"}
          </p>
        </div>

        {/* Address Preview (when wallet is selected) */}
        {selectedWallet && recipient && (
          <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="text-xs font-semibold text-blue-700 mb-1">
              Selected Recipient:
            </div>
            <code className="text-xs font-mono text-blue-900 break-all">
              {recipient}
            </code>
          </div>
        )}

        {transferError && (
          <div className="text-red-600 text-sm mb-4 p-3 bg-red-50 rounded-lg border border-red-200 flex items-start gap-2">
            <svg
              className="w-5 h-5 flex-shrink-0 mt-0.5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                clipRule="evenodd"
              />
            </svg>
            <span>{transferError}</span>
          </div>
        )}

        {/* Ticket List */}
        <div className="space-y-2 mb-4">
          <div className="text-sm font-semibold text-gray-700 mb-2">
            Select Ticket to Gift:
          </div>
          {type.purchases.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-lg border-2 border-gray-200 px-4 py-3 hover:border-purple-300 transition-colors bg-white"
            >
              <div className="flex items-center gap-3">
                <div className="text-sm font-semibold bg-purple-100 text-purple-700 px-2.5 py-1 rounded">
                  #{ordinals && ordinals.get(p.id) ? ordinals.get(p.id) : p.id}
                </div>
                <div className="text-sm text-gray-700">
                  {type.name || "Ticket"}
                </div>
              </div>
              <button
                className="text-sm px-4 py-2 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-purple-600 text-white hover:bg-purple-700 disabled:hover:bg-purple-600 shadow-sm hover:shadow-md flex items-center gap-2"
                disabled={transferLoading || !recipient || !recipient.trim()}
                onClick={() => handleGiftClick(p.id)}
              >
                {transferLoading ? (
                  <span className="flex items-center gap-2">
                    <svg
                      className="animate-spin h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Gifting...
                  </span>
                ) : (
                  <>
                    <GiftIcon className="w-4 h-4" />
                    Gift
                  </>
                )}
              </button>
            </div>
          ))}
        </div>

        {/* Info Box */}
        <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
          <div className="flex items-start gap-2">
            <GiftIcon className="text-purple-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-purple-800">
              <strong>Gift Your Ticket:</strong> This will transfer all rights
              of the ticket to the recipient address. This action cannot be
              undone.
            </div>
          </div>
        </div>
      </Modal>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-fadeIn">
            {/* Warning Icon */}
            <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full">
              <svg
                className="w-8 h-8 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>

            {/* Title */}
            <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
              Confirm Gift
            </h3>

            {/* Message */}
            <p className="text-sm text-gray-600 text-center mb-4">
              Are you sure you want to gift this ticket?
            </p>

            {/* Recipient Info */}
            <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div className="text-xs font-semibold text-gray-500 mb-1">
                Recipient Address:
              </div>
              <code className="text-xs font-mono text-gray-900 break-all block">
                {recipient}
              </code>
            </div>

            {/* Warning Message */}
            <div className="mb-6 p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-start gap-2">
                <svg
                  className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
                <div className="text-xs text-red-800">
                  <strong>Warning:</strong> This action cannot be undone. All
                  ticket rights will be permanently transferred to the
                  recipient.
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={cancelGift}
                disabled={transferLoading}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={confirmGift}
                disabled={transferLoading}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md flex items-center justify-center gap-2"
              >
                {transferLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="animate-spin h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Gifting...
                  </span>
                ) : (
                  <>
                    <GiftIcon className="w-5 h-5" />
                    Confirm Gift
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TicketTypeRow;
