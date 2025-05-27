import { useEffect, useRef } from 'react';
import axios from '../utils/axios';

const useTrackOnlineTime = (userId) => {
  const startTime = useRef(Date.now());

  useEffect(() => {
    if (!userId) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const seconds = Math.floor((now - startTime.current) / 1000);
      startTime.current = now;

      const date = new Date().toISOString().slice(0, 10);

      axios.post('/user/track-time', {
        userId,
        date,
        secondsOnline: seconds,
      });
    }, 60000);

    const handleBeforeUnload = () => {
      const now = Date.now();
      const seconds = Math.floor((now - startTime.current) / 1000);
      const date = new Date().toISOString().slice(0, 10);
      navigator.sendBeacon('/user/track-time', JSON.stringify({
        userId,
        date,
        secondsOnline: seconds
      }));
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      clearInterval(interval);
      handleBeforeUnload();
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [userId]);
};
export default useTrackOnlineTime;