import React from 'react'

/**
 * Standardized Loading State Component
 * Types: spinner, skeleton, pulse
 */
export default function LoadingState({ 
  type = 'spinner', 
  message = 'Loading...', 
  size = 'md',
  fullScreen = false 
}) {
  const sizes = {
    sm: 'h-8 w-8',
    md: 'h-16 w-16',
    lg: 'h-24 w-24'
  }

  const Spinner = () => (
    <div className={`flex flex-col items-center justify-center ${fullScreen ? 'min-h-screen' : 'py-20'}`}>
      <div className={`animate-spin rounded-full border-b-4 border-blue-600 ${sizes[size]}`}></div>
      {message && <p className="mt-4 text-gray-600 text-sm">{message}</p>}
    </div>
  )

  const Skeleton = () => (
    <div className="animate-pulse space-y-4 py-8">
      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
      <div className="h-4 bg-gray-200 rounded w-5/6"></div>
    </div>
  )

  const Pulse = () => (
    <div className={`flex items-center justify-center ${fullScreen ? 'min-h-screen' : 'py-20'}`}>
      <div className="flex space-x-2">
        <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
        <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
        <div className="w-3 h-3 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
      </div>
    </div>
  )

  switch (type) {
    case 'skeleton':
      return <Skeleton />
    case 'pulse':
      return <Pulse />
    default:
      return <Spinner />
  }
}
