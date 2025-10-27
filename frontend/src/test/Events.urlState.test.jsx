import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import React from 'react'

const mockCityState = {
  selectedCity: null,
  changeCity: vi.fn(),
  selectCity: vi.fn()
}

const mockRenderEventMap = vi.fn()

vi.mock('../context/CityContext', () => ({
  useCity: () => mockCityState
}))

vi.mock('../components/EventMap', () => ({
  __esModule: true,
  default: (props) => {
    mockRenderEventMap(props)
    return <div data-testid="event-map" />
  }
}))

vi.mock('../components/MapLoadingSkeleton', () => ({
  __esModule: true,
  default: () => <div data-testid="map-skeleton" />
}))

vi.mock('../api/client', () => ({
  default: {
    get: vi.fn()
  }
}))

vi.mock('react-hot-toast', () => ({
  __esModule: true,
  toast: {
    error: vi.fn()
  }
}))

import MapPage from '../pages/Map'
import client from '../api/client'
import { toast } from 'react-hot-toast'

describe('MapPage', () => {
  beforeEach(() => {
    mockCityState.selectedCity = null
    mockCityState.changeCity.mockClear()
    mockCityState.selectCity.mockClear()
    mockRenderEventMap.mockClear()
    client.get.mockReset()
    toast.error.mockReset()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('prompts for city selection when no city is chosen', () => {
    render(<MapPage />)

  expect(screen.getByText('Select a city to get started')).toBeInTheDocument()
    expect(client.get).not.toHaveBeenCalled()
    expect(screen.queryByTestId('event-map')).not.toBeInTheDocument()
  })

  it('fetches events for the selected city and renders the map with filtered events', async () => {
    mockCityState.selectedCity = 'New York, NY'
    const events = [
      { id: 1, title: 'Concert', location: { lat: 40.7128, lng: -74.006 } },
      { id: 2, title: 'No location' }
    ]
    client.get.mockResolvedValueOnce({ data: events })

    render(<MapPage />)

    expect(client.get).toHaveBeenCalledWith('/api/events', {
      params: { city: 'New York, NY' }
    })

  await waitFor(() => expect(mockRenderEventMap).toHaveBeenCalledTimes(1))

  const mapProps = mockRenderEventMap.mock.calls[0][0]
  expect(mapProps.events).toHaveLength(2)
  expect(mapProps.events[0]).toMatchObject(events[0])
  const derivedEvent = mapProps.events.find(evt => evt.id === 2)
  expect(derivedEvent).toBeDefined()
  expect(derivedEvent.location).toMatchObject({ lat: expect.any(Number), lng: expect.any(Number) })
  expect(derivedEvent.locationDerived).toBe(true)
    expect(mapProps.selectedCity).toBe('New York, NY')
    expect(mapProps.loading).toBe(false)
  expect(mapProps.selectedEventId).toBeNull()
  expect(typeof mapProps.onEventSelect).toBe('function')
  })

  it('shows an error message and toast when the fetch fails', async () => {
    mockCityState.selectedCity = 'Chicago, IL'
    client.get.mockRejectedValueOnce(new Error('network'))

    render(<MapPage />)

    await waitFor(() => {
      expect(screen.getByText("We couldn't load events for this city. Please try again in a moment.")).toBeInTheDocument()
    })

    expect(toast.error).toHaveBeenCalledWith('Unable to load events')
    expect(mockRenderEventMap).toHaveBeenCalledWith(
      expect.objectContaining({ events: [] })
    )
  })
})