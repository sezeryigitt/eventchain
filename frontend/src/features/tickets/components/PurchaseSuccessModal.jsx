import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

/**
 * PurchaseSuccessModal Component
 * Celebratory modal shown after successful ticket purchase
 * Features confetti animation and purchase summary
 */
export default function PurchaseSuccessModal({ 
  isOpen, 
  onClose, 
  purchaseDetails,
  transactionHash,
  eventId 
}) {
  const [confettiPieces, setConfettiPieces] = useState([]);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Generate confetti pieces
      const pieces = Array.from({ length: 80 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 2 + Math.random() * 2,
        rotation: Math.random() * 360,
        color: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'][Math.floor(Math.random() * 6)]
      }));
      setConfettiPieces(pieces);
      
      // Show content after brief delay
      setTimeout(() => setShowContent(true), 200);

      // Auto-close after 8 seconds
      const timer = setTimeout(() => {
        onClose();
      }, 8000);

      return () => clearTimeout(timer);
    } else {
      setShowContent(false);
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const { totalTickets, totalAmount, eventTitle } = purchaseDetails || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Confetti Container */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {confettiPieces.map((piece) => (
          <div
            key={piece.id}
            className="absolute w-2 h-2 rounded-sm animate-confetti-fall"
            style={{
              left: `${piece.left}%`,
              top: '-5%',
              backgroundColor: piece.color,
              animationDelay: `${piece.delay}s`,
              animationDuration: `${piece.duration}s`,
              transform: `rotate(${piece.rotation}deg)`,
            }}
          />
        ))}
      </div>

      {/* Success Modal - Centered with proper max-height */}
      <div 
        className={`relative bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto scrollbar-custom transform transition-all duration-500 my-auto ${
          showContent ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#10b981 #f3f4f6'
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors backdrop-blur-sm"
          aria-label="Close"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Header with gradient */}
        <div className="relative bg-gradient-to-br from-emerald-500 via-green-500 to-teal-500 px-8 py-10 text-center overflow-hidden">
          {/* Animated circles background */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 left-1/4 w-32 h-32 bg-white rounded-full animate-pulse" />
            <div className="absolute bottom-0 right-1/4 w-24 h-24 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.5s' }} />
          </div>

          {/* Success Icon */}
          <div className="relative mb-4 animate-in zoom-in duration-500" style={{ animationDelay: '0.2s' }}>
            <div className="inline-flex items-center justify-center w-24 h-24 bg-white rounded-full shadow-lg">
              <svg className="w-14 h-14 text-emerald-500 animate-in zoom-in duration-700" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ animationDelay: '0.4s' }}>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>

          {/* Success Message */}
          <h2 className="relative text-3xl font-bold text-white mb-2 animate-in slide-in-from-bottom duration-500" style={{ animationDelay: '0.3s' }}>
            🎉 Congratulations!
          </h2>
          <p className="relative text-white/90 text-lg animate-in slide-in-from-bottom duration-500" style={{ animationDelay: '0.4s' }}>
            Your purchase was successful!
          </p>
        </div>

        {/* Content */}
        <div className="px-6 sm:px-8 py-6 space-y-5">
          {/* Purchase Summary */}
          <div className="animate-in slide-in-from-bottom duration-500" style={{ animationDelay: '0.5s' }}>
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 sm:p-5 border-2 border-blue-200">
              <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2 text-base">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Purchase Details
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <span className="text-sm text-gray-600 flex-shrink-0">Event</span>
                  <span className="text-sm font-semibold text-gray-900 text-right break-words">
                    {eventTitle}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Tickets</span>
                  <span className="text-base font-bold text-gray-900">{totalTickets}</span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t-2 border-blue-200">
                  <span className="text-sm font-semibold text-gray-700">Total Paid</span>
                  <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent tabular-nums">
                    {totalAmount} ETH
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Transaction Info */}
          {transactionHash && (
            <div className="animate-in slide-in-from-bottom duration-500" style={{ animationDelay: '0.6s' }}>
              <div className="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-sm">
                    <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-emerald-900 mb-1">Transaction Confirmed</p>
                    <p className="text-xs text-emerald-700 break-all font-mono bg-white/60 px-2 py-1 rounded">
                      {transactionHash.slice(0, 10)}...{transactionHash.slice(-8)}
                    </p>
                    <a
                      href={`https://sepolia.etherscan.io/tx/${transactionHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-emerald-700 hover:text-emerald-900 font-semibold mt-2 inline-flex items-center gap-1 hover:underline"
                    >
                      View on Etherscan
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Info Messages */}
          <div className="space-y-2.5 animate-in slide-in-from-bottom duration-500" style={{ animationDelay: '0.7s' }}>
            <div className="flex items-start gap-3 text-sm text-gray-700 bg-blue-50/50 rounded-lg p-3">
              <svg className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
              <span className="leading-relaxed">Your tickets are now available in <strong>"My Tickets"</strong></span>
            </div>
            <div className="flex items-start gap-3 text-sm text-gray-700 bg-emerald-50/50 rounded-lg p-3">
              <svg className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="leading-relaxed"><strong>QR codes generated</strong> for event entry</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2 animate-in slide-in-from-bottom duration-500" style={{ animationDelay: '0.8s' }}>
            <Link
              to="/mytickets"
              className="flex-1 py-3 px-4 rounded-xl font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl text-center flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
              View My Tickets
            </Link>
            <Link
              to={eventId ? `/events/${eventId}` : '/all-events'}
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-all text-center flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
