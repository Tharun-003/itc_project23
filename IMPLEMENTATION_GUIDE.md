# GST ITC Calculator - Complete Implementation Guide

## 📋 Overview

This is a comprehensive web-based GST ITC (Input Tax Credit) Calculator that allows businesses to:
- Upload purchase and sales datasets (CSV format)
- Automatically calculate eligible and blocked ITC
- View real-time GST analytics and visualizations
- Store and retrieve all transaction records
- Export data as PDF or CSV

## 🎯 Key Features Implemented

### 1. **Dataset Upload Page** (`/`)
- Dual file upload for Purchase and Sales datasets
- CSV format validation with required column checking
- File size validation (max 10MB)
- Sample data loader for quick testing
- Real-time validation feedback with error messages
- Automatic processing with progress indication

### 2. **Dashboard Page** (`/dashboard`)
- **Summary Cards** showing:
  - Total Eligible ITC (amount available for credit)
  - Total Blocked ITC (non-claimable amounts)
  - Total Output GST (GST received on sales)
  - Net GST Payable or Refund (calculated difference)
  
- **Visualizations**:
  - Bar chart for GST analysis
  - Pie chart for expense-wise GST distribution
  - Expense-wise ITC breakdown with eligible/blocked separation
  
- **Data Table**: Top 20 purchase invoices with:
  - Invoice numbers
  - Expense types
  - GST components breakdown
  - ITC percentage for each transaction
  
- **Navigation**: Quick links to Upload and Database pages

### 3. **Database Storage Page** (`/database`)
- Complete ITC records with search and filtering
- Sales records with expense-wise summaries
- Expense-type based filtering (click to filter)
- Full-text search for invoices
- Export capabilities:
  - Download PDF report with all summary and details
  - Download ITC records as CSV
  - Download Sales records as CSV
- Sorted views of all processed transactions

## 🔧 Technical Architecture

### Frontend Stack
- **React 18** with TypeScript
- **Vite** - Fast build tool
- **React Router** - Client-side navigation
- **Recharts** - Data visualization
- **shadcn/ui** - UI component library
- **Tailwind CSS** - Styling
- **Sonner** - Toast notifications

### State Management
- **Custom Store** with localStorage persistence
- **useSyncExternalStore** hook for reactive updates
- Data persists across browser sessions

### Business Logic
Located in `src/lib/gst-engine.ts`:

#### CSV Parsing
```typescript
parseCSV<T>(csvText: string): T[]
```
- Handles flexible CSV formats
- Automatic type conversion for numeric fields
- Filters empty lines

#### Header Validation
```typescript
validatePurchaseHeaders(csv: string)
validateSalesHeaders(csv: string)
```
- Validates required columns
- Provides detailed error messages

#### ITC Calculation
```typescript
calculateITC(purchases: PurchaseRecord[]): ITCRecord[]
```

**Rules Implemented:**
1. **Blocked Expenses (0% ITC)**
   - Food
   - Personal items
   - Entertainment
   - Passenger vehicles
   - Club memberships

2. **Full ITC Expenses (100%)**
   - Raw materials
   - Office supplies
   - Utilities
   - Machinery & equipment
   - Factory building
   - Manufacturing supplies
   - Packaging
   - Services

3. **Partial ITC**
   - Based on `business_ratio` or `business_use` percentage
   - Formula: `Eligible ITC = Total GST × Business Ratio`

#### Sales Processing
```typescript
processSales(sales: SalesRecord[]): SalesProcessed[]
```
- Calculates output GST from CGST, SGST, IGST components

#### Summary Generation
```typescript
generateSummary(itcRecords, salesRecords): DashboardSummary
```
- Aggregates all calculations
- Creates expense-wise breakdown
- Calculates net GST payable/refund

## 📊 Data Models

### PurchaseRecord (Input)
```typescript
{
  invoice_no: string;        // Required
  expense_type: string;      // Required
  cgst: number;             // Required
  sgst: number;             // Required
  igst: number;             // Required
  total_gst?: number;       // Optional
  business_use?: number;    // Optional (0-100)
  business_ratio?: number;  // Optional (0-1)
}
```

### SalesRecord (Input)
```typescript
{
  invoice_no: string;       // Required
  expense_type?: string;    // Optional
  cgst: number;            // Required
  sgst: number;            // Required
  igst: number;            // Required
  total_gst?: number;      // Optional
  business_use?: number;   // Optional
}
```

### ITCRecord (Processed)
```typescript
{
  invoice_no: string;
  expense_type: string;
  totalGST: number;         // CGST + SGST + IGST
  eligible: number;         // ITC that can be claimed
  blocked: number;          // ITC that cannot be claimed
  itcPercentage?: number;   // Percentage of eligible ITC
  createdAt: Date;
}
```

### DashboardSummary
```typescript
{
  totalEligibleITC: number;
  totalBlockedITC: number;
  totalOutputGST: number;
  netGSTPayable: number;
  netGSTRefund: number;     // If output GST < eligible ITC
  expenseBreakdown: Array;
  itcRecords: ITCRecord[];
  salesRecords: SalesProcessed[];
}
```

## 💾 Data Persistence

- **LocalStorage**: Automatic saving of all processed data
- **Key**: `gst_calculator_data`
- **Scope**: Persists across browser sessions
- **Capacity**: Handles datasets with thousands of records

## 🚀 Usage Guide

### Step 1: Upload Datasets
1. Navigate to the **Upload** page
2. Upload Purchase CSV with columns:
   - invoice_no, expense_type, cgst, sgst, igst
   - Optional: total_gst, business_use, business_ratio
3. Upload Sales CSV with columns:
   - invoice_no, cgst, sgst, igst
   - Optional: expense_type, total_gst, business_use
4. Click **Process Datasets** or **Load Sample Data**

### Step 2: View Dashboard
1. Navigate to the **Dashboard** page
2. Review summary cards and metrics
3. Analyze charts and visualizations
4. Check top 20 transactions in the table
5. Click "View all records" to see complete database

### Step 3: Manage Records
1. Navigate to the **Database** page
2. Search for specific invoices
3. Filter by expense type (click on expense card)
4. Download PDF report
5. Export specific records as CSV

## 📝 CSV Format Requirements

### Purchase Dataset
```csv
invoice_no,expense_type,cgst,sgst,igst,total_gst,business_use,business_ratio
PUR-2025-001,raw_material,900,900,0,1800,100,1.00
PUR-2025-002,food,45,45,0,90,0,0.00
PUR-2025-003,mobile,108,108,0,216,70,0.70
```

### Sales Dataset
```csv
invoice_no,expense_type,cgst,sgst,igst,total_gst,business_use
SAL-2025-001,finished_goods,1350,1350,0,2700,100
SAL-2025-002,services,900,900,0,1800,100
```

## 🔒 Validation Rules

### Header Validation
- Purchase: Requires `invoice_no, expense_type, cgst, sgst, igst`
- Sales: Requires `invoice_no, cgst, sgst, igst`

### Data Validation
- No negative GST values allowed
- Invoice numbers must be present
- Expense types must be specified (except sales)
- Business ratio must be 0-1 or business_use 0-100

### Error Handling
- Detailed error messages for validation failures
- Shows first 5 errors to user
- Prevents processing with invalid data
- Toast notifications for user feedback

## 📈 Calculation Examples

### Example 1: Raw Material (100% ITC)
```
Purchase: cgst=900, sgst=900, igst=0
Total GST = 1800
Expense Type: raw_material → Full ITC allowed
Eligible ITC = 1800 (100%)
Blocked ITC = 0
```

### Example 2: Food (0% ITC - Blocked)
```
Purchase: cgst=45, sgst=45, igst=0
Total GST = 90
Expense Type: food → No ITC allowed
Eligible ITC = 0
Blocked ITC = 90 (100%)
```

### Example 3: Mobile (70% Business Use)
```
Purchase: cgst=108, sgst=108, igst=0
Total GST = 216
Business Ratio = 0.70 (70% business use)
Eligible ITC = 216 × 0.70 = 151.20
Blocked ITC = 216 × 0.30 = 64.80
```

