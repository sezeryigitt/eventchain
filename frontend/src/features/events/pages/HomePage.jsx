import React, { useState, useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import client from '../../../api/client'
import { useCity } from '../../city/context/CityContext'
import { useSearch } from '../../search/context/SearchContext'
import DateRangePicker from '../../search/components/DateRangePicker'
import CategoryFilter from '../../search/components/CategoryFilter'
import LoadingState from '../../../shared/components/ui/LoadingState'
import EmptyState from '../../../shared/components/ui/EmptyState'
import { applyFiltersAndSort } from '../utils/eventFilters'

const STATE_DATA = {
  "STATE:NEW YORK": {
    image: "https://th.bing.com/th/id/R.44dd10dbe679501c83e906b729319281?rik=qni5gmas3cc0LQ&pid=ImgRaw&r=0",
    description: "Experience the city that never sleeps with world-class entertainment. From Broadway shows to Madison Square Garden concerts, NYC offers unforgettable cultural experiences."
  },
  "STATE:CALIFORNIA": {
    image: "https://static1.thetravelimages.com/wordpress/wp-content/uploads/2024/10/shutterstock_2481019791.jpg",
    description: "From iconic Hollywood venues and LA stadiums to the vibrant tech and music scenes of the Bay Area, discover the endless entertainment under the Golden State sun."
  },
  "STATE:ARIZONA": {
    image: "https://azcabinetcompany.com/wp-content/uploads/2022/09/Phoenix-Arizona-USA.jpg",
    description: "Discover stunning desert backdrops for live music and events. Explore everything from major sporting events in Phoenix to unique festivals in the Grand Canyon State."
  },
  "STATE:COLORADO": {
    image: "https://i.pinimg.com/originals/1b/67/d2/1b67d26d6e79d6580862ced2046d06a2.jpg",
    description: "Experience world-class concerts at Red Rocks, explore Denver's thriving arts scene, or catch events in scenic mountain towns. Colorado's live entertainment is as breathtaking as its landscapes."
  },
  "STATE:FLORIDA": {
    image: "https://cdn.gobankingrates.com/wp-content/uploads/2023/11/aerial-skyscrapers-downtown-miama-florida_iStock-1716498889.jpg",
    description: "Soak up the sun and the vibrant nightlife. From massive electronic music festivals in Miami to theme park shows in Orlando, Florida is your ticket to non-stop fun."
  },
  "STATE:ILLINOIS": {
    image: "https://tse3.mm.bing.net/th/id/OIP.ezUJ4meSOZskG_SsA4O3eAHaEK?rs=1&pid=ImgDetMain&o=7&rm=3",
    description: "Immerse yourself in the heart of the Midwest. Catch legendary blues in Chicago, see major league sports, or discover the next big thing in comedy and theater."
  },
  "STATE:LOUISIANA": {
    image: "https://cdn.thecrazytourist.com/wp-content/uploads/2017/11/ccimage-shutterstock_324104720.jpg",
    description: "Let the good times roll with the soulful sounds of jazz in New Orleans. Experience the unique energy of the French Quarter, vibrant festivals, and a rich cultural heritage."
  },
  "STATE:MASSACHUSETTS": {
    image: "https://th.bing.com/th/id/R.8b01df599ecda6b403e7be8635ab6011?rik=YhNosUeNLDAuwQ&pid=ImgRaw&r=0",
    description: "Explore the historic heart of New England. From major concerts and sporting events in Boston to the rich cultural scenes of Cambridge, Massachusetts blends history with modern entertainment."
  },
  "STATE:NEVADA": {
    image: "https://images.squarespace-cdn.com/content/v1/645aae36b4cfe82a5666f6d8/1785bf7d-c192-46ec-b26b-c11ec0ed35fd/shutterstock_2317623461.jpg",
    description: "Experience the entertainment capital of the world. Find blockbuster residency shows, high-energy concerts, and spectacular events 24/7 on the Las Vegas Strip and beyond."
  },
  "STATE:OREGON": {
    image: "https://lp-cms-production.imgix.net/2020-10/AlamyRF_P7MTM9.jpg?auto=format&fit=crop&sharp=10&vib=20&ixlib=react-8.6.4&w=850&q=35&dpr=3",
    description: "Discover Portland's famously unique and eclectic live music scene, indie festivals, and vibrant arts. Oregon offers events as original and creative as the state itself."
  },
  "STATE:PENNSYLVANIA": {
    image: "https://rare-gallery.com/uploads/posts/955561-Pittsburgh-USA-city-cityscape.jpg",
    description: "From historic venues in Philadelphia to major sporting events in Pittsburgh, the Keystone State bridges iconic history with a passionate modern pulse for sports and music."
  },
  "STATE:TEXAS": {
    image: "https://th.bing.com/th/id/R.603afa1d6aa1434458c60b7e6e70d7c3?rik=3lCNmcEib1zFtA&pid=ImgRaw&r=0",
    description: "Everything is bigger in Texas, including the entertainment. Catch massive stadium concerts in Dallas, experience the unique vibe of Austin's live music, or enjoy events in Houston."
  },
  "STATE:WASHINGTON": {
    "image": "https://tse4.mm.bing.net/th/id/OIP.5ZxCOjPK3Q1ma35_XmZefQHaE8?rs=1&pid=ImgDetMain&o=7&rm=3",
    description: "Home to a legendary music history, Washington offers cutting-edge live shows in Seattle, beautiful winery concerts, and a thriving arts scene set against the backdrop of the Pacific Northwest."
  }
}

const CITY_DATA = {
  'New York': {
    image: 'https://media.infrastructureinvestor.com/uploads/2023/11/NYC-Getty.jpg',
    description: 'Experience the city that never sleeps with world-class entertainment. From Broadway shows to Madison Square Garden concerts, NYC offers unforgettable cultural experiences.'
  },
  'Los Angeles': {
    image: 'https://www.explore.com/img/gallery/the-best-itinerary-if-you-only-have-one-day-in-los-angeles/l-intro-1699466577.jpg',
    description: 'Discover the entertainment capital of the world. LA features iconic venues like the Hollywood Bowl, Staples Center, and countless theaters hosting spectacular events.'
  },
  'Chicago': {
    image: 'https://media.routard.com/image/48/2/cc-northave-beach-aerial-8f12beb5-b766-4e2a-9f04-5d211a1732af.1497482.jpg',
    description: 'Enjoy the Windy City\'s vibrant arts scene. Chicago offers world-renowned theaters, music festivals, and cultural events in stunning lakefront venues.'
  },
  'Houston': {
    image: 'https://www.houstonfirst.com/static/media/uploads/press_releases/houston.jpg',
    description: 'Experience Space City\'s diverse entertainment scene. Houston features the Theater District, rodeos, and international festivals celebrating its multicultural heritage.'
  },
  'Miami': {
    image: 'https://www.cuddlynest.com/blog/wp-content/uploads/2022/12/things_to_do_in_miami_featured_image.jpg',
    description: 'Discover the Magic City\'s tropical entertainment paradise. Miami combines beach festivals, Latin music venues, and Art Deco theaters for unique experiences.'
  },
  'San Francisco': {
    image: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=1920&q=80',
    description: 'Explore the Golden Gate City\'s eclectic arts scene. San Francisco offers everything from opera at the War Memorial to indie concerts in the Mission District.'
  },
  'Las Vegas': {
    image: 'https://images.unsplash.com/photo-1605833556294-ea5c7a74f57d?w=1920&q=80',
    description: 'Experience the Entertainment Capital of the World. Vegas features world-class residencies, spectacular shows, and 24/7 entertainment on the famous Strip.'
  },
  'Seattle': {
    image: 'https://uploads.visitseattle.org/2024/02/26114037/VS_base.jpg',
    description: 'Discover the Emerald City\'s thriving music scene. Seattle, birthplace of grunge, offers intimate venues, outdoor festivals, and the iconic Space Needle backdrop.'
  },
  'Boston': {
    image: 'https://wallpapers.com/images/hd/faneuil-hall-boston-massachusetts-l81vqw21h82ebjy6.jpg',
    description: 'Experience the City of Champions\' rich cultural heritage. Boston features historic theaters, symphony halls, and vibrant neighborhoods hosting diverse events.'
  },
  'Austin': {
    image: 'https://senderoconsulting.com/wp-content/uploads/2021/12/ATX-Night-AdobeStock_217495023-scaled.jpeg',
    description: 'Discover the Live Music Capital of the World. Austin hosts SXSW, ACL Festival, and hundreds of live music venues on famous 6th Street.'
  },
  'San Diego': {
    image: 'https://www.gannett-cdn.com/-mm-/fa888cd8ba5934840efa2cd0be4e477c78b2b1d1/c=0-42-2118-1239&r=x1683&c=3200x1680/local/-/media/2016/07/25/Phoenix/Phoenix/636050500824809040-ThinkstockPhotos-516182342.jpg',
    description: 'Experience America\'s Finest City with year-round perfect weather. San Diego offers beach concerts, outdoor festivals, and world-class entertainment venues.'
  },
  'Denver': {
    image: 'https://wallpapers.com/images/hd/university-of-colorado-in-downtown-denver-hfgg2w464zv8n5ex.jpg',
    description: 'Discover the Mile High City\'s vibrant arts and music scene. Denver features Red Rocks Amphitheatre, craft breweries, and mountain-inspired cultural events.'
  },
  'Phoenix': {
    image: 'https://cdn.advantagestorage.net/wp-content/uploads/2022/11/Downtown-Phoenix-Skyline-1200x805.jpg',
    description: 'Explore the Valley of the Sun\'s desert entertainment. Phoenix offers outdoor concerts, sports events, and cultural festivals in stunning Sonoran Desert settings.'
  },
  'Philadelphia': {
    image: 'https://cdn.prod.website-files.com/655208e6bed0284badfbb34a/6721192f546c063423213434_Philadelphia_img.jpg',
    description: 'Experience the City of Brotherly Love\'s rich history and culture. Philadelphia features historic theaters, music venues, and vibrant arts districts.'
  },
  'Dallas': {
    image: 'https://cdn.britannica.com/31/94331-050-4B1F71C2/Skyline-Dallas-Texas.jpg',
    description: 'Discover Big D\'s modern entertainment scene. Dallas offers world-class performing arts, sports venues, and diverse cultural events in the heart of Texas.'
  },
  'Portland': {
    image: 'https://content.r9cdn.net/rimg/dimg/f9/84/d494b0b4-city-27946-177826a548a.jpg?width=1366&height=768&xhint=2566&yhint=1259&crop=true',
    description: 'Explore the City of Roses\' creative spirit. Portland features indie music venues, craft culture, and unique outdoor entertainment in the Pacific Northwest.'
  },
  'New Orleans': {
    image: 'https://www.travelthefoodforthesoul.com/wp-content/uploads/2020/04/The-Ultimate-Guide-To-New-Orleans.jpg',
    description: 'Experience The Big Easy\'s legendary music and culture. New Orleans offers jazz clubs, Mardi Gras celebrations, and world-famous festivals year-round.'
  },
  'Orlando': {
    image: 'https://www.usatipps.de/wp-content/uploads/2019/12/orlando-lake-eola-park.jpg',
    description: 'Discover the Theme Park Capital\'s entertainment beyond the parks. Orlando features concerts, theater shows, and diverse cultural events for all ages.'
  },
  'San Jose': {
    image: 'https://tse3.mm.bing.net/th/id/OIP.ZKvrGF3Wgb3P9CGGqmiV3QHaEO?rs=1&pid=ImgDetMain&o=7&rm=3',
    description: 'Experience the heart of Silicon Valley\'s tech-meets-culture scene. San Jose offers innovative venues, diverse festivals, and world-class performing arts.'
  },
  'Sacramento': {
    image: 'https://www.amtrakvacations.com.au/sites/amtrak/files/styles/hero/public/media/images/aerial-of-sacramento-city-view_web_1117858901_copy.jpg?h=1f2056e6&itok=hyfGmWV8',
    description: 'Discover California\'s capital city\'s vibrant arts scene. Sacramento features historic theaters, farm-to-fork festivals, and riverside entertainment venues.'
  },
  'Santa Clara': {
    image: 'https://tse3.mm.bing.net/th/id/OIP.h-w0eaHLYQLYU5ROh5ARdAHaEK?rs=1&pid=ImgDetMain&o=7&rm=3',
    description: 'Home to Levi\'s Stadium and Silicon Valley innovation. Santa Clara offers major sports events, tech conferences, and Bay Area entertainment.'
  },
  'San Antonio': {
    image: 'https://journeyable.org/wp-content/uploads/2023/12/Downtown-San-Antonio-Texas-Skyline.jpg',
    description: 'Experience the Alamo City\'s rich Tex-Mex culture. San Antonio features the River Walk, historic missions, and vibrant festivals celebrating its heritage.'
  },
  'Brooklyn': {
    image: 'https://a.travel-assets.com/findyours-php/viewfinder/images/res70/252000/252637-Downtown-Brooklyn.jpg?impolicy=fcrop&w=1040&h=580&q=mediumHigh',
    description: 'Discover NYC\'s coolest borough\'s thriving arts scene. Brooklyn offers indie venues, rooftop concerts, and cutting-edge cultural events.'
  },
  'Bronx': {
    image: 'https://www.travelsafe-abroad.com/wp-content/uploads/iStock-1365470021.jpg',
    description: 'Experience the birthplace of hip-hop culture. The Bronx features Yankee Stadium, vibrant street art, and authentic urban entertainment.'
  },
  'Jacksonville': {
    image: 'https://www.travelandleisure.com/thmb/1n4QGNwvImSKn4MiJgCfqy7FISc=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/jacksonville-florida_EASTLIVE0223-6e18371889d94b0787e5a49ba48922d2.jpg',
    description: 'Discover Florida\'s River City\'s coastal entertainment. Jacksonville offers beach concerts, NFL games, and Southern hospitality with coastal charm.'
  },
  'Scottsdale': {
    image: 'https://www.redfin.com/blog/wp-content/uploads/2023/04/GettyImages-1402212962.jpg',
    description: 'Experience Arizona\'s desert oasis of luxury and culture. Scottsdale features world-class golf, art galleries, and upscale entertainment venues.'
  },
  'Glendale': {
    image: 'https://a.travel-assets.com/findyours-php/viewfinder/images/res70/478000/478906-Westgate-Entertainment-District.jpg',
    description: 'Home to State Farm Stadium and major events. Glendale offers NFL games, concerts, and entertainment in the Phoenix metro area.'
  },
  'Tempe': {
    image: 'https://tse2.mm.bing.net/th/id/OIP.XTebxtrVGPKr4InGaey6SQHaEk?rs=1&pid=ImgDetMain&o=7&rm=3',
    description: 'Experience Arizona State University\'s vibrant college town. Tempe features Mill Avenue entertainment, desert festivals, and youthful energy.'
  },
  'Baton Rouge': {
    image: 'https://www.louisiane-tourisme.fr/wp-content/uploads/2022/07/vue-aerienne-baton-rouge.jpg',
    description: 'Discover Louisiana\'s capital city\'s Cajun culture. Baton Rouge offers LSU football, riverfront festivals, and authentic Southern entertainment.'
  },
  'Pittsburgh': {
    image: 'https://www.tripsavvy.com/thmb/H00F9QPjccIa-uWI0-ignUFCrq0=/2311x1297/filters:fill(auto,1)/aerial-pittsburgh-skyline-1127453938-dee5adc2bea14acbb3398ea347224097.jpg',
    description: 'Experience the Steel City\'s renaissance. Pittsburgh features world-class museums, sports venues, and a thriving arts and music scene.'
  },
  'Eugene': {
    image: 'https://th.bing.com/th/id/R.de066212ab5cfd78617dd9ffb247fcaf?rik=X96ZiH%2bSbgPAGA&pid=ImgRaw&r=0',
    description: 'Discover Track Town USA\'s outdoor spirit. Eugene offers University of Oregon sports, craft breweries, and Pacific Northwest natural beauty.'
  },
  'Boulder': {
    image: 'https://s3.us-east-1.amazonaws.com/bt-prod-img/place/BoulderCity-Nevada.jpg',
    description: 'Experience Colorado\'s mountain town culture. Boulder features outdoor concerts, university events, and stunning Rocky Mountain backdrop.'
  },
  'Aspen': {
    image: 'https://a.travel-assets.com/findyours-php/viewfinder/images/res70/138000/138113-Aspen-Mountain.jpg',
    description: 'Discover world-class ski resort entertainment. Aspen offers luxury events, film festivals, and year-round mountain culture.'
  },
  'Foxborough': {
    image: 'https://cdn.thecrazytourist.com/wp-content/uploads/2023/04/ccimage-Congregational_Church2C_Foxborough_MA.jpg',
    description: 'Home to Gillette Stadium and the Patriots. Foxborough features NFL games, concerts, and major sporting events near Boston.'
  },
  'Arlington': {
    image: 'https://tse3.mm.bing.net/th/id/OIP.g6SDIA9_NRcQQfIIb0b_0gHaEO?rs=1&pid=ImgDetMain&o=7&rm=3',
    description: 'Experience Texas sports and entertainment hub. Arlington features AT&T Stadium, Globe Life Field, and Six Flags theme park.'
  },
  'Key West': {
    image: 'https://www.travelandleisure.com/thmb/JlXeVBbBZvHzQPgN_L4qGe6DMAA=/1500x0/filters:no_upscale():max_bytes(150000):strip_icc()/key-west-florida-KEYWEST0420-2ec51d7b5a0f4c3a9e6b32e4c7c0c7c2.jpg',
    description: 'Discover Florida\'s tropical paradise at the southernmost point in the USA. Key West offers vibrant sunset celebrations, live music on Duval Street, and unique island entertainment.'
  },
  'East Rutherford': {
    image: 'https://businessviewmagazine.com/wp-content/uploads/2023/10/Rutherford-NJ-RutherfordDiningOut_PhotoCredit_Sami-Abuoud.jpg',
    description: 'Discover Florida\'s tropical paradise at the southernmost point in the USA. Key West offers vibrant sunset celebrations, live music on Duval Street, and unique island entertainment.'
  }
};

const MAIN_CATEGORIES = {
  'all': 'All Events',
  'Concert': 'Concerts',
  'Theater': 'Theater',
  'Sports': 'Sports',
  'Festival': 'Festival',
  'Stand-up': 'Stand-up',
  'Cinema': 'Cinema'
}

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [isBackendStarting, setIsBackendStarting] = useState(false)
  const [retryCount, setRetryCount] = useState(0)
  const [mainCategory, setMainCategory] = useState('all')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [categories, setCategories] = useState([])
  const [dateFilter, setDateFilter] = useState('all')
  const [customDateStart, setCustomDateStart] = useState('')
  const [customDateEnd, setCustomDateEnd] = useState('')
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [showSubcategoryMenu, setShowSubcategoryMenu] = useState(false)
  const [sortBy, setSortBy] = useState('date') // date, price-asc, price-desc, popular
  const [viewMode, setViewMode] = useState('grid')
  const [showMobileFilters, setShowMobileFilters] = useState(false)
  const { selectedCity, changeCity } = useCity()
  const { searchQuery } = useSearch()

  useEffect(() => {
    const categoryParam = searchParams.get('category')
    if (categoryParam && MAIN_CATEGORIES[categoryParam]) {
      setMainCategory(categoryParam)
      setSelectedCategory('all')
      setSearchParams({})
    }
  }, [searchParams, setSearchParams])

  const filteredAndSortedEvents = React.useMemo(() => {
    return applyFiltersAndSort(events, {
      searchQuery,
      mainCategory,
      selectedCategory,
      dateFilter,
      customDateStart,
      customDateEnd,
      sortBy
    })
  }, [events, mainCategory, selectedCategory, dateFilter, customDateStart, customDateEnd, sortBy, searchQuery])

  const formatEventDate = React.useCallback((value) => {
    if (!value) return '-'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return '-'
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }, [])

  const formatEventTime = React.useCallback((value) => {
    if (!value) return '-'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return '-'
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }, [])

  const clearAllFilters = React.useCallback(() => {
    setMainCategory('all')
    setSelectedCategory('all')
    setDateFilter('all')
    setCustomDateStart('')
    setCustomDateEnd('')
    setSortBy('date')
  }, [])

  const hasActiveFilters = mainCategory !== 'all' || selectedCategory !== 'all' || dateFilter !== 'all' || sortBy !== 'date'
  useEffect(() => {
    if (selectedCity) {
      loadEvents(selectedCity)
    } else {
      setLoading(false)
    }
  }, [selectedCity])

  useEffect(() => {
    const subcategoryMap = {
      'Concert': ['Pop', 'Rock', 'Jazz', 'Classical', 'Folk', 'Traditional', 'World Music', 'Electronic', 'Hip Hop', 'R&B', 'Country', 'Blues'],
      'Cinema': ['Film Festival', 'Horror', 'Documentary', 'Animation', 'Sci-Fi', 'Short Films', 'Independent', 'Action', 'Comedy', 'Drama', 'Thriller'],
      'Theater': ['Drama', 'Comedy', 'Musical', 'Opera', 'Ballet', 'Broadway'],
      'Sports': ['Football', 'Basketball', 'Baseball', 'Hockey', 'Soccer', 'Tennis', 'Golf', 'Racing', 'MMA', 'Boxing'],
      'Festival': ['Music', 'Rock', 'Electronic', 'World Music', 'Food', 'Art', 'Cultural', 'Film'],
      'Stand-up': ['Comedy', 'Improv'],
      'all': []
    }
    
    if (mainCategory === 'all') {
      setCategories([])
    } else {
      setCategories(subcategoryMap[mainCategory] || [])
    }
  }, [mainCategory])

  useEffect(() => {
    setSelectedCategory('all')
  }, [mainCategory])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showSubcategoryMenu && !event.target.closest('.subcategory-dropdown')) {
        setShowSubcategoryMenu(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showSubcategoryMenu])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showDatePicker && !event.target.closest('.date-picker-container')) {
        setShowDatePicker(false)
      }
    }
    
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showDatePicker])

  // Backend retry event listener
  useEffect(() => {
    const handleBackendRetry = (event) => {
      const { retryCount: currentRetry, maxRetries } = event.detail
      setIsBackendStarting(true)
      setRetryCount(currentRetry)
      console.log(`🔄 UI güncellendi: Deneme ${currentRetry}/${maxRetries}`)
    }

    const handleBackendReady = () => {
      setIsBackendStarting(false)
      setRetryCount(0)
      setLoading(false)
      console.log('✅ Backend hazır!')
    }

    const handleBackendFailed = () => {
      setIsBackendStarting(false)
      setRetryCount(0)
      console.error('❌ Backend başlatılamadı')
    }

    window.addEventListener('backend-retry', handleBackendRetry)
    window.addEventListener('backend-ready', handleBackendReady)
    window.addEventListener('backend-failed', handleBackendFailed)

    return () => {
      window.removeEventListener('backend-retry', handleBackendRetry)
      window.removeEventListener('backend-ready', handleBackendReady)
      window.removeEventListener('backend-failed', handleBackendFailed)
    }
  }, [])

  const loadEvents = async (city) => {
    try {
      setLoading(true)
      
      // Check if this is potentially a cold start (first request)
      const isFirstRequest = events.length === 0
      if (isFirstRequest) {
        console.log('🔵 İlk yükleme başlatılıyor... (Cold start olasılığı var)')
      }
      
      const response = await client.get('/api/events', {
        params: { city }
      })
      
      setEvents(response.data || [])
      setIsBackendStarting(false)
      setRetryCount(0)
      
      console.log(`✅ ${response.data?.length || 0} event yüklendi`)
    } catch (error) {
      console.error('Failed to load events:', error)
      
      // Check if this is a cold start error
      const isColdStartError = 
        error.code === 'ECONNABORTED' || 
        error.code === 'ERR_NETWORK' ||
        !error.response ||
        (error.response && error.response.status >= 500)
      
      if (isColdStartError) {
        console.warn('⚠️ Cold start algılandı, retry mekanizması devrede...')
        setIsBackendStarting(true)
        // Retry mekanizması otomatik çalışacak (axios interceptor)
      }
      
      // If city is invalid, clear it and show city selection modal
      if (error.response?.status === 400 && error.response?.data?.error === 'invalid_city_parameter') {
        localStorage.removeItem('selectedCity')
        localStorage.removeItem('citySelectionTime')
        window.location.reload()
      }

      setEvents([])
    } finally {
      // Only set loading to false if backend is not starting
      // (if backend is starting, keep loading state active)
      if (!isBackendStarting) {
        setLoading(false)
      }
    }
  }

  const isStateSelection = selectedCity?.startsWith('STATE:')
  
  const { displayData, displayName } = useMemo(() => {
    if (!selectedCity) {
      return {
        displayData: CITY_DATA['New York'],
        displayName: 'New York'
      }
    }
    
    if (isStateSelection) {
      const stateNamePart = selectedCity.split(',')[0].trim().toUpperCase()
      const stateName = stateNamePart.substring(6)
      
      const data = STATE_DATA[stateNamePart] || CITY_DATA['New York']
      
      return {
        displayData: data,
        displayName: stateName
      }
    } else {
      const cityName = selectedCity.split(',')[0].trim()
      return {
        displayData: CITY_DATA[cityName] || CITY_DATA['New York'],
        displayName: cityName
      }
    }
  }, [selectedCity, isStateSelection])
  
  const cityNameOnly = displayName
  const cityData = displayData

  if (!selectedCity) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="w-24 h-24 bg-gradient-to-br from-green-100 to-emerald-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h3 className="text-3xl font-bold text-gray-900 mb-3">Welcome to EventChain</h3>
          <p className="text-gray-600 mb-8 text-lg">Start exploring events by selecting your city. No wallet connection required to browse!</p>
          <button
            onClick={changeCity}
            className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-xl font-semibold text-base shadow-lg hover:shadow-xl transition-all flex items-center gap-3 mx-auto"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0L6.343 16.657a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Select Your City</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-200">
      <div className="relative">
      <div className="relative h-[400px] sm:h-[450px] md:h-[500px] overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={cityData.image} 
            alt={selectedCity}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/70"></div>
        </div>

        <div className="relative h-full flex items-center">
          <div className="w-full px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center gap-2 text-white/80 text-xs sm:text-sm mb-4 sm:mb-6">
              <Link to="/" className="hover:text-white transition-colors">Home</Link>
              <span>/</span>
              <button
                onClick={changeCity}
                className="text-white font-medium hover:text-white/80 transition-colors underline decoration-dotted underline-offset-4 cursor-pointer"
              >
                {cityNameOnly}
              </button>
              <span>/</span>
              <span className="text-white font-medium">{isStateSelection ? 'All Events' : 'Events'}</span>
            </nav>

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold text-white mb-4 sm:mb-6 tracking-tight leading-tight">
              {cityNameOnly.toUpperCase()} - {isStateSelection ? 'ALL EVENTS' : 'EVENTS'}
            </h1>

            <p className="text-sm sm:text-base md:text-lg lg:text-xl text-white/90 max-w-3xl leading-relaxed mb-6 sm:mb-8">
              {cityData.description}
            </p>

            <div className="flex flex-wrap gap-3 sm:gap-6 text-white items-center">
              <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 sm:py-2.5 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20">
                <svg className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <div>
                  <div className="text-xs sm:text-sm font-bold">Blockchain Secured</div>
                  <div className="text-xs text-white/80 hidden sm:block">Verified & Immutable Tickets</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border-b border-gray-200 sticky top-16 z-[45]">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between py-3 gap-3 sm:gap-0">
            <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
              <button
                onClick={() => setShowMobileFilters(!showMobileFilters)}
                className="lg:hidden flex items-center gap-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-all flex-shrink-0 min-h-[44px] min-w-[44px]"
                aria-label="Toggle filters"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                </svg>
                <span className="hidden xs:inline">Filters</span>
              </button>
              
              <div className="flex-1 sm:flex-none">
                <p className="text-xs sm:text-sm text-gray-700">
                  <span className="font-semibold text-gray-900">{filteredAndSortedEvents.length}</span> events
                  {searchQuery && <span className="text-gray-600 ml-1 hidden sm:inline">for "{searchQuery}"</span>}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="flex-1 sm:flex-none px-3 py-3 border border-gray-300 rounded-lg text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all cursor-pointer min-h-[44px]"
                aria-label="Sort events"
              >
                <option value="popular">Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="date-asc">Date: Low to High</option>
                <option value="date-desc">Date: High to Low</option>
              </select>

              <div className="hidden md:flex items-center bg-gray-100 rounded-lg p-0.5">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2.5 rounded transition-all min-h-[44px] min-w-[44px] flex items-center justify-center ${
                    viewMode === 'grid' 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                  aria-label="Grid view"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2.5 rounded transition-all min-h-[44px] min-w-[44px] flex items-center justify-center ${
                    viewMode === 'list' 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                  aria-label="List view"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
              </div>

            </div>
          </div>
        </div>
      </div>
      </div>

      <div className="w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="flex gap-4 lg:gap-6">
          <aside className={`
            fixed inset-y-0 left-0 z-50 w-[280px] sm:w-80 bg-white shadow-2xl transform transition-transform duration-300 lg:relative lg:z-auto lg:w-1/4 lg:shadow-none lg:transform-none lg:block
            ${
              showMobileFilters
                ? 'translate-x-0'
                : '-translate-x-full lg:translate-x-0'
            }
          `}>
            <div className="h-full overflow-y-auto p-6 space-y-6">
              <div className="flex items-center justify-between lg:hidden mb-4">
                <h2 className="text-lg font-bold text-gray-900">FILTERS</h2>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="p-3 rounded-lg hover:bg-gray-100 min-h-[44px] min-w-[44px] flex items-center justify-center"
                  aria-label="Close filters"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="hidden lg:flex items-center justify-between pb-4 border-b border-gray-200">
                <h2 className="text-lg font-bold text-gray-900 uppercase tracking-wide">Filters</h2>
                {hasActiveFilters && (
                  <button
                    onClick={clearAllFilters}
                    className="text-xs text-red-600 hover:text-red-700 font-medium px-3 py-2 min-h-[44px] hover:bg-red-50 rounded-lg transition-colors"
                  >
                    Clear All
                  </button>
                )}
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Date</h3>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      checked={dateFilter === 'all'}
                      onChange={() => {
                        setDateFilter('all')
                        setCustomDateStart('')
                        setCustomDateEnd('')
                      }}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">All Dates</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      checked={dateFilter === 'today'}
                      onChange={() => {
                        setDateFilter('today')
                        setCustomDateStart('')
                        setCustomDateEnd('')
                      }}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">Today</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      checked={dateFilter === 'weekend'}
                      onChange={() => {
                        setDateFilter('weekend')
                        setCustomDateStart('')
                        setCustomDateEnd('')
                      }}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">This Weekend</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      checked={dateFilter === 'month'}
                      onChange={() => {
                        setDateFilter('month')
                        setCustomDateStart('')
                        setCustomDateEnd('')
                      }}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">This Month</span>
                  </label>
                  
                  <div className="pt-2 relative date-picker-container">
                    <button
                      onClick={() => setShowDatePicker(!showDatePicker)}
                      className={`w-full flex items-center justify-center gap-2 px-3 py-3 rounded-lg text-sm font-medium transition-all min-h-[44px] ${
                        dateFilter === 'custom'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                      aria-label="Pick custom date range"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {customDateStart && customDateEnd && dateFilter === 'custom'
                        ? `${new Date(customDateStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(customDateEnd).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                        : 'Pick Date Range'
                      }
                    </button>
                    {showDatePicker && (
                      <div className="mt-2">
                        <DateRangePicker
                          isOpen={true}
                          onClose={() => setShowDatePicker(false)}
                          onApply={(start, end) => {
                            setCustomDateStart(start)
                            setCustomDateEnd(end)
                            setDateFilter('custom')
                            setShowDatePicker(false)
                          }}
                          initialStart={customDateStart}
                          initialEnd={customDateEnd}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-6 border-t border-gray-200">
                <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Category</h3>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      checked={mainCategory === 'all'}
                      onChange={() => setMainCategory('all')}
                      className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">All Events</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      checked={mainCategory === 'Concert'}
                      onChange={() => setMainCategory('Concert')}
                      className="w-4 h-4 text-purple-600 focus:ring-purple-500"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">🎵 Music</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      checked={mainCategory === 'Theater'}
                      onChange={() => setMainCategory('Theater')}
                      className="w-4 h-4 text-pink-600 focus:ring-pink-500"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">🎭 Theater</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      checked={mainCategory === 'Sports'}
                      onChange={() => setMainCategory('Sports')}
                      className="w-4 h-4 text-green-600 focus:ring-green-500"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">⚽ Sports</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      checked={mainCategory === 'Festival'}
                      onChange={() => setMainCategory('Festival')}
                      className="w-4 h-4 text-orange-600 focus:ring-orange-500"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">🎪 Festival</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      checked={mainCategory === 'Stand-up'}
                      onChange={() => setMainCategory('Stand-up')}
                      className="w-4 h-4 text-yellow-600 focus:ring-yellow-500"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">😄 Comedy</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer group">
                    <input
                      type="radio"
                      checked={mainCategory === 'Cinema'}
                      onChange={() => setMainCategory('Cinema')}
                      className="w-4 h-4 text-red-600 focus:ring-red-500"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-gray-900">🎬 Cinema</span>
                  </label>
                </div>
              </div>

              {categories.length > 0 && mainCategory !== 'all' && (
                <div className="space-y-3 pt-6 border-t border-gray-200">
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Genre</h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <input
                        type="radio"
                        checked={selectedCategory === 'all'}
                        onChange={() => setSelectedCategory('all')}
                        className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700 group-hover:text-gray-900">All {MAIN_CATEGORIES[mainCategory]}</span>
                    </label>
                    {categories.map(cat => (
                      <label key={cat} className="flex items-center gap-2 cursor-pointer group">
                        <input
                          type="radio"
                          checked={selectedCategory === cat}
                          onChange={() => setSelectedCategory(cat)}
                          className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700 group-hover:text-gray-900">{cat}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </aside>

          {showMobileFilters && (
            <div
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={() => setShowMobileFilters(false)}
            />
          )}

          <div className="flex-1 lg:w-3/4 min-w-0">
        {loading ? (
          <LoadingState 
            message={isBackendStarting ? "Starting backend server, please wait..." : "Loading events..."}
            subMessage={isBackendStarting && retryCount > 0 ? `Attempt ${retryCount}/3...` : ''}
            isBackendStarting={isBackendStarting}
            fullScreen={true}
          />
        ) : filteredAndSortedEvents.length === 0 ? (
          <EmptyState
            type="no-results"
            title="No Events Found"
            message={`We couldn't find any events matching your filters in ${selectedCity}. Try adjusting your search criteria or explore other categories.`}
            action={hasActiveFilters ? clearAllFilters : null}
            actionLabel="Clear All Filters"
            secondaryAction={changeCity}
            secondaryActionLabel="Change City"
          />
        ) : (
          <div className={`grid ${viewMode === 'list' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'} gap-4 sm:gap-5 lg:gap-6`}>
            {filteredAndSortedEvents.slice(0, 12).map((event, index) => {
              const minPrice = event.min_price || event.ticket_price || null
              const priceDisplay = minPrice ? `From ${minPrice} ETH` : 'Price TBA'
              const priceUsd = minPrice ? new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumFractionDigits: 0
              }).format(parseFloat(minPrice) * 3200) : null
              
              return (
              <Link
                key={event.id || event._id}
                to={`/events/${event.id || event._id}`}
                className={`group bg-white/80 backdrop-blur border border-white/60 rounded-2xl sm:rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 ${viewMode === 'list' ? 'md:flex md:items-stretch' : ''}`}
                style={{ overflow: 'visible' }}
              >
                <div className={`relative overflow-hidden rounded-t-2xl sm:rounded-t-3xl ${viewMode === 'list' ? 'md:w-72 md:h-56 md:flex-shrink-0 md:rounded-l-3xl md:rounded-tr-none' : 'h-48 sm:h-56'}`}>
                  <img
                    src={event.ticket_image_url || 'https://placehold.co/600x400/2563EB/FFFFFF?text=Event'}
                    alt={event.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : "auto"}
                    width="600"
                    height="400"
                    srcSet={event.ticket_image_url ? `${event.ticket_image_url} 600w, ${event.ticket_image_url} 400w` : undefined}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
                  />
                  {/* Blockchain Badge */}
                  <div className="absolute top-2 sm:top-3 right-2 sm:right-3 flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 sm:py-1.5 bg-emerald-500/90 backdrop-blur-sm rounded-full shadow-lg">
                    <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    <span className="text-xs font-bold text-white">Verified</span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 sm:p-4 text-white">
                    <p className="text-xs sm:text-sm font-semibold uppercase tracking-wide mb-1">{event.category || 'Event'}</p>
                    <h3 className="text-base sm:text-xl font-bold leading-tight line-clamp-2">{event.title}</h3>
                  </div>
                </div>
                <div className={`p-4 sm:p-6 space-y-2 sm:space-y-3 ${viewMode === 'list' ? 'md:flex-1' : ''}`}>
                  <div className="flex items-center gap-2 text-gray-700 text-xs sm:text-sm">
                    <svg className="w-4 h-4 flex-shrink-0 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-medium truncate">{formatEventDate(event.date)} · {formatEventTime(event.date)}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700 text-xs sm:text-sm">
                    <svg className="w-4 h-4 flex-shrink-0 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="line-clamp-1 min-w-0">{event.venue || 'TBA'}</span>
                  </div>
                  <div className="pt-2 border-t border-gray-200">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 flex-shrink-0 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                      </svg>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <span className={`font-bold text-sm ${
                            minPrice ? 'bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent' : 'text-gray-600'
                          }`}>{priceDisplay}</span>
                          <div className="relative group/tooltip">
                            <button
                              type="button"
                              className="inline-flex items-center justify-center w-4 h-4 rounded-full text-gray-400 hover:text-gray-600 focus:outline-none transition-colors"
                              aria-label="Why ETH?"
                            >
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10"></circle>
                                <line x1="12" y1="16" x2="12" y2="12"></line>
                                <circle cx="12" cy="8" r="0.5" fill="currentColor"></circle>
                              </svg>
                            </button>
                            <div
                              role="tooltip"
                              className="fixed z-[9999] w-64 p-3 rounded-lg bg-gray-900 text-white text-xs leading-relaxed shadow-2xl opacity-0 invisible transition-opacity duration-200 group-hover/tooltip:opacity-100 group-hover/tooltip:visible pointer-events-none"
                              style={{
                                left: '50%',
                                top: '50%',
                                transform: 'translate(-50%, -50%)',
                                maxWidth: 'calc(100vw - 2rem)'
                              }}
                            >
                              <p className="text-left">
                                EventChain secures your tickets on the blockchain. Payments are made in Ethereum (ETH) via your MetaMask wallet. The displayed $ price is an estimate based on the current exchange rate.
                              </p>
                            </div>
                          </div>
                        </div>
                        {priceUsd && (
                          <span className="text-xs text-gray-600">≈ {priceUsd}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
              )
            })}
          </div>
        )}
          </div>
        </div>
      </div>
    </div>
  )
}
