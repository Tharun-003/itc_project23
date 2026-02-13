// GST Data Store with localStorage persistence
import type { DashboardSummary, ITCRecord, SalesProcessed } from './gst-engine';

const STORAGE_KEY = 'gst_calculator_data';

// Initialize from localStorage if available
function loadFromStorage(): { itc: ITCRecord[]; sales: SalesProcessed[]; summary: DashboardSummary | null } {
  if (typeof window === 'undefined') {
    return { itc: [], sales: [], summary: null };
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        itc: parsed.itc || [],
        sales: parsed.sales || [],
        summary: parsed.summary || null,
      };
    }
  } catch (error) {
    console.error('Error loading from localStorage:', error);
  }

  return { itc: [], sales: [], summary: null };
}

// Load initial state
const initialState = loadFromStorage();
let _itcRecords: ITCRecord[] = initialState.itc;
let _salesRecords: SalesProcessed[] = initialState.sales;
let _summary: DashboardSummary | null = initialState.summary;
let _listeners: Set<() => void> = new Set();

function notify() {
  _listeners.forEach(fn => fn());
}

function saveToStorage() {
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          itc: _itcRecords,
          sales: _salesRecords,
          summary: _summary,
        })
      );
    } catch (error) {
      console.error('Error saving to localStorage:', error);
    }
  }
}

export const gstStore = {
  getITCRecords: () => _itcRecords,
  getSalesRecords: () => _salesRecords,
  getSummary: () => _summary,
  
  setData: (itc: ITCRecord[], sales: SalesProcessed[], summary: DashboardSummary) => {
    _itcRecords = itc;
    _salesRecords = sales;
    _summary = summary;
    saveToStorage();
    notify();
  },

  addITCRecords: (records: ITCRecord[]) => {
    _itcRecords = [..._itcRecords, ...records];
    saveToStorage();
    notify();
  },

  addSalesRecords: (records: SalesProcessed[]) => {
    _salesRecords = [..._salesRecords, ...records];
    saveToStorage();
    notify();
  },

  clear: () => {
    _itcRecords = [];
    _salesRecords = [];
    _summary = null;
    saveToStorage();
    notify();
  },

  subscribe: (fn: () => void) => {
    _listeners.add(fn);
    return () => { _listeners.delete(fn); };
  },
};
