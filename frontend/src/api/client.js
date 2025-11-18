import axios from 'axios'

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4001'

const client = axios.create({
  baseURL: API_URL,
  timeout: 35000, // 35 seconds for Render cold start
  headers: {
    'Content-Type': 'application/json',
  }
})

// Retry configuration
let retryCount = 0
const MAX_RETRIES = 3
const RETRY_DELAY = 3000 // 3 seconds

// Request interceptor for retry tracking
client.interceptors.request.use(
  (config) => {
    // Attach retry metadata
    config.metadata = { startTime: new Date() }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for retry logic
client.interceptors.response.use(
  (response) => {
    // Success - reset retry count and dispatch event
    retryCount = 0
    window.dispatchEvent(new CustomEvent('backend-ready'))
    
    // Log response time for debugging
    if (response.config.metadata) {
      const duration = new Date() - response.config.metadata.startTime
      console.log(`✅ API Request succeeded in ${duration}ms`)
    }
    
    return response
  },
  async (error) => {
    const config = error.config
    
    // Check if we should retry
    const shouldRetry = 
      error.code === 'ECONNABORTED' || // Timeout
      error.code === 'ERR_NETWORK' ||   // Network error
      !error.response ||                // No response
      (error.response && error.response.status >= 500) // Server error
    
    if (shouldRetry && retryCount < MAX_RETRIES) {
      retryCount++
      
      // Dispatch retry event for UI updates
      window.dispatchEvent(new CustomEvent('backend-retry', {
        detail: { retryCount, maxRetries: MAX_RETRIES }
      }))
      
      console.log(
        `⏳ Backend uyanıyor, deneme ${retryCount}/${MAX_RETRIES}... ` +
        `(${RETRY_DELAY/1000} saniye sonra tekrar denenecek)`
      )
      
      // Wait before retry
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY))
      
      // Retry the request
      return client(config)
    }
    
    // Max retries reached or non-retryable error
    if (retryCount >= MAX_RETRIES) {
      console.error('❌ Backend başlatılamadı. Maksimum deneme sayısına ulaşıldı.')
      window.dispatchEvent(new CustomEvent('backend-failed'))
    }
    
    retryCount = 0
    return Promise.reject(error)
  }
)

export default client
