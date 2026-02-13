// GST ITC Calculation Engine

export interface PurchaseRecord {
  invoice_no: string;
  expense_type: string;
  cgst: number;
  sgst: number;
  igst: number;
  total_gst?: number;
  business_use?: number;
  business_ratio?: number;
}

export interface SalesRecord {
  invoice_no: string;
  expense_type?: string;
  cgst: number;
  sgst: number;
  igst: number;
  total_gst?: number;
  business_use?: number;
}

export interface ITCRecord {
  invoice_no: string;
  expense_type: string;
  totalGST: number;
  eligible: number;
  blocked: number;
  itcPercentage?: number;
  createdAt: Date;
}

export interface SalesProcessed {
  invoice_no: string;
  outputGST: number;
  createdAt: Date;
}

export interface DashboardSummary {
  totalEligibleITC: number;
  totalBlockedITC: number;
  totalOutputGST: number;
  netGSTPayable: number;
  netGSTRefund: number;
  expenseBreakdown: { name: string; eligible: number; blocked: number }[];
  itcRecords: ITCRecord[];
  salesRecords: SalesProcessed[];
}

// Blocked expense types where ITC is never allowed
const BLOCKED_EXPENSES = ['food', 'personal', 'entertainment', 'passenger_vehicles', 'club_memberships'];

// Allowed expense types with 100% ITC eligibility
const FULL_ITC_EXPENSES = [
  'raw_material', 'office_supplies', 'utilities', 'machinery', 'equipment',
  'factory_building', 'storage', 'manufacturing_supplies', 'packaging', 'services'
];

/**
 * Enhanced CSV parser that handles different delimiters and formats
 */
export function parseCSV<T>(csvText: string): T[] {
  const lines = csvText.trim().split('\n').filter(line => line.trim());
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
  const numericFields = ['cgst', 'sgst', 'igst', 'total_gst', 'business_use', 'business_ratio'];
  
  return lines.slice(1).map(line => {
    if (!line.trim()) return null;
    
    const values = line.split(',').map(v => v.trim());
    const record: Record<string, string | number> = {};
    
    headers.forEach((header, i) => {
      const val = values[i] || '';
      const normalizedHeader = header.toLowerCase();
      
      if (numericFields.includes(normalizedHeader)) {
        const numVal = parseFloat(val);
        record[normalizedHeader] = isNaN(numVal) ? 0 : numVal;
      } else {
        record[normalizedHeader] = val;
      }
    });
    
    return record as unknown as T;
  }).filter((item) => item !== null) as T[];
}

/**
 * Validates CSV headers against required columns
 */
export function validatePurchaseHeaders(csv: string): { valid: boolean; errors: string[] } {
  const headers = csv.trim().split('\n')[0].split(',').map(h => h.trim().toLowerCase());
  const required = ['invoice_no', 'expense_type', 'cgst', 'sgst', 'igst'];
  const errors: string[] = [];
  
  required.forEach(field => {
    if (!headers.includes(field)) {
      errors.push(`Missing required column: ${field}`);
    }
  });
  
  return { valid: errors.length === 0, errors };
}

export function validateSalesHeaders(csv: string): { valid: boolean; errors: string[] } {
  const headers = csv.trim().split('\n')[0].split(',').map(h => h.trim().toLowerCase());
  const required = ['invoice_no', 'cgst', 'sgst', 'igst'];
  const errors: string[] = [];
  
  required.forEach(field => {
    if (!headers.includes(field)) {
      errors.push(`Missing required column: ${field}`);
    }
  });
  
  return { valid: errors.length === 0, errors };
}


/**
 * Calculates ITC (Input Tax Credit) based on purchase records
 * Rules:
 * - Blocked expenses: 0% ITC (food, personal, etc.)
 * - Full ITC expenses (raw material, office supplies, etc.): 100% ITC
 * - Partial ITC: Based on business_use percentage or business_ratio
 */
