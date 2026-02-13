# GST ITC Calculator - Quick Start Guide

## 🚀 Getting Started in 5 Minutes

### 1. Start the Application
```bash
cd itc-smart-calc-main
npm install
npm run dev
```
Visit: `http://localhost:8080`

### 2. Load Sample Data (Quickest Way)
- Click **"Load Sample Data"** button on the Upload page
- Wait for processing to complete
- You'll see a success notification

### 3. View the Dashboard
- Click **Dashboard** in the navigation
- See summary cards with:
  - Total Eligible ITC
  - Total Blocked ITC
  - Total Output GST
  - Net GST Payable
- Review charts and top transactions

### 4. Explore Records
- Click **Database** in the navigation
- Search for invoices
- Filter by expense type
- Download reports

## 📤 Upload Your Own Data

### Prepare Your Files

**Purchase CSV** (`purchase.csv`)
```csv
invoice_no,expense_type,cgst,sgst,igst,total_gst,business_use,business_ratio
PUR-001,raw_material,900,900,0,1800,100,1.00
PUR-002,food,45,45,0,90,0,0.00
PUR-003,office_supplies,180,180,0,360,100,1.00
PUR-004,mobile,108,108,0,216,70,0.70
```

**Sales CSV** (`sales.csv`)
```csv
invoice_no,expense_type,cgst,sgst,igst,total_gst,business_use
SAL-001,finished_goods,1350,1350,0,2700,100
SAL-002,services,900,900,0,1800,100
```

### Upload Steps
1. Go to **Upload** page (or refresh)
2. Click on Purchase box → Select `purchase.csv`
3. Click on Sales box → Select `sales.csv`
4. Click **"Process Datasets"**
5. Wait for success message
6. Click **"View Dashboard"**

## 📊 Understanding the Results

### Summary Cards

| Card | Meaning | Example |
|------|---------|---------|
| **Eligible ITC** | Tax credit you can claim | ₹35,000 |
| **Blocked ITC** | Tax credit NOT allowed | ₹5,000 |
| **Output GST** | Tax collected from customers | ₹50,000 |
| **Net GST Payable** | Amount to pay government | ₹15,000 |

### Key Questions Answered
- **How much ITC can I claim?** → See "Eligible ITC"
- **How much must I pay?** → See "Net GST Payable"
- **What couldn't be claimed?** → See "Blocked ITC"
- **Why was this blocked?** → Check expense type in database

## 🎯 Expense Type Rules

### 100% ITC Allowed (Full Credit)
- ✅ Raw materials
- ✅ Office supplies
- ✅ Factory equipment
- ✅ Professional services

### 0% ITC (No Credit)
- ❌ Food & beverages
- ❌ Personal items
- ❌ Entertainment
- ❌ Company cars (with driver)

### Partial ITC (Based on Usage)
- 📊 Mobile phone (70% business use = 70% ITC)
- 📊 Vehicle (40% business use = 40% ITC)
- 📊 Any mixed-use item

## 💡 Tips & Tricks

### Data Validation
- ✅ Check your CSV has correct columns
- ✅ Ensure no negative values
- ✅ Verify invoice numbers exist
- ✅ Check business_ratio is 0-1 (or use 0-100 for percentage)

### Searching Records
- **Find by invoice**: Type "PUR-001" or "SAL-002"
- **Find by type**: Type "raw_material" or "services"
- **Filter by category**: Click any expense box in Database

### Downloading Reports
- **Get PDF**: Click "Download PDF" button
- **Get CSV**: Click "CSV" button next to record table
- **All data**: Export includes all transactions

## ⚠️ Common Issues

### "CSV validation failed"
**Problem**: Column names don't match
**Solution**: Use exact names (lowercase):
- Required: `invoice_no, expense_type, cgst, sgst, igst`
- Check for typos or spaces

### "No data showing"
**Problem**: CSV parsed but columns empty
**Solution**: 
- Verify data values are in correct columns
- Check no leading/trailing spaces in values
- Ensure numeric columns have valid numbers

### "Wrong calculation"
**Problem**: ITC amount seems incorrect
**Solution**:
- Check `expense_type` spelling
- Verify `business_ratio` is 0-1 (or `business_use` is 0-100)
- Look for ❌ blocked expenses (food, personal, etc.)

## 📱 Features You Can Use

### Search & Filter
- Search any invoice number
- Search expense type
- Click expense card to filter by type
- Clear filters with "Clear filter" button

### Export Data
- **PDF**: Full report with all details
- **CSV (ITC)**: All purchase records
- **CSV (Sales)**: All sales records

### View Details
- See ITC % for each transaction
- Check eligible vs blocked breakdown
- Review expense-wise summary
- Compare output GST vs ITC

## 🔄 Workflow Example

### Scenario: Monthly GST Calculation

1. **Prepare Data**
   - Export purchases from accounting: `purchases.csv`
   - Export sales from accounting: `sales.csv`

2. **Upload**
   - Go to Upload page
   - Select both CSV files
   - Click Process

3. **Review**
   - Go to Dashboard
   - Check summary cards
   - Review charts

4. **Validate**
   - Go to Database
   - Search any suspicious entries
   - Filter by expense type

5. **Export Report**
   - Download PDF
   - Send to CA/accountant
   - Keep for records

## 📊 Sample Data Walkthrough

### If You Load Sample Data:
- **200 purchase invoices** with various categories
- **200 sales invoices** with output GST
- **₹35,000+ total eligible ITC** to claim
- **₹5,000+ blocked ITC** examples

### What to Look For:
1. Raw materials section (100% ITC)
2. Food expense section (0% ITC)
3. Partial ITC examples (mobile, utilities)
4. See how refund is calculated

## 🆘 Need Help?

### Data Format Questions
- Check column names in CSV header
- Ensure numbers are not formatted with symbols
- Verify no extra commas or quotes

### Calculation Questions
- Blocked expenses: Always 0% (food, personal, etc.)
- Full eligibility: Always 100% (raw materials, etc.)
- Partial: Based on business_ratio provided

### Technical Issues
- Clear browser cache/cookies
- Reload the page
- Try "Load Sample Data" to verify app works
- Check console for error messages

## 📝 Quick Reference

### Column Names (MUST be exact)
```
Purchase CSV:
- invoice_no (required)
- expense_type (required)
- cgst (required)
- sgst (required)
- igst (required)
- total_gst (optional)
- business_use (optional)
- business_ratio (optional)

Sales CSV:
- invoice_no (required)
- cgst (required)
- sgst (required)
- igst (required)
- expense_type (optional)
- total_gst (optional)
- business_use (optional)
```

### Expense Types (Examples)
```
Full ITC (100%):
- raw_material
- office_supplies
- utilities
- machinery
- equipment

No ITC (0%):
- food
- personal
- entertainment
- passenger_vehicles
- club_memberships

Partial (use business_ratio):
- mobile
- vehicle
- equipment (mixed use)
```

### Formulas Used
```
Total GST = CGST + SGST + IGST
Eligible ITC = Total GST × Business Ratio
Blocked ITC = Total GST - Eligible ITC
Output GST = Sum of all sales GST
Net GST = Output GST - Eligible ITC
(Refund if negative)
```

---

**That's it!** You're ready to use the GST ITC Calculator. 🎉

For detailed information, see [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md)
