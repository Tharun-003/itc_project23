import { useGSTStore } from '@/hooks/use-gst-store';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { AlertCircle, Upload, Database, Download, Search } from 'lucide-react';
import { useState, useMemo } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function DatabasePage() {
  const { itcRecords, salesRecords, summary } = useGSTStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [expenseFilter, setExpenseFilter] = useState<string>('');

  if (!summary) {
    return (
      <div className="container flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold text-foreground">No Records Stored</h2>
        <p className="text-muted-foreground">Process your datasets first to store records.</p>
        <Button asChild>
          <Link to="/">
            <Upload className="mr-2 h-4 w-4" /> Go to Upload
          </Link>
        </Button>
      </div>
    );
  }

  const { expenseBreakdown } = summary;

  // Filter ITC records based on search and expense type
  const filteredITCRecords = useMemo(() => {
    return itcRecords.filter(r => {
      const matchesSearch = r.invoice_no.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           r.expense_type.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesExpense = !expenseFilter || r.expense_type === expenseFilter;
      return matchesSearch && matchesExpense;
    });
  }, [itcRecords, searchTerm, expenseFilter]);

  // Filter sales records based on search
  const filteredSalesRecords = useMemo(() => {
    return salesRecords.filter(r => 
      r.invoice_no.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [salesRecords, searchTerm]);

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const colors = {
      primary: [25, 118, 210],
      success: [56, 142, 60],
      danger: [229, 57, 53],
      light: [245, 245, 245],
    };
    
    // Title
    doc.setFontSize(18);
    doc.setTextColor(...colors.primary);
    doc.text('GST ITC Report', 14, 20);
    
    // Summary Section
    doc.setFontSize(11);
    doc.setTextColor(0, 0, 0);
    doc.text(`Report Generated: ${new Date().toLocaleDateString('en-IN')}`, 14, 30);
    
    doc.setFontSize(13);
    doc.setTextColor(...colors.primary);
    doc.text('Summary', 14, 40);
    
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text(`Total Eligible ITC: ₹${summary.totalEligibleITC.toLocaleString('en-IN')}`, 14, 48);
    doc.text(`Total Blocked ITC: ₹${summary.totalBlockedITC.toLocaleString('en-IN')}`, 14, 55);
    doc.text(`Total Output GST: ₹${summary.totalOutputGST.toLocaleString('en-IN')}`, 14, 62);
    doc.text(`Net GST Payable: ₹${summary.netGSTPayable.toLocaleString('en-IN')}`, 14, 69);

    // ITC Records Table
    doc.setFontSize(13);
    doc.setTextColor(...colors.primary);
    doc.text('ITC Records', 14, 80);
    
    autoTable(doc, {
      startY: 85,
      head: [['Invoice No', 'Expense Type', 'Total GST', 'Eligible', 'Blocked', 'ITC %']],
      body: itcRecords.map(r => [
        r.invoice_no,
        r.expense_type,
        `₹${r.totalGST.toLocaleString('en-IN')}`,
        `₹${r.eligible.toLocaleString('en-IN')}`,
        `₹${r.blocked.toLocaleString('en-IN')}`,
        `${r.itcPercentage || 0}%`,
      ]),
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: colors.primary, textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: colors.light },
      columnStyles: {
        2: { halign: 'right' },
        3: { halign: 'right' },
        4: { halign: 'right' },
        5: { halign: 'center' },
      },
    });

    // Sales Records Table
    const finalY = (doc as any).lastAutoTable?.finalY || 85;
    doc.setFontSize(13);
    doc.setTextColor(...colors.primary);
    doc.text('Sales Records', 14, finalY + 12);
    
    autoTable(doc, {
      startY: finalY + 17,
      head: [['Invoice No', 'Output GST']],
      body: salesRecords.map(r => [
        r.invoice_no,
        `₹${r.outputGST.toLocaleString('en-IN')}`,
      ]),
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: colors.primary, textColor: [255, 255, 255] },
      alternateRowStyles: { fillColor: colors.light },
      columnStyles: {
        1: { halign: 'right' },
      },
    });

    doc.save(`GST_ITC_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const handleDownloadCSV = (type: 'itc' | 'sales') => {
    const records = type === 'itc' ? itcRecords : salesRecords;
    
    if (type === 'itc') {
      const headers = ['Invoice No', 'Expense Type', 'Total GST', 'Eligible', 'Blocked', 'ITC %'];
      const rows = itcRecords.map(r => [
        r.invoice_no,
        r.expense_type,
        r.totalGST,
        r.eligible,
        r.blocked,
        r.itcPercentage || 0,
      ]);
      const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
      downloadFile(csv, `ITC_Records_${new Date().toISOString().split('T')[0]}.csv`);
    } else {
      const headers = ['Invoice No', 'Output GST'];
      const rows = salesRecords.map(r => [r.invoice_no, r.outputGST]);
      const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
      downloadFile(csv, `Sales_Records_${new Date().toISOString().split('T')[0]}.csv`);
    }
  };

  const downloadFile = (content: string, filename: string) => {
    const element = document.createElement('a');
    element.setAttribute('href', `data:text/csv;charset=utf-8,${encodeURIComponent(content)}`);
    element.setAttribute('download', filename);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="container py-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Database className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">Database Storage</h1>
            <p className="text-sm text-muted-foreground">
              {itcRecords.length + salesRecords.length} total records stored
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={handleDownloadPDF} size="sm" variant="outline" className="gap-2">
            <Download className="h-4 w-4" /> Download PDF
          </Button>
        </div>
      </div>

      {/* Expense Breakdown */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Expense-wise ITC Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {expenseBreakdown.map(e => (
              <div 
                key={e.name} 
                className="cursor-pointer rounded-lg border border-border bg-card p-4 transition-all hover:border-primary hover:shadow-sm"
                onClick={() => setExpenseFilter(expenseFilter === e.name ? '' : e.name)}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium capitalize text-foreground">
                    {e.name.replace(/_/g, ' ')}
                  </span>
                  {expenseFilter === e.name && (
                    <Badge variant="secondary" className="text-xs">Active</Badge>
                  )}
                </div>
                <div className="mt-3 space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Eligible:</span>
                    <span className="font-semibold text-primary">
                      ₹{e.eligible.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                  {e.blocked > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Blocked:</span>
                      <span className="font-semibold text-destructive">
                        ₹{e.blocked.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Records Tabs */}
      <Tabs defaultValue="itc">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
          <TabsList>
            <TabsTrigger value="itc">ITC Records ({filteredITCRecords.length})</TabsTrigger>
            <TabsTrigger value="sales">Sales Records ({filteredSalesRecords.length})</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="itc">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle className="text-base">ITC Purchase Records</CardTitle>
                <Button 
                  onClick={() => handleDownloadCSV('itc')} 
                  size="sm" 
                  variant="outline"
                  className="gap-2"
                >
                  <Download className="h-4 w-4" /> CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search invoices or expense types..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                {expenseFilter && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setExpenseFilter('')}
                    className="px-3"
                  >
                    Clear filter
                  </Button>
                )}
              </div>

              <div className="overflow-x-auto border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice No</TableHead>
                      <TableHead>Expense Type</TableHead>
                      <TableHead className="text-right">Total GST</TableHead>
                      <TableHead className="text-right">Eligible ITC</TableHead>
                      <TableHead className="text-right">Blocked ITC</TableHead>
                      <TableHead className="text-right">ITC %</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredITCRecords.length > 0 ? (
                      filteredITCRecords.map(r => (
                        <TableRow key={r.invoice_no}>
                          <TableCell className="font-mono text-sm font-medium">{r.invoice_no}</TableCell>
                          <TableCell className="capitalize text-sm">{r.expense_type.replace(/_/g, ' ')}</TableCell>
                          <TableCell className="text-right text-sm">
                            ₹{r.totalGST.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                          </TableCell>
                          <TableCell className="text-right text-sm font-medium text-primary">
                            ₹{r.eligible.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                          </TableCell>
                          <TableCell className="text-right text-sm font-medium text-destructive">
                            ₹{r.blocked.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                          </TableCell>
                          <TableCell className="text-right text-sm text-muted-foreground">
                            {r.itcPercentage || 0}%
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-sm text-muted-foreground py-8">
                          No records found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
              
              <div className="text-xs text-muted-foreground text-center">
                {filteredITCRecords.length} of {itcRecords.length} records shown
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sales">
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <CardTitle className="text-base">Sales Records</CardTitle>
                <Button 
                  onClick={() => handleDownloadCSV('sales')} 
                  size="sm" 
                  variant="outline"
                  className="gap-2"
                >
                  <Download className="h-4 w-4" /> CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search sales invoices..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="overflow-x-auto border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice No</TableHead>
                      <TableHead className="text-right">Output GST</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSalesRecords.length > 0 ? (
                      filteredSalesRecords.map(r => (
                        <TableRow key={r.invoice_no}>
                          <TableCell className="font-mono text-sm font-medium">{r.invoice_no}</TableCell>
                          <TableCell className="text-right text-sm font-medium">
                            ₹{r.outputGST.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={2} className="text-center text-sm text-muted-foreground py-8">
                          No records found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="text-xs text-muted-foreground text-center">
                {filteredSalesRecords.length} of {salesRecords.length} records shown
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
