import { useEffect, useSyncExternalStore } from 'react';

const subscribe = (on: () => void) => {
  window.addEventListener('online', on);
  window.addEventListener('offline', on);
  return () => {
    window.removeEventListener('online', on);
    window.removeEventListener('offline', on);
  };
};

/** Whether the browser says it is online; when it comes back, `whenBack` runs once (the offline state's own retry). */
export const useOnline = (whenBack?: () => void) => {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
  useEffect(() => {
    if (!whenBack) return;
    window.addEventListener('online', whenBack);
    return () => window.removeEventListener('online', whenBack);
  }, [whenBack]);
  return online;
};
