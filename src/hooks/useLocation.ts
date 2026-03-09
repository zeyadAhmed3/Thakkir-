import { useState, useCallback } from 'react';

export const useLocation = () => {
  const [isFetching, setIsFetching] = useState(false);

  const getCurrentLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      throw new Error('متصفحك لا يدعم تحديد الموقع.');
    }

    setIsFetching(true);
    return new Promise<{ lat: number; lon: number }>((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIsFetching(false);
          resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude });
        },
        (err) => {
          setIsFetching(false);
          let errorMessage = 'حدث خطأ أثناء تحديد الموقع تلقائياً.';
          switch(err.code) {
            case err.PERMISSION_DENIED:
              errorMessage = 'تم رفض صلاحية الوصول للموقع. يرجى تفعيلها من إعدادات المتصفح.';
              break;
            case err.POSITION_UNAVAILABLE:
              errorMessage = 'تعذر تحديد الموقع. يرجى التأكد من تفعيل GPS.';
              break;
            case err.TIMEOUT:
              errorMessage = 'انتهت مهلة تحديد الموقع. يرجى المحاولة مرة أخرى.';
              break;
          }
          reject(new Error(errorMessage));
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  }, []);

  return { isFetching, getCurrentLocation };
};
