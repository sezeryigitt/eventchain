# Design Document

## Overview

Bu tasarım, mevcut etkinlik filtreleme çubuğunu geliştirerek kullanıcılara daha kapsamlı ve kullanıcı dostu bir filtreleme deneyimi sunar. Şehir seçimi sayfa başlığının yanına taşınacak, tarih bazlı filtreleme (Tüm Tarihler, Bu Hafta Sonu, Bu Ay) eklenecek ve alt kategori desteği için altyapı hazırlanacaktır. Tasarım, mevcut MongoDB şeması ve API yapısını kullanarak performanslı ve responsive bir çözüm sağlar.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Events Page Header                       │
│  ┌──────────────────────┐  ┌──────────────────────────┐    │
│  │   Page Title         │  │   City Selector          │    │
│  │   "All Events"       │  │   [Dropdown: İstanbul ▼] │    │
│  └──────────────────────┘  └──────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    Enhanced Filter Bar                       │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │  Search  │ │ Category │ │SubCategory│ │Date Range│      │
│  │  [Input] │ │[Dropdown]│ │[Dropdown] │ │[Dropdown]│      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
│                                                              │
│  Active Filters: [📍 İstanbul ×] [🏷️ Konser ×] [📅 Bu Ay ×]│
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                      Events Grid                             │
│  [Event Card] [Event Card] [Event Card] [Event Card]        │
└─────────────────────────────────────────────────────────────┘
```

### Component Architecture

```
Events.jsx
├── Header Section (Yeni)
│   ├── Page Title
│   └── Prominent City Selector
│       ├── Dropdown with Icons
│       ├── Current City Display
│       └── City Change Handler
│
├── Enhanced Filter Bar
│   ├── Search Input (Mevcut)
│   ├── Category Dropdown (Mevcut)
│   ├── Subcategory Dropdown (Yeni)
│   │   ├── Dynamic Options based on Category
│   │   └── Auto-reset on Category Change
│   └── Date Range Filter (Yeni)
│       ├── All Dates
│       ├── This Weekend
│       └── This Month
│
├── Active Filters Display (Geliştirilmiş)
│   ├── City Badge
│   ├── Category Badge
│   ├── Subcategory Badge
│   ├── Date Range Badge
│   └── Clear All Button
│
└── Events Grid (Mevcut)
    └── Filtered Events
```

## Components and Interfaces

### 1. Prominent City Selector Component

#### Design Specifications

```jsx
const ProminentCitySelector = ({ 
  selectedCity, 
  cities, 
  onCityChange, 
  loading 
}) => {
  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-2xl shadow-lg">
        <svg className="w-6 h-6" /* Location Icon */>
        <select
          value={selectedCity}
          onChange={(e) => onCityChange(e.target.value)}
          className="bg-transparent border-none text-white font-bold text-lg cursor-pointer focus:outline-none"
          disabled={loading}
        >
          <option value="all">Tüm Şehirler</option>
          {cities.map(city => (
            <option key={city} value={city}>{city}</option>
          ))}
        </select>
        <svg className="w-5 h-5" /* Chevron Down Icon */>
      </div>
    </div>
  );
};
```

#### Positioning
- Sayfa başlığının sağ tarafında, aynı hizada
- Desktop: Başlık ile aynı satırda
- Mobile: Başlığın hemen altında, tam genişlik
- Z-index yüksek tutularak her zaman görünür

### 2. Date Range Filter Component

#### Date Calculation Logic

```javascript
const getDateRange = (filter) => {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  switch(filter) {
    case 'all':
      return { startDate: null, endDate: null };
      
    case 'this-weekend':
      // Find next Saturday and Sunday
      const dayOfWeek = today.getDay();
      const daysUntilSaturday = (6 - dayOfWeek + 7) % 7;
      const saturday = new Date(today);
      saturday.setDate(today.getDate() + daysUntilSaturday);
      
      const sunday = new Date(saturday);
      sunday.setDate(saturday.getDate() + 1);
      sunday.setHours(23, 59, 59, 999);
      
      return { 
        startDate: saturday.toISOString(), 
        endDate: sunday.toISOString() 
      };
      
    case 'this-month':
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      
      return { 
        startDate: firstDay.toISOString(), 
        endDate: lastDay.toISOString() 
      };
      
    default:
      return { startDate: null, endDate: null };
  }
};
```

#### Component Structure

```jsx
const DateRangeFilter = ({ selectedRange, onRangeChange }) => {
  const options = [
    { value: 'all', label: 'Tüm Tarihler', icon: '📅' },
    { value: 'this-weekend', label: 'Bu Hafta Sonu', icon: '🎉' },
    { value: 'this-month', label: 'Bu Ay', icon: '📆' }
  ];
  
  return (
    <select
      value={selectedRange}
      onChange={(e) => onRangeChange(e.target.value)}
      className="w-full px-4 py-3 bg-white/50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all"
    >
      {options.map(opt => (
        <option key={opt.value} value={opt.value}>
          {opt.icon} {opt.label}
        </option>
      ))}
    </select>
  );
};
```

### 3. Subcategory Filter Component

#### Data Structure

Şu an Event modelinde subcategory alanı yok. İki yaklaşım:

**Yaklaşım A: Category içinde subcategory parse etme (Hızlı)**
```javascript
// Örnek: "Konser > Rock", "Konser > Pop"
// Mevcut category alanını kullan, " > " ile ayır
const parseCategory = (categoryStr) => {
  if (!categoryStr) return { category: null, subcategory: null };
  const parts = categoryStr.split(' > ');
  return {
    category: parts[0]?.trim() || null,
    subcategory: parts[1]?.trim() || null
  };
};
```

**Yaklaşım B: Yeni subcategory alanı ekle (Önerilen)**
```javascript
// Event modelini güncelle
const eventSchema = new mongoose.Schema({
  // ... mevcut alanlar
  category: {
    type: String,
    trim: true,
    index: true
  },
  subcategory: {  // YENİ
    type: String,
    trim: true,
    index: true
  }
});

// Compound index güncelle
eventSchema.index({ city: 1, category: 1, subcategory: 1, date: 1 });
```

Bu tasarımda **Yaklaşım B** kullanılacak.

#### Component Implementation

```jsx
const SubcategoryFilter = ({ 
  selectedCategory,
  selectedSubcategory, 
  subcategories, 
  onSubcategoryChange 
}) => {
  // Filter subcategories based on selected category
  const filteredSubcategories = React.useMemo(() => {
    if (selectedCategory === 'all') return subcategories;
    // Backend'den category'ye göre filtrelenmiş gelecek
    return subcategories;
  }, [selectedCategory, subcategories]);
  
  return (
    <select
      value={selectedSubcategory}
      onChange={(e) => onSubcategoryChange(e.target.value)}
      disabled={filteredSubcategories.length === 0}
      className="w-full px-4 py-3 bg-white/50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 transition-all disabled:opacity-50"
    >
      <option value="all">Tüm Alt Kategoriler</option>
      {filteredSubcategories.map(sub => (
        <option key={sub} value={sub}>{sub}</option>
      ))}
    </select>
  );
};
```

### 4. Enhanced Filter Bar Layout

```jsx
<div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-6 mb-8">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
    {/* Search - 2 columns on medium screens */}
    <div className="md:col-span-2 lg:col-span-1">
      <SearchInput />
    </div>
    
    {/* Category */}
    <div>
      <CategoryFilter />
    </div>
    
    {/* Subcategory */}
    <div>
      <SubcategoryFilter />
    </div>
    
    {/* Date Range */}
    <div>
      <DateRangeFilter />
    </div>
  </div>
  
  {/* Active Filters */}
  <ActiveFiltersDisplay />
</div>
```

## Data Models

### Enhanced Event Model

```javascript
const eventSchema = new mongoose.Schema({
  // ... mevcut alanlar
  category: {
    type: String,
    trim: true,
    index: true
  },
  subcategory: {  // YENİ ALAN
    type: String,
    trim: true,
    index: true
  }
});