export function calculateITC(purchases: PurchaseRecord[]): ITCRecord[] {
  return purchases.map(p => {
    // Calculate total GST from components
    const totalGST = (p.cgst || 0) + (p.sgst || 0) + (p.igst || 0);
    
    if (totalGST === 0) {
      return {
        invoice_no: p.invoice_no,
        expense_type: p.expense_type || 'unknown',
        totalGST: 0,
        eligible: 0,
        blocked: 0,
        itcPercentage: 0,
        createdAt: new Date(),
      };
    }

    let eligible = 0;
    let blocked = 0;
    let itcPercentage = 0;
    const expenseType = (p.expense_type || '').toLowerCase().trim();

    // Rule 1: Completely blocked expenses
    if (BLOCKED_EXPENSES.includes(expenseType)) {
      blocked = Math.round(totalGST * 100) / 100;
      eligible = 0;
      itcPercentage = 0;
    }
    // Rule 2: Full ITC allowed expenses (100% business use)
    else if (FULL_ITC_EXPENSES.includes(expenseType)) {
      eligible = Math.round(totalGST * 100) / 100;
      blocked = 0;
      itcPercentage = 100;
    }
    // Rule 3: Partial ITC based on business usage
    else {
      // Use business_ratio if available (already calculated percentage), otherwise use business_use
      const ratio = p.business_ratio !== undefined && p.business_ratio !== null
        ? p.business_ratio
        : (p.business_use || 100) / 100;

      // Ensure ratio is between 0 and 1
      const normalizedRatio = Math.min(1, Math.max(0, ratio));
      
      eligible = Math.round(totalGST * normalizedRatio * 100) / 100;
      blocked = Math.round(totalGST * (1 - normalizedRatio) * 100) / 100;
      itcPercentage = Math.round(normalizedRatio * 100);
    }

    return {
      invoice_no: p.invoice_no,
      expense_type: p.expense_type || 'unknown',
      totalGST: Math.round(totalGST * 100) / 100,
      eligible,
      blocked,
      itcPercentage,
      createdAt: new Date(),
    };
  });
}

/**
 * Processes sales records to calculate output GST
 */
export function processSales(sales: SalesRecord[]): SalesProcessed[] {
  return sales.map(s => {
    const outputGST = (s.cgst || 0) + (s.sgst || 0) + (s.igst || 0);
    
    return {
      invoice_no: s.invoice_no,
      outputGST: Math.round(outputGST * 100) / 100,
      createdAt: new Date(),
    };
  });
}

/**
 * Generates a comprehensive summary of ITC and GST calculations
 */
export function generateSummary(
  itcRecords: ITCRecord[],
  salesRecords: SalesProcessed[]
): DashboardSummary {
  const totalEligibleITC = itcRecords.reduce((sum, r) => sum + (r.eligible || 0), 0);
  const totalBlockedITC = itcRecords.reduce((sum, r) => sum + (r.blocked || 0), 0);
  const totalOutputGST = salesRecords.reduce((sum, r) => sum + (r.outputGST || 0), 0);
  const netGSTPayable = totalOutputGST - totalEligibleITC;
  const netGSTRefund = netGSTPayable < 0 ? Math.abs(netGSTPayable) : 0;

  // Expense-wise breakdown
  const expenseMap = new Map<string, { eligible: number; blocked: number }>();
  
  itcRecords.forEach(r => {
    const expenseType = r.expense_type || 'unknown';
    const existing = expenseMap.get(expenseType) || { eligible: 0, blocked: 0 };
    existing.eligible += r.eligible || 0;
    existing.blocked += r.blocked || 0;
    expenseMap.set(expenseType, existing);
  });

  const expenseBreakdown = Array.from(expenseMap.entries()).map(([name, data]) => ({
    name,
    eligible: Math.round(data.eligible * 100) / 100,
    blocked: Math.round(data.blocked * 100) / 100,
  }));

  return {
    totalEligibleITC: Math.round(totalEligibleITC * 100) / 100,
    totalBlockedITC: Math.round(totalBlockedITC * 100) / 100,
    totalOutputGST: Math.round(totalOutputGST * 100) / 100,
    netGSTPayable: Math.max(0, Math.round(netGSTPayable * 100) / 100),
    netGSTRefund,
    expenseBreakdown,
    itcRecords,
    salesRecords,
  };
}
