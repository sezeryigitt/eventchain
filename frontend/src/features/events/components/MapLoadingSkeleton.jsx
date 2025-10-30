/**
 * MapLoadingSkeleton Component
 * Loading skeleton for EventMap component
 * Displays a placeholder while the map is being lazy loaded
 */
export default function MapLoadingSkeleton() {
  return (
    <div className="w-full h-[500px] sm:h-[550px] md:h-[600px] lg:h-[700px] xl:h-[800px] bg-gray-100 rounded-lg overflow-hidden relative animate-pulse">
      {/* Map placeholder */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200"></div>
      
      {/* Skeleton markers */}
      <div className="absolute top-1/4 left-1/3 w-10 h-10 bg-purple-300 rounded-full opacity-60"></div>
      <div className="absolute top-1/2 left-1/2 w-10 h-10 bg-blue-300 rounded-full opacity-60"></div>
      <div className="absolute top-2/3 left-2/3 w-10 h-10 bg-green-300 rounded-full opacity-60"></div>
      <div className="absolute top-1/3 right-1/4 w-10 h-10 bg-orange-300 rounded-full opacity-60"></div>
      
      {/* Loading text */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
          <p className="text-gray-600 font-medium">Loading map...</p>
        </div>
      </div>
      
      {/* Skeleton controls */}
      <div className="absolute top-4 right-4 space-y-2">
        <div className="w-10 h-10 bg-white rounded shadow-md opacity-60"></div>
        <div className="w-10 h-10 bg-white rounded shadow-md opacity-60"></div>
      </div>
    </div>
  );
}
