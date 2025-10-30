import React from "react";
import Modal from "../../../../shared/components/ui/Modal";
import GiftIcon from "../../../../shared/components/icons/GiftIcon";

/**
 * Modal for gifting tickets to another wallet address
 */
export default function TicketGiftModal({
  open,
  onClose,
  type,
  searchQuery,
  setSearchQuery,
  selectedWallet,
  setSelectedWallet,
  filteredWallets,
  savedWallets,
  recipient,
  transferError,
  transferLoading,
  handleGiftClick,
  ordinals
}) {
  return (
    <Modal open={open} onClose={onClose} title="Gift Ticket">
      <div className="space-y-4">
        {/* Search Wallet */}
        <div className="relative">
          <input
            type="text"
            placeholder="Search wallet name or address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full border-2 border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Clear search"
            >
              <svg
                className="w-5 h-5"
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
      </div>
    </Modal>
  );
}
