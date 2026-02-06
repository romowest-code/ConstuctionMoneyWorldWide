'use client';

import { useState, useEffect, useCallback } from 'react';
import { UserLocation } from '@/types/coffee';

const DEFAULT_LOCATION: UserLocation = {
  lat: 30.2672,
  lng: -97.7431,
  address: 'Downtown Austin, TX',
  loading: false,
  error: null,
};

export function useGeolocation() {
  const [location, setLocation] = useState<UserLocation>({
    ...DEFAULT_LOCATION,
    loading: true,
  });

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocation({
        ...DEFAULT_LOCATION,
        error: 'Geolocation is not supported by your browser',
        loading: false,
      });
      return;
    }

    setLocation((prev) => ({ ...prev, loading: true, error: null }));

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          address: undefined,
          loading: false,
          error: null,
        });
      },
      (error) => {
        let errorMessage = 'Unable to retrieve your location';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied. Using default location (Austin, TX)';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information unavailable. Using default location';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out. Using default location';
            break;
        }
        setLocation({
          ...DEFAULT_LOCATION,
          error: errorMessage,
          loading: false,
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000,
      }
    );
  }, []);

  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  return { location, requestLocation, defaultLocation: DEFAULT_LOCATION };
}
