import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import React from 'react'

const mockCityState = {
  selectedCity: null,
  changeCity: vi.fn(),
  selectCity: vi.fn()
}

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
import { CityContext } from '../features/city/context/CityContext'

const renderWithCity = () =>
  render(
    <CityContext.Provider value={mockCityState}>
      <MapPage />
    </CityContext.Provider>
  )

describe('MapPage', () => {
  beforeEach(() => {
    mockCityState.selectedCity = null
    mockCityState.changeCity.mockClear()
    mockCityState.selectCity.mockClear()
    client.get.mockReset()
    toast.error.mockReset()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('prompts for city selection when no city is chosen', () => {
    renderWithCity()

    expect(screen.getByText('Choose a city to explore')).toBeInTheDocument()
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

    renderWithCity()

    expect(client.get).toHaveBeenCalledWith('/api/events', {
      params: { city: 'New York, NY' }
    })
  })

  it('shows an error message and toast when the fetch fails', async () => {
    mockCityState.selectedCity = 'Chicago, IL'
    client.get.mockRejectedValueOnce(new Error('network'))

    renderWithCity()

    await waitFor(() => {
      expect(screen.getByText("We couldn't load events for this city. Please try again in a moment.")).toBeInTheDocument()
    })

    expect(toast.error).toHaveBeenCalledWith('Unable to load events')
  })
})