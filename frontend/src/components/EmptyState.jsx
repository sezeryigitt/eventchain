import React from 'react'
import Button from './Button'

/**
 * Standardized Empty State Component
 * Types: no-results, no-wallet, no-tickets, error
 */
export default function EmptyState({ 
  type = 'no-results',
  title,
  message,
  icon,
  action,
  actionLabel,
  secondaryAction,
  secondaryActionLabel
}) {
  const defaultConfigs = {
    'no-results': {
      icon: (
        <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      title: 'No Results Found',
      message: 'Try adjusting your search or filters to find what you\'re looking for.'
    },
    'no-wallet': {
      icon: (
        <svg className="w-16 h-16 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      title: 'Connect Your Wallet',
      message: 'Please connect your wallet to view your tickets and make purchases.'
    },
    'no-tickets': {
      icon: (
        <svg className="w-16 h-16 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
        </svg>
      ),
      title: 'No Tickets Yet',
      message: 'You haven\'t purchased any tickets yet. Start exploring events!'
    },
    'error': {
      icon: (
        <svg className="w-16 h-16 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
      title: 'Something Went Wrong',
      message: 'We encountered an error. Please try again later.'
    }
  }

  const config = defaultConfigs[type] || defaultConfigs['no-results']
  const displayIcon = icon || config.icon
  const displayTitle = title || config.title
  const displayMessage = message || config.message

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-6 shadow-inner">
        {displayIcon}
      </div>
      
      <h3 className="text-2xl font-bold text-gray-900 mb-3 text-center">
        {displayTitle}
      </h3>
      
      <p className="text-gray-600 mb-8 leading-relaxed text-center max-w-md">
        {displayMessage}
      </p>
      
      {(action || secondaryAction) && (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          {action && (
            <Button onClick={action} variant="primary" size="lg">
              {actionLabel || 'Take Action'}
            </Button>
          )}
          {secondaryAction && (
            <Button onClick={secondaryAction} variant="secondary" size="lg">
              {secondaryActionLabel || 'Go Back'}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
