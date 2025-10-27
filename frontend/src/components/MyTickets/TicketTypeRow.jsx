import React from "react";
import { toast } from "react-hot-toast";
import { ethers } from "ethers";
import Modal from "../../components/Modal";
import QrIcon from "../../components/icons/QrIcon";
import TransferIcon from "../../components/icons/TransferIcon";
import CalendarIcon from "../../components/icons/CalendarIcon";
import { addToCalendar } from "../../utils/calendar";
import client from "../../api/client";

function TicketTypeRow({ type, event, apiBase, ordinals }) {
  const [open, setOpen] = React.useState(false);
  const [qrModalOpen, setQrModalOpen] = React.useState(false);
  const [transferModalOpen, setTransferModalOpen] = React.useState(false);
  const [selectedWallet, setSelectedWallet] = React.useState("");
  const [recipient, setRecipient] = React.useState("");
  const [transferLoading, setTransferLoading] = React.useState(false);
  const [transferError, setTransferError] = React.useState("");
  const [savedWallets, setSavedWallets] = React.useState([]);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [showConfirmation, setShowConfirmation] = React.useState(false);
  const [pendingTransfer, setPendingTransfer] = React.useState(null);
  const [calendarOpen, setCalendarOpen] = React.useState(false);
  const calendarTimeoutRef = React.useRef(null);
  // Track which purchase IDs have tx info expanded
  const [techOpen, setTechOpen] = React.useState(() => new Set());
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

    if (transferModalOpen) {
      fetchUsers();
    }
  }, [transferModalOpen]);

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

  const toggleTech = (id) => {
    setTechOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Show confirmation dialog before transfer
  const handleTransferClick = (purchaseId) => {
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
    setPendingTransfer(purchaseId);
    setShowConfirmation(true);
  };

  // Actual transfer logic after confirmation
  const confirmTransfer = async () => {
    if (!pendingTransfer) return;

    setTransferLoading(true);
    setTransferError("");
    setShowConfirmation(false);

    try {
      // Backend API call
      await client.post(`/api/transfer`, {
        purchaseId: pendingTransfer,
        recipient: recipient.trim(),
      });
      toast.success("Transfer completed successfully!");
      setTransferModalOpen(false);
      setRecipient("");
      setSelectedWallet("");
      setSearchQuery("");
      setPendingTransfer(null);
      // Refresh the page or refetch data
      window.location.reload();
    } catch (err) {
      setTransferError(
        "Transfer failed: " + (err?.response?.data?.error || err.message)
      );
    } finally {
      setTransferLoading(false);
    }
  };

  // Cancel confirmation
  const cancelTransfer = () => {
    setShowConfirmation(false);
    setPendingTransfer(null);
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

  return (
    <div className="rounded-xl border border-gray-100 p-4 bg-gradient-to-r from-gray-50 to-white hover:shadow-sm transition-shadow overflow-visible">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="text-lg font-semibold text-gray-900">
              {type.name || "Ticket"}
            </div>
            <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
              {type.price} ETH
            </span>
          </div>
          <div className="text-sm text-gray-600 mt-1">
            You own <span className="font-semibold text-gray-800">{count}</span>{" "}
            {count > 1 ? "tickets" : "ticket"} for this type.
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            className={`text-sm px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
              open
                ? "bg-gray-800 text-white hover:bg-black shadow-md"
                : "bg-blue-600 text-white hover:bg-blue-700 shadow-md hover:shadow-lg"
            }`}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Hide Details" : "Show Details"}
          </button>
          <button
            className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors"
            onClick={() => setQrModalOpen(true)}
          >
            <QrIcon />
            <span className="hidden sm:inline">QR Code</span>
          </button>
          <button
            className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 transition-colors"
            onClick={() => setTransferModalOpen(true)}
          >
            <TransferIcon />
            <span className="hidden sm:inline">Transfer</span>
          </button>
          {event && (
            <div
              className="relative"
              onMouseEnter={handleCalendarMouseEnter}
              onMouseLeave={handleCalendarMouseLeave}
            >
              <button className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-lg border border-purple-300 bg-purple-50 text-purple-700 hover:bg-purple-100 transition-colors">
                <CalendarIcon />
                <span className="hidden sm:inline">Add to Calendar</span>
              </button>
              {calendarOpen && (
                <div
                  className="absolute right-0 bottom-full mb-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-50"
                  onMouseEnter={handleCalendarMouseEnter}
                  onMouseLeave={handleCalendarMouseLeave}
                >
                  <button
                    onClick={() => {
                      addToCalendar(
                        {
                          title: event.title,
                          description: "",
                          date: event.date,
                          venue: event.venue,
                        },
                        "google"
                      );
                      setCalendarOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                  >
                    <CalendarIcon className="text-blue-500" />
                    Google Calendar
                  </button>
                  <button
                    onClick={() => {
                      addToCalendar(
                        {
                          title: event.title,
                          description: "",
                          date: event.date,
                          venue: event.venue,
                        },
                        "outlook"
                      );
                      setCalendarOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                  >
                    <svg
                      className="w-4 h-4 text-blue-500"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M24 7.875v8.25A3.375 3.375 0 0120.625 19.5h-8.25v-4.125h4.125v-1.5h-4.125V10.5h4.125v-1.5h-4.125V5.625A3.375 3.375 0 0115.75 2.25h4.875A3.375 3.375 0 0124 5.625v2.25zM9 2.25H4.875A3.375 3.375 0 001.5 5.625v12.75A3.375 3.375 0 004.875 21.75H9V2.25z" />
                    </svg>
                    Outlook
                  </button>
                  <button
                    onClick={() => {
                      addToCalendar(
                        {
                          title: event.title,
                          description: "",
                          date: event.date,
                          venue: event.venue,
                        },
                        "apple"
                      );
                      setCalendarOpen(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                  >
                    <svg
                      className="w-4 h-4 text-gray-700"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                    </svg>
                    Apple Calendar
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Ticket Details */}
      {open && (
        <div className="mt-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {purchasesSorted.map((p, idx) => (
              <div
                key={p.id}
                className="rounded-lg border border-gray-200 bg-white p-3 hover:shadow-sm transition-shadow"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div className="text-xs font-semibold text-gray-700 bg-gray-100 px-2 py-1 rounded">
                      #
                      {ordinals && ordinals.get(p.id)
                        ? ordinals.get(p.id)
                        : idx + 1}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      className={`text-xs px-2 py-1 rounded-md border transition-colors ${
                        techOpen.has(p.id)
                          ? "bg-blue-600 text-white border-blue-600 hover:bg-blue-700"
                          : "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                      }`}
                      onClick={() => toggleTech(p.id)}
                    >
                      {techOpen.has(p.id) ? "Hide TX" : "Show TX"}
                    </button>
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        p.verified
                          ? "bg-green-100 text-green-700 border border-green-200"
                          : "bg-gray-100 text-gray-700 border border-gray-200"
                      }`}
                    >
                      {p.verified ? "✓ Verified" : "⏳ Pending"}
                    </span>
                  </div>
                </div>

                {techOpen.has(p.id) && (
                  <div className="mt-2 p-2 bg-gray-50 rounded border">
                    <div className="text-xs text-gray-600 mb-1 font-medium">
                      Transaction Hash
                    </div>
                    <div className="flex items-start gap-2">
                      <code className="font-mono text-xs break-all bg-white border rounded px-2 py-1 flex-1">
                        {p.transaction_hash || "No hash available"}
                      </code>
                      <button
                        className="text-xs px-2 py-1 rounded border hover:bg-white whitespace-nowrap transition-colors"
                        onClick={() => copyTx(p.transaction_hash)}
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QR Modal */}
      <Modal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        title={`${type.name || "Ticket"} • QR Codes (${count})`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {purchasesSorted.map((p, idx) => (
            <div key={p.id} className="rounded-lg border border-gray-200 p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="text-sm font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded">
                    #
                    {ordinals && ordinals.get(p.id)
                      ? ordinals.get(p.id)
                      : idx + 1}
                  </div>
                </div>
                <a
                  className="text-sm px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700 transition-colors"
                  href={`${apiBase}/api/purchases/${p.id}/qr`}
                  target="_blank"
                  rel="noreferrer"
                >
                  View QR
                </a>
              </div>
              <div className="text-sm text-gray-700">Ticket QR Code</div>
            </div>
          ))}
        </div>
      </Modal>

      {/* Transfer Modal */}
      <Modal
        open={transferModalOpen}
        onClose={() => {
          setTransferModalOpen(false);
          setTransferError("");
          setSelectedWallet("");
          setRecipient("");
          setSearchQuery("");
          setShowConfirmation(false);
          setPendingTransfer(null);
        }}
        title={`Transfer • ${type.name || "Ticket"}`}
      >
        <p className="text-sm text-gray-600 mb-4">
          Transfer this ticket to another wallet address. Select a recipient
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
            Select Ticket to Transfer:
          </div>
          {type.purchases.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-lg border-2 border-gray-200 px-4 py-3 hover:border-blue-300 transition-colors bg-white"
            >
              <div className="flex items-center gap-3">
                <div className="text-sm font-semibold bg-blue-100 text-blue-700 px-2.5 py-1 rounded">
                  #{ordinals && ordinals.get(p.id) ? ordinals.get(p.id) : p.id}
                </div>
                <div className="text-sm text-gray-700">
                  {type.name || "Ticket"}
                </div>
              </div>
              <button
                className="text-sm px-4 py-2 rounded-lg font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed bg-blue-600 text-white hover:bg-blue-700 disabled:hover:bg-blue-600 shadow-sm hover:shadow-md"
                disabled={transferLoading || !recipient || !recipient.trim()}
                onClick={() => handleTransferClick(p.id)}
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
                    Transferring...
                  </span>
                ) : (
                  "Transfer"
                )}
              </button>
            </div>
          ))}
        </div>

        {/* Info Box */}
        <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-start gap-2">
            <svg
              className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
            <div className="text-xs text-yellow-800">
              <strong>Important:</strong> This action will transfer all rights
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
              Confirm Transfer
            </h3>

            {/* Message */}
            <p className="text-sm text-gray-600 text-center mb-4">
              Are you sure you want to transfer this ticket?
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
                onClick={cancelTransfer}
                disabled={transferLoading}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={confirmTransfer}
                disabled={transferLoading}
                className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-md"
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
                    Transferring...
                  </span>
                ) : (
                  "Confirm Transfer"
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