### Example 4: Net GST Calculation
```
Total Output GST (Sales) = 50,000
Total Eligible ITC (Purchases) = 35,000
Net GST Payable = 50,000 - 35,000 = 15,000
```

If Eligible ITC > Output GST:
```
Net GST Refund = Eligible ITC - Output GST
```

## 🔄 Workflow Diagram

```
User Uploads Datasets (CSV)
              ↓
    Header & Data Validation
              ↓
     CSV Parsing & Conversion
              ↓
    ITC Calculation Engine
    (Applies GST Rules)
              ↓
  Eligible vs Blocked ITC
  Expense-wise Breakdown
              ↓
   Summary Generation
   (Dashboard Metrics)
              ↓
  Data Storage (localStorage)
   & Redux State
              ↓
  Dashboard & Database
   Visualization
              ↓
  PDF/CSV Export
```

## 📊 Expense Categories

### Full ITC (100%)
- raw_material
- office_supplies
- utilities
- machinery
- equipment
- factory_building
- storage
- manufacturing_supplies
- packaging
- services

### Blocked (0%)
- food
- personal
- entertainment
- passenger_vehicles
- club_memberships

### Partial ITC (based on business_use)
- Any other category

## 🎨 User Interface Features

### Dark/Light Mode Support
- Automatic theme detection
- Tailwind CSS theme variables
- Consistent styling across components

### Responsive Design
- Mobile-friendly layout
- Tablet optimized views
- Desktop enhancements (grid layouts)
- Touch-friendly buttons and inputs

### Accessibility
- Semantic HTML structure
- ARIA labels where needed
- Keyboard navigation support
- Color contrast compliance

## 🧪 Testing

### Sample Data
Available in `public/data/`:
- `purchase_dataset_cleaned.csv` - 200 purchase records
- `sales_dataset_cleaned.csv` - 200 sales records

### Quick Start
1. Click "Load Sample Data" on Upload page
2. Data will be auto-processed
3. View results on Dashboard
4. Explore Database page

## 🛠️ Development

### Installation
```bash
npm install
```

### Development Server
```bash
npm run dev
# Visit http://localhost:8080
```

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Run Tests
```bash
npm run test
npm run test:watch
```

## 📦 Export Capabilities

### PDF Report Contains
- Report generation timestamp
- Summary metrics
- ITC Records table (all transactions)
- Sales Records table (all transactions)
- Professional styling with colors
- Proper formatting for printing

### CSV Export
- ITC Records: invoice_no, expense_type, total_gst, eligible, blocked, itc_percentage
- Sales Records: invoice_no, output_gst
- Timestamped filenames
- Standard CSV format for Excel/Sheets

## ⚠️ Important Notes

1. **Data Persistence**: Data is saved to browser's localStorage, clear browser data will erase records
2. **Data Privacy**: All processing happens client-side, no data sent to servers
3. **File Size**: Recommended max 10MB (handles ~50,000 records)
4. **Business Ratio**: If not provided, defaults to 100% (business_use/100)

## 🐛 Troubleshooting

### Issue: "CSV validation failed"
- Check column headers match exactly (lowercase)
- Ensure required columns are present
- Verify no extra spaces in headers

### Issue: Data not persisting
- Check browser's localStorage is enabled
- Try clearing cache and reloading
- Use "Load Sample Data" to verify functionality

### Issue: Calculations seem wrong
- Verify expense_type is correctly categorized
- Check if business_ratio is within 0-1 range
- Confirm GST values are positive numbers

## 📞 Support

For issues or feature requests, ensure:
1. CSV format matches requirements
2. All required columns are present
3. Data values are valid (no negative numbers)
4. Browser localStorage is enabled
5. JavaScript is enabled in browser

## 📄 License

This project is part of the GST ITC Calculator initiative for Indian businesses.

---

**Version**: 1.0.0  
**Last Updated**: February 2026  
**Build Tool**: Vite  
**Framework**: React 18
