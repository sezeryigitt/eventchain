/**
 * Web Vitals monitoring for performance tracking
 * Monitors Core Web Vitals: LCP, FID, CLS, FCP, TTFB
 */

// Thresholds for Core Web Vitals (in ms or score)
const THRESHOLDS = {
  LCP: { good: 2500, needsImprovement: 4000 },      // Largest Contentful Paint
  FID: { good: 100, needsImprovement: 300 },        // First Input Delay
  CLS: { good: 0.1, needsImprovement: 0.25 },       // Cumulative Layout Shift
  FCP: { good: 1800, needsImprovement: 3000 },      // First Contentful Paint
  TTFB: { good: 800, needsImprovement: 1800 },      // Time to First Byte
};

function getRating(value, thresholds) {
  if (value <= thresholds.good) return 'good';
  if (value <= thresholds.needsImprovement) return 'needs-improvement';
  return 'poor';
}

function sendToAnalytics({ name, value, rating, delta, id }) {
  // Log to console in development
  if (import.meta.env.DEV) {
    console.log(`[Web Vitals] ${name}:`, {
      value: Math.round(name === 'CLS' ? value * 1000 : value),
      rating,
      delta: Math.round(delta),
      id
    });
  }

  // In production, send to your analytics service
  // Example: Google Analytics 4
  if (typeof gtag !== 'undefined') {
    gtag('event', name, {
      value: Math.round(name === 'CLS' ? value * 1000 : value),
      event_category: 'Web Vitals',
      event_label: id,
      non_interaction: true,
    });
  }

  // Example: Custom analytics endpoint
  if (import.meta.env.PROD) {
    try {
      fetch('/api/analytics/vitals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, value, rating, delta, id }),
        keepalive: true,
      }).catch(() => {
        // Silent fail for analytics
      });
    } catch (error) {
      // Silent fail for analytics
    }
  }
}

/**
 * Report Web Vitals using the web-vitals library
 * Install: npm install web-vitals
 */
export async function reportWebVitals() {
  try {
    const { onCLS, onFID, onFCP, onLCP, onTTFB } = await import('web-vitals');

    // Cumulative Layout Shift
    onCLS((metric) => {
      const rating = getRating(metric.value, THRESHOLDS.CLS);
      sendToAnalytics({ ...metric, rating });
    });

    // First Input Delay
    onFID((metric) => {
      const rating = getRating(metric.value, THRESHOLDS.FID);
      sendToAnalytics({ ...metric, rating });
    });

    // First Contentful Paint
    onFCP((metric) => {
      const rating = getRating(metric.value, THRESHOLDS.FCP);
      sendToAnalytics({ ...metric, rating });
    });

    // Largest Contentful Paint
    onLCP((metric) => {
      const rating = getRating(metric.value, THRESHOLDS.LCP);
      sendToAnalytics({ ...metric, rating });
    });

    // Time to First Byte
    onTTFB((metric) => {
      const rating = getRating(metric.value, THRESHOLDS.TTFB);
      sendToAnalytics({ ...metric, rating });
    });
  } catch (error) {
    console.warn('Web Vitals library not installed. Run: npm install web-vitals');
  }
}

/**
 * Manual performance marks for custom metrics
 */
export function markPerformance(name) {
  if (typeof performance !== 'undefined' && performance.mark) {
    performance.mark(name);
  }
}

export function measurePerformance(name, startMark, endMark = null) {
  if (typeof performance !== 'undefined' && performance.measure) {
    try {
      const measure = performance.measure(name, startMark, endMark);
      if (import.meta.env.DEV) {
        console.log(`[Performance] ${name}: ${Math.round(measure.duration)}ms`);
      }
      return measure;
    } catch (error) {
      // Marks might not exist
    }
  }
}

/**
 * Monitor long tasks (tasks > 50ms)
 */
export function monitorLongTasks() {
  if (typeof PerformanceObserver === 'undefined') return;

  try {
    const observer = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (import.meta.env.DEV) {
          console.warn(`[Long Task] Duration: ${Math.round(entry.duration)}ms`, entry);
        }
      }
    });

    observer.observe({ entryTypes: ['longtask'] });
  } catch (error) {
    // Browser might not support longtask
  }
}

/**
 * Track navigation timing
 */
export function logNavigationTiming() {
  if (typeof performance === 'undefined' || !performance.timing) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      const timing = performance.timing;
      const metrics = {
        'DNS Lookup': timing.domainLookupEnd - timing.domainLookupStart,
        'TCP Connection': timing.connectEnd - timing.connectStart,
        'Request Time': timing.responseStart - timing.requestStart,
        'Response Time': timing.responseEnd - timing.responseStart,
        'DOM Processing': timing.domComplete - timing.domLoading,
        'Total Load Time': timing.loadEventEnd - timing.navigationStart,
      };

      if (import.meta.env.DEV) {
        console.table(metrics);
      }
    }, 0);
  });
}
