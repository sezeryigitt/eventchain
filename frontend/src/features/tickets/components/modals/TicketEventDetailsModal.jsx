import React from "react";
import Modal from "../../../../shared/components/ui/Modal";
import ClockIcon from "../../../../shared/components/icons/ClockIcon";
import MapPinIcon from "../../../../shared/components/icons/MapPinIcon";
import { useEthPrice } from '../../hooks/useEthPrice';

/**
 * Modal for displaying event details and ticket information
 */
export default function TicketEventDetailsModal({ 
  open, 
  onClose, 
  event, 
  type,
  count
}) {
  const { ethToUsd } = useEthPrice();
  const isVIP = type.name?.toLowerCase().includes('vip');

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={event?.title || "Event Details"}
    >
      <div className="space-y-4">
        {/* Event Info */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
          <h3 className="font-semibold text-gray-900 mb-2">Event Information</h3>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <ClockIcon className="text-blue-600" />
              <span className="text-gray-700">
                {event?.date 
                  ? new Date(event.date).toLocaleString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric', 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })
                  : 'TBA'}
              </span>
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
                      <BenefitItem icon="★" color="amber" text="Priority entrance and VIP seating" />
                      <BenefitItem icon="★" color="amber" text="Exclusive meet & greet opportunity" />
                      <BenefitItem icon="★" color="amber" text="Complimentary refreshments & premium catering" />
                      <BenefitItem icon="★" color="amber" text="Limited edition merchandise & gift bag" />
                      <BenefitItem icon="★" color="amber" text="Private VIP lounge access" />
                      <BenefitItem icon="★" color="amber" text="Dedicated concierge service" />
                    </>
                  )}
                  {type.name?.toLowerCase().includes('general') && (
                    <>
                      <BenefitItem icon="✓" color="green" text="General admission to the event" />
                      <BenefitItem icon="✓" color="green" text="Access to main event area" />
                      <BenefitItem icon="✓" color="green" text="Standard seating or standing area" />
                    </>
                  )}
                  {!type.name?.toLowerCase().includes('vip') && !type.name?.toLowerCase().includes('general') && (
                    <BenefitItem icon="✓" color="green" text="Admission to the event" />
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
              <strong>Reminder:</strong> Please arrive at least 30 minutes before
              the event starts. Have your QR code ready for scanning at the
              entrance.
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function BenefitItem({ icon, color, text }) {
  const colorClasses = {
    amber: 'text-amber-800',
    green: 'text-gray-600'
  };
  
  const iconColorClasses = {
    amber: 'text-amber-500',
    green: 'text-green-500'
  };

  return (
    <li className={`text-sm ${colorClasses[color]} flex items-start gap-2 ${color === 'amber' ? 'font-medium' : ''}`}>
      <span className={`${iconColorClasses[color]} mt-0.5`}>{icon}</span>
      <span>{text}</span>
    </li>
  );
}
