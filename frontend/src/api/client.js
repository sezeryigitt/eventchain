import axios from 'axios'

// Get API URL from environment or use default
const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4001'

console.log('API URL:', API_URL)

const client = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
})

export default client
