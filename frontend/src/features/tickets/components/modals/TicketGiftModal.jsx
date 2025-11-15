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
  recipient,
  setRecipient,
  transferError,
  transferLoading,
  handleGiftClick,
  ordinals
}) {
  const [localRecipient, setLocalRecipient] = React.useState(recipient || '');

  React.useEffect(() => {
    if (open) {
      setLocalRecipient(recipient || '');
    }
  }, [open, recipient]);

  const handleRecipientChange = (e) => {
    const value = e.target.value;
    setLocalRecipient(value);
    if (setRecipient) {
      setRecipient(value);
    }
  };

  const isValidAddress = localRecipient && localRecipient.startsWith('0x') && localRecipient.length === 42;

  return (
    <Modal open={open} onClose={onClose} title="Gift Ticket">
      <div className="space-y-4">
        {/* Recipient Address Input */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Recipient Wallet Address
          </label>
          <input
            type="text"
            placeholder="0x..."
            value={localRecipient}
            onChange={handleRecipientChange}
            className="w-full border-2 border-gray-300 rounded-lg px-4 py-2.5 text-sm font-mono focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
          />
          {localRecipient && (
            <div className="mt-2 flex items-center gap-2 text-xs">
              {isValidAddress ? (
                <>
                  <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <span className="text-green-600 font-medium">Valid Ethereum address</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <span className="text-amber-600 font-medium">Invalid address format</span>
                </>
              )}
            </div>
          )}
        </div>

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