// Güncellenmiş compound indexes
eventSchema.index({ city: 1, category: 1, subcategory: 1, date: 1 });
eventSchema.index({ category: 1, subcategory: 1 });
```

### API Query Parameters

```typescript
interface EventsQueryParams {
  city?: string;           // Mevcut
  category?: string;       // Mevcut
  subcategory?: string;    // YENİ
  dateRange?: 'all' | 'this-weekend' | 'this-month';  // YENİ
  startDate?: string;      // Mevcut (dateRange'den hesaplanacak)
  endDate?: string;        // Mevcut (dateRange'den hesaplanacak)
  search?: string;         // Gelecekte eklenebilir
}
```

## Backend API Enhancements

### 1. New Subcategories Endpoint

```javascript
// Get all subcategories (optionally filtered by category)
app.get('/api/subcategories', async (req, res) => {
  try {
    const { category } = req.query;
    
    const query = { 
      subcategory: { $ne: null, $ne: '' } 
    };
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    const subcategories = await Event.distinct('subcategory', query);
    res.json(subcategories.sort());
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'subcategories_list_failed' });
  }
});
```

### 2. Enhanced Events Endpoint

```javascript
app.get('/api/events', async (req, res) => {
  try {
    const { 
      city, 
      category, 
      subcategory,  // YENİ
      dateRange,    // YENİ
      startDate, 
      endDate 
    } = req.query;
    
    // ... mevcut cache logic
    
    const query = {};
    
    // City filtering (mevcut)
    if (city && city !== 'all') {
      query.city = city;
    }
    
    // Category filtering (mevcut)
    if (category && category !== 'all') {
      query.category = category;
    }
    
    // Subcategory filtering (YENİ)
    if (subcategory && subcategory !== 'all') {
      query.subcategory = subcategory;
    }
    
    // Date range filtering (GELİŞTİRİLMİŞ)
    if (dateRange && dateRange !== 'all') {
      const { startDate: calcStart, endDate: calcEnd } = calculateDateRange(dateRange);
      if (calcStart) query.date = { $gte: new Date(calcStart) };
      if (calcEnd) query.date = { ...query.date, $lte: new Date(calcEnd) };
    } else if (startDate || endDate) {
      // Manual date range
      if (startDate) query.date = { $gte: new Date(startDate) };
      if (endDate) query.date = { ...query.date, $lte: new Date(endDate) };
    }
    
    // ... rest of the implementation
  } catch (e) {
    // ... error handling
  }
});

