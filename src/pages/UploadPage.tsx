import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, CheckCircle2, AlertCircle, ArrowRight, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { parseCSV, calculateITC, processSales, generateSummary, validatePurchaseHeaders, validateSalesHeaders } from '@/lib/gst-engine';
import type { PurchaseRecord, SalesRecord } from '@/lib/gst-engine';
import { gstStore } from '@/lib/gst-store';
import { toast } from 'sonner';

export default function UploadPage() {
  const navigate = useNavigate();
  const [purchaseFile, setPurchaseFile] = useState<File | null>(null);
  const [salesFile, setSalesFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const handleFile = (setter: (f: File) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setValidationErrors([]);
    
    if (!file) return;
    
    if (!file.name.endsWith('.csv')) {
      toast.error('Please upload a valid CSV file');
      return;
    }
    
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }
    
    setter(file);
    toast.success(`File selected: ${file.name}`);
  };

  const handleProcess = useCallback(async () => {
    if (!purchaseFile || !salesFile) {
      toast.error('Please upload both datasets');
      return;
    }

    setProcessing(true);
    setValidationErrors([]);
    
    try {
      const [purchaseText, salesText] = await Promise.all([
        purchaseFile.text(),
        salesFile.text(),
      ]);

      // Validate headers
      const purchaseValidation = validatePurchaseHeaders(purchaseText);
      const salesValidation = validateSalesHeaders(salesText);

      const errors: string[] = [];
      if (!purchaseValidation.valid) {
        errors.push(`Purchase CSV: ${purchaseValidation.errors.join(', ')}`);
      }
      if (!salesValidation.valid) {
        errors.push(`Sales CSV: ${salesValidation.errors.join(', ')}`);
      }

      if (errors.length > 0) {
        setValidationErrors(errors);
        toast.error('CSV validation failed. Check the headers.');
        setProcessing(false);
        return;
      }

      const purchases = parseCSV<PurchaseRecord>(purchaseText);
      const sales = parseCSV<SalesRecord>(salesText);

      if (purchases.length === 0) {
        toast.error('Purchase dataset appears empty');
        setProcessing(false);
        return;
      }

      if (sales.length === 0) {
        toast.error('Sales dataset appears empty');
        setProcessing(false);
        return;
      }

      // Validate data
      const dataErrors: string[] = [];
      
      purchases.forEach((p, idx) => {
        if (!p.invoice_no) dataErrors.push(`Purchase row ${idx + 1}: Missing invoice_no`);
        if (!p.expense_type) dataErrors.push(`Purchase row ${idx + 1}: Missing expense_type`);
        if ((p.cgst || 0) < 0 || (p.sgst || 0) < 0 || (p.igst || 0) < 0) {
          dataErrors.push(`Purchase row ${idx + 1}: GST values cannot be negative`);
        }
      });

      sales.forEach((s, idx) => {
        if (!s.invoice_no) dataErrors.push(`Sales row ${idx + 1}: Missing invoice_no`);
        if ((s.cgst || 0) < 0 || (s.sgst || 0) < 0 || (s.igst || 0) < 0) {
          dataErrors.push(`Sales row ${idx + 1}: GST values cannot be negative`);
        }
      });

      if (dataErrors.length > 0) {
        setValidationErrors(dataErrors.slice(0, 5));
        toast.error(`Data validation failed. ${dataErrors.length} error(s) found.`);
        setProcessing(false);
        return;
      }

      const itcRecords = calculateITC(purchases);
      const salesRecords = processSales(sales);
      const summary = generateSummary(itcRecords, salesRecords);

      gstStore.setData(itcRecords, salesRecords, summary);
      setProcessed(true);
      toast.success(`✓ Processed ${purchases.length} purchase and ${sales.length} sales records`);
    } catch (error) {
      console.error('Processing error:', error);
      toast.error('Error processing files. Please check the CSV format.');
      setValidationErrors([error instanceof Error ? error.message : 'Unknown error']);
    }
    setProcessing(false);
  }, [purchaseFile, salesFile]);

  const loadSampleData = useCallback(async () => {
    setProcessing(true);
    setValidationErrors([]);
    
    try {
      const [purchaseRes, salesRes] = await Promise.all([
        fetch('/data/purchase_dataset_cleaned.csv'),
        fetch('/data/sales_dataset_cleaned.csv'),
      ]);

      if (!purchaseRes.ok || !salesRes.ok) {
        throw new Error('Failed to load sample data');
      }

      const [purchaseText, salesText] = await Promise.all([
        purchaseRes.text(),
        salesRes.text(),
      ]);

      const purchases = parseCSV<PurchaseRecord>(purchaseText);
      const sales = parseCSV<SalesRecord>(salesText);
      
      if (purchases.length === 0 || sales.length === 0) {
        throw new Error('Sample data is empty');
      }

      const itcRecords = calculateITC(purchases);
      const salesRecords = processSales(sales);
      const summary = generateSummary(itcRecords, salesRecords);

      gstStore.setData(itcRecords, salesRecords, summary);
      setPurchaseFile(new File([purchaseText], 'purchase_dataset_cleaned.csv'));
      setSalesFile(new File([salesText], 'sales_dataset_cleaned.csv'));
      setProcessed(true);
      toast.success('✓ Sample datasets loaded and processed!');
    } catch (error) {
      console.error('Sample data error:', error);
      toast.error('Could not load sample data. Please check if data files exist.');
    }
    setProcessing(false);
  }, []);

  return (
    <div className="container max-w-4xl py-8 md:py-12">
      <div className="mb-8 text-center">
        <h1 className="mb-2 text-3xl font-bold text-foreground">GST ITC Calculator</h1>
        <p className="text-muted-foreground">
          Upload your Purchase and Sales CSV datasets to calculate ITC and GST automatically
        </p>
      </div>

      {validationErrors.length > 0 && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <div className="font-semibold mb-2">Validation Errors:</div>
            <ul className="list-disc list-inside space-y-1">
              {validationErrors.map((err, i) => (
                <li key={i} className="text-sm">{err}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      <Alert className="mb-6 border-blue-200 bg-blue-50">
        <Info className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-sm text-blue-800">
          <strong>Required columns:</strong>
          <br />
          Purchase: invoice_no, expense_type, cgst, sgst, igst (and optionally total_gst, business_use, business_ratio)
          <br />
          Sales: invoice_no, cgst, sgst, igst (and optionally expense_type, total_gst, business_use)
        </AlertDescription>
      </Alert>

      <div className="grid gap-6 md:grid-cols-2">
        <UploadCard
          title="Purchase Dataset"
          description="CSV with invoice numbers, expense types, and GST components"
          file={purchaseFile}
          onChange={handleFile(setPurchaseFile)}
          id="purchase"
        />
        <UploadCard
          title="Sales Dataset"
          description="CSV with invoice numbers and GST totals from sales"
          file={salesFile}
          onChange={handleFile(setSalesFile)}
          id="sales"
        />
      </div>

      <div className="mt-8 flex flex-col items-center gap-4">
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            size="lg"
            onClick={handleProcess}
            disabled={!purchaseFile || !salesFile || processing}
            className="min-w-48"
          >
            {processing ? 'Processing…' : 'Process Datasets'}
          </Button>
          <Button 
            variant="outline" 
            size="lg" 
            onClick={loadSampleData} 
            disabled={processing}
            className="min-w-48"
          >
            Load Sample Data
          </Button>
        </div>

        {processed && (
          <Button
            size="lg"
            onClick={() => navigate('/dashboard')}
            className="mt-2 gap-2"
          >
            View Dashboard <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}

function UploadCard({
  title,
  description,
  file,
  onChange,
  id,
}: {
  title: string;
  description: string;
  file: File | null;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  id: string;
}) {
  return (
    <Card className="relative overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          {file ? (
            <CheckCircle2 className="h-5 w-5 text-green-600" />
          ) : (
            <FileText className="h-5 w-5 text-muted-foreground" />
          )}
          {title}
        </CardTitle>
        <CardDescription className="text-xs">{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <label
          htmlFor={id}
          className="flex cursor-pointer flex-col items-center gap-3 rounded-lg border-2 border-dashed border-border p-8 transition-colors hover:border-primary hover:bg-accent"
        >
          <Upload className="h-8 w-8 text-muted-foreground" />
          <div className="text-center">
            <span className="text-sm font-medium text-foreground">
              {file ? `✓ ${file.name}` : 'Click to upload CSV'}
            </span>
            {!file && <span className="block text-xs text-muted-foreground mt-1">Max 10MB</span>}
          </div>
          <input id={id} type="file" accept=".csv" className="hidden" onChange={onChange} />
        </label>
      </CardContent>
    </Card>
  );
}
