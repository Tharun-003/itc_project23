import { useSyncExternalStore } from 'react';
import { gstStore } from '@/lib/gst-store';

export function useGSTStore() {
  const itcRecords = useSyncExternalStore(
    gstStore.subscribe,
    gstStore.getITCRecords
  );
  const salesRecords = useSyncExternalStore(
    gstStore.subscribe,
    gstStore.getSalesRecords
  );
  const summary = useSyncExternalStore(
    gstStore.subscribe,
    gstStore.getSummary
  );

  return { itcRecords, salesRecords, summary, setData: gstStore.setData, clear: gstStore.clear };
}
