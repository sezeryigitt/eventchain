import '@testing-library/jest-dom'

// Mock react-router-dom
import { vi } from 'vitest'

// Create mock URLSearchParams that behaves like the real one
class MockURLSearchParams {
  constructor(init = '') {
    this.params = new Map()
    if (typeof init === 'string') {
      // Parse query string
      if (init.startsWith('?')) init = init.slice(1)
      init.split('&').forEach(pair => {
        if (pair) {
          const [key, value] = pair.split('=')
          if (key) this.params.set(decodeURIComponent(key), decodeURIComponent(value || ''))
        }
      })
    }
  }

  get(key) {
    return this.params.get(key) || null
  }

  set(key, value) {
    this.params.set(key, value)
  }

  delete(key) {
    this.params.delete(key)
  }

  toString() {
    const pairs = []
    for (const [key, value] of this.params) {
      pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    }
    return pairs.join('&')
  }
}

// Mock useSearchParams hook
const mockSetSearchParams = vi.fn()
let mockSearchParams = new MockURLSearchParams()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useSearchParams: () => [mockSearchParams, mockSetSearchParams],
  }
})

// Make mocks available globally for tests
global.mockSetSearchParams = mockSetSearchParams
global.mockSearchParams = mockSearchParams
global.MockURLSearchParams = MockURLSearchParams

// Reset mocks before each test
beforeEach(() => {
  mockSetSearchParams.mockClear()
  mockSearchParams = new MockURLSearchParams()
  global.mockSearchParams = mockSearchParams
})