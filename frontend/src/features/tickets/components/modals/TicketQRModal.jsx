import React from "react";
import Modal from "../../../../shared/components/ui/Modal";
import QrIcon from "../../../../shared/components/icons/QrIcon";

/**
 * Modal for displaying QR codes for multiple tickets
 * @param {boolean} open - Modal open state
 * @param {Function} onClose - Close handler
 * @param {Array} purchases - Array of purchase objects
 * @param {string} ticketName - Name of the ticket type
 * @param {string} apiBase - Base API URL
 * @param {Function} openFullScreenQR - Handler to open QR in new tab
 * @param {Map} ordinals - Map of purchase IDs to ordinal numbers
 */
export default function TicketQRModal({ 
  open, 
  onClose, 
  purchases, 
  ticketName,
  apiBase,
  openFullScreenQR,
  ordinals
}) {
  return (
    <Modal open={open} onClose={onClose} title={`${ticketName} - QR Codes`}>
      <div className="space-y-3">
        {purchases.map((purchase) => {
          const ordinal = ordinals && ordinals.get(purchase.id) 
            ? ordinals.get(purchase.id) 
            : purchase.id;

          return (
            <div
              key={purchase.id}
              className="flex items-center gap-4 p-4 bg-gradient-to-r from-slate-50 to-blue-50 rounded-xl border-2 border-blue-200 hover:border-blue-400 transition-all"
            >
              <div className="flex-shrink-0">
                <img
                  src={`${apiBase}/api/purchases/${purchase.id}/qr`}
                  alt={`QR Code #${ordinal}`}
                  className="w-24 h-24 rounded-lg shadow-md border-2 border-white"
                />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-sm font-bold bg-blue-600 text-white px-3 py-1 rounded-full">
                    Ticket #{ordinal}
                  </span>
                </div>
                <p className="text-xs text-gray-600 mb-2">
                  Present this QR code at the venue entrance
                </p>
                <button
                  onClick={() => openFullScreenQR(purchase)}
                  className="inline-flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 font-semibold transition-colors"
                >
                  <QrIcon className="w-4 h-4" />
                  <span>Open Full Screen</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
        <div className="flex items-start gap-2">
          <svg
            className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clipRule="evenodd"
            />
          </svg>
          <div className="text-xs text-amber-800">
            <strong>Important:</strong> Each QR code is unique and can only be
            used once. Do not share your QR codes with others.
          </div>
        </div>
      </div>
    </Modal>
  );
}
