


/**
 * LoadingSpinner Component
 * Reusable loading spinner with different sizes
 * 
 * @param {Object} props
 * @param {string} props.size - Size of the spinner: 'sm', 'md', 'lg' (default: 'md')
 * @param {string} props.text - Optional loading text to display
 * @param {string} props.className - Additional CSS classes
 */
export default function LoadingSpinner({ 
  size = 'md', 
  text = '', 
  className = '' 
}) {
  const sizeClasses = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-4',
    lg: 'w-16 h-16 border-4'
  };

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <div 
        className={`${sizeClasses[size]} border-blue-200 border-t-blue-600 rounded-full animate-spin`}
        role="status"
        aria-label="Loading"
      />
      {text && (
        <p className={`${textSizeClasses[size]} font-medium text-gray-600`}>
          {text}
        </p>
      )}
      <span className="sr-only">Loading...</span>
    </div>
  );
}
