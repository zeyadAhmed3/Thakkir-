import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { calculateQiblaDirection, normalizeDegrees } from '../services/geoService';

interface UserLocation {
  lat: number;
  lon: number;
}

export const useQibla = (userLocation: UserLocation | null) => {
  const [qiblaAngle, setQiblaAngle] = useState<number | null>(null);
  const [locationName, setLocationName] = useState<string>('');
  const [compassHeading, setCompassHeading] = useState<number>(0);
  const [hasSensorData, setHasSensorData] = useState(false);
  const [isCompassActive, setIsCompassActive] = useState(false);
  const [isAbsolute, setIsAbsolute] = useState(false);

  // Calculate Qibla and Fetch Location Name
  useEffect(() => {
    if (!userLocation) return;

    // Local calculation
    const angle = calculateQiblaDirection(userLocation.lat, userLocation.lon);
    setQiblaAngle(angle);

    // API fallback for consistency
    axios.get(`https://api.aladhan.com/v1/qibla/${userLocation.lat}/${userLocation.lon}`)
      .then(res => setQiblaAngle(res.data.data.direction))
      .catch(() => {});

    // Reverse Geocoding
    axios.get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${userLocation.lat}&longitude=${userLocation.lon}&localityLanguage=ar`)
      .then(res => {
        const city = res.data.city || res.data.locality || '';
        const country = res.data.countryName || '';
        setLocationName(`${country}${city ? `، ${city}` : ''}`);
      })
      .catch(() => {});
  }, [userLocation]);

  // Compass Logic
  useEffect(() => {
    if (!isCompassActive) {
      setHasSensorData(false);
      setIsAbsolute(false);
      return;
    }

    const handleOrientation = (event: any) => {
      let heading: number | null = null;

      // iOS devices (webkitCompassHeading is absolute)
      if (typeof event.webkitCompassHeading === 'number') {
        heading = event.webkitCompassHeading;
        setIsAbsolute(true);
      } 
      // Android / Other devices
      else if (typeof event.alpha === 'number') {
        // If the event is absolute, alpha is the rotation around the Z axis relative to North
        // On most Android browsers, alpha is counter-clockwise (0-360)
        // We subtract it from 360 to get the clockwise heading from North
        if (event.absolute === true || event.type === 'deviceorientationabsolute') {
          heading = 360 - event.alpha;
          setIsAbsolute(true);
        } else {
          // If not absolute, we can't reliably determine North
          // But we'll still use it as a fallback, though it might be relative
          heading = 360 - event.alpha;
          setIsAbsolute(false);
        }
      }

      if (heading !== null && !isNaN(heading)) {
        const normalizedHeading = normalizeDegrees(heading);
        setCompassHeading(normalizedHeading);
        setHasSensorData(true);
      }
    };

    // Listen to events. UseCapture is usually false for these.
    window.addEventListener('deviceorientationabsolute', handleOrientation, false);
    window.addEventListener('deviceorientation', handleOrientation, false);

    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation, false);
      window.removeEventListener('deviceorientation', handleOrientation, false);
    };
  }, [isCompassActive]);

  const requestCompassPermission = useCallback(async () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try {
        const permission = await (DeviceOrientationEvent as any).requestPermission();
        if (permission === 'granted') {
          setIsCompassActive(true);
          return true;
        }
        return false;
      } catch (error) {
        console.error('Permission error', error);
        setIsCompassActive(true);
        return true;
      }
    } else {
      setIsCompassActive(true);
      return true;
    }
  }, []);

  return {
    qiblaAngle,
    locationName,
    compassHeading,
    hasSensorData,
    isCompassActive,
    isAbsolute,
    setIsCompassActive,
    requestCompassPermission
  };
};