// Helper function
function calculateDateRange(range) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  switch(range) {
    case 'this-weekend':
      const dayOfWeek = today.getDay();
      const daysUntilSaturday = (6 - dayOfWeek + 7) % 7;
      const saturday = new Date(today);
      saturday.setDate(today.getDate() + daysUntilSaturday);
      const sunday = new Date(saturday);
      sunday.setDate(saturday.getDate() + 1);
      sunday.setHours(23, 59, 59, 999);
      return { 
        startDate: saturday.toISOString(), 
        endDate: sunday.toISOString() 
      };
      
    case 'this-month':
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      return { 
        startDate: firstDay.toISOString(), 
        endDate: lastDay.toISOString() 
      };
      
    default:
      return { startDate: null, endDate: null };
  }
}
```

### 3. Cache Key Update

```javascript
function generateCacheKey(query) {
  const { 
    city, 
    category, 
    subcategory,  // YENİ
    dateRange,    // YENİ
    startDate, 
    endDate 
  } = query;
  
  return JSON.stringify({ 
    city, 
    category, 
    subcategory, 
    dateRange, 
    startDate, 
    endDate 
  });
}
```

## Frontend State Management

### Enhanced State Structure

```javascript
const Events = () => {
  // Mevcut state
  const [events, setEvents] = useState([]);
  const [cities, setCities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCity, setSelectedCity] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Yeni state
  const [subcategories, setSubcategories] = useState([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState('all');
  const [selectedDateRange, setSelectedDateRange] = useState('all');
  
  // ... implementation
};
```

### URL Parameter Management

```javascript
// URL parametrelerini güncelle
React.useEffect(() => {
  const params = new URLSearchParams(searchParams);
  
  // City
  if (selectedCity === 'all') {
    params.delete('city');
  } else {
    params.set('city', selectedCity);
  }
  
  // Category
  if (selectedCategory === 'all') {
    params.delete('category');
  } else {
    params.set('category', selectedCategory);
  }
  
  // Subcategory (YENİ)
  if (selectedSubcategory === 'all') {
    params.delete('subcategory');
  } else {
    params.set('subcategory', selectedSubcategory);
  }
  
  // Date Range (YENİ)
  if (selectedDateRange === 'all') {
    params.delete('dateRange');
  } else {
    params.set('dateRange', selectedDateRange);
  }
  
  setSearchParams(params, { replace: true });
}, [selectedCity, selectedCategory, selectedSubcategory, selectedDateRange]);
```

### Filter Interaction Logic

```javascript
// Category değiştiğinde subcategory'yi sıfırla
React.useEffect(() => {
  setSelectedSubcategory('all');
  // Subcategories'i yeniden yükle
  if (selectedCategory !== 'all') {
    fetchSubcategories(selectedCategory);
  } else {
    fetchSubcategories();
  }
}, [selectedCategory]);

const fetchSubcategories = async (category = null) => {
  try {
    const url = category 
      ? `/api/subcategories?category=${category}`
      : '/api/subcategories';
    const response = await client.get(url);
    setSubcategories(response.data || []);
  } catch (e) {
    console.error('Failed to fetch subcategories:', e);
    setSubcategories([]);
  }
};
```

## Error Handling

### Frontend Error States

1. **Subcategories Loading Error**
   - Subcategory dropdown disabled
   - Tooltip: "Alt kategoriler yüklenemedi"
   - Retry button

2. **Date Calculation Error**
   - Fallback to "Tüm Tarihler"
   - Console warning
   - User notification (toast)

3. **Invalid URL Parameters**
   - Validate dateRange: ['all', 'this-weekend', 'this-month']
   - Validate subcategory against available list
   - Auto-correct invalid values

### Backend Error Handling

1. **Invalid Date Range Parameter**
   ```javascript
   const validDateRanges = ['all', 'this-weekend', 'this-month'];
   if (dateRange && !validDateRanges.includes(dateRange)) {
     return res.status(400).json({ 
       error: 'invalid_date_range',
       valid_values: validDateRanges 
     });
   }
   ```

2. **Subcategory Without Category**
   - Allow querying all subcategories
   - No error, just filter by subcategory alone

## Testing Strategy

### Unit Tests

1. **Date Range Calculation**
   - Test "this-weekend" calculation for different days of week
   - Test "this-month" calculation for different months
   - Test edge cases (month boundaries, year boundaries)

2. **Filter Combination Logic**
   - Test all filter combinations
   - Test filter reset logic
   - Test URL parameter sync

### Integration Tests

1. **Filter Interaction Flow**
   - Select city → verify events update
   - Select category → verify subcategories update
   - Select date range → verify events filtered correctly
   - Clear filters → verify all reset

2. **URL State Persistence**
   - Set filters → refresh page → verify state restored
   - Browser back/forward → verify state changes
   - Share URL → verify filters applied

### E2E Tests

1. **Complete User Journey**
   - Load page
   - Select city from prominent selector
   - Select category
   - Select subcategory (auto-filtered)
   - Select date range
   - Verify filtered results
   - Clear all filters
   - Verify all events shown

## Performance Optimizations

### Frontend Optimizations

1. **Debounced Filter Changes**
   ```javascript
   const debouncedFetchEvents = React.useMemo(
     () => debounce(fetchEvents, 300),
     []
   );
   ```

2. **Memoized Filter Options**
   ```javascript
   const filteredSubcategories = React.useMemo(() => {
     if (selectedCategory === 'all') return subcategories;
     return subcategories; // Backend already filtered
   }, [selectedCategory, subcategories]);
   ```

3. **Optimistic UI Updates**
   - Show loading state immediately
   - Update UI before API response
   - Rollback on error

### Backend Optimizations

1. **Enhanced Caching Strategy**
   - Cache popular filter combinations
   - Separate cache for subcategories (rarely changes)
   - Cache invalidation on event create/update/delete

2. **Database Query Optimization**
   - Use compound index: (city, category, subcategory, date)
   - Query hints for optimal index usage
   - Lean queries for better performance

3. **Response Optimization**
   - Pagination for large result sets
   - Field projection (only return needed fields)
   - Compression for API responses

## Responsive Design

### Desktop (≥1024px)
```
┌────────────────────────────────────────────────────────┐
│  All Events                    [📍 İstanbul ▼]         │
├────────────────────────────────────────────────────────┤
│  [Search────] [Category▼] [Subcategory▼] [Date▼]      │
│  Active: [İstanbul ×] [Konser ×] [Bu Ay ×]            │
└────────────────────────────────────────────────────────┘
```

### Tablet (768px - 1023px)
```
┌────────────────────────────────────────────────────────┐
│  All Events                                            │
│  [📍 İstanbul ▼]                                       │
├────────────────────────────────────────────────────────┤
│  [Search────────────] [Category▼]                      │
│  [Subcategory▼]       [Date▼]                          │
│  Active: [İstanbul ×] [Konser ×] [Bu Ay ×]            │
└────────────────────────────────────────────────────────┘
```

### Mobile (<768px)
```
┌──────────────────────────────┐
│  All Events                  │
│  [📍 İstanbul ▼]             │
├──────────────────────────────┤
│  [Search──────────────────]  │
│  [Category▼]                 │
│  [Subcategory▼]              │
│  [Date▼]                     │
│  Active Filters:             │
│  [İstanbul ×]                │
│  [Konser ×]                  │
│  [Bu Ay ×]                   │
└──────────────────────────────┘
```

## Implementation Phases

### Phase 1: Database & Backend
- Event modelini subcategory alanı ile güncelle
- /api/subcategories endpoint'i ekle
- /api/events endpoint'ini subcategory ve dateRange parametreleri ile güncelle
- Date range calculation helper fonksiyonu ekle
- Cache key'i güncelle

### Phase 2: Prominent City Selector
- ProminentCitySelector component'i oluştur
- Header layout'unu güncelle
- Responsive positioning uygula
- City change handler'ı bağla

### Phase 3: Date Range Filter
- DateRangeFilter component'i oluştur
- Date calculation logic'i frontend'e ekle
- Filter bar'a entegre et
- URL state management ekle

### Phase 4: Subcategory Filter
- SubcategoryFilter component'i oluştur
- Category-subcategory interaction logic'i uygula
- Auto-reset on category change
- Filter bar'a entegre et

### Phase 5: Integration & Polish
- Tüm filtrelerin birlikte çalışmasını test et
- Active filters display'i güncelle
- Performance optimizations
- Error handling ve loading states
- Responsive design refinements

## Migration Strategy

### Database Migration

```javascript
// Migration script: add subcategory field to existing events
// backend/scripts/add-subcategory-field.js

const mongoose = require('mongoose');
const Event = require('../src/models/Event');

async function migrateSubcategories() {
  await mongoose.connect(process.env.MONGODB_URI);
  
  // Option 1: Set all to null (manual update later)
  await Event.updateMany(
    { subcategory: { $exists: false } },
    { $set: { subcategory: null } }
  );
  
  // Option 2: Parse from existing category if using " > " format
  const events = await Event.find({ category: { $regex: ' > ' } });
  for (const event of events) {
    const [category, subcategory] = event.category.split(' > ');
    await Event.findByIdAndUpdate(event._id, {
      category: category.trim(),
      subcategory: subcategory.trim()
    });
  }
  
  console.log('Migration completed');
  process.exit(0);
}

migrateSubcategories();
```

### Backward Compatibility

- Subcategory parametresi optional
- Subcategory null/empty ise filtreleme yapma
- Mevcut API çağrıları çalışmaya devam etsin
- Frontend'de subcategory yoksa dropdown gizle
