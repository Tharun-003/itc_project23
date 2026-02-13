import { useGSTStore } from '@/hooks/use-gst-store';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { IndianRupee, TrendingUp, TrendingDown, AlertCircle, Upload, RefreshCw } from 'lucide-react';

const PIE_COLORS = [
  'hsl(258, 89%, 66%)',
  'hsl(270, 95%, 75%)',
  'hsl(234, 89%, 73%)',
  'hsl(255, 91%, 76%)',
  'hsl(240, 3%, 46%)',
  'hsl(200, 80%, 60%)',
  'hsl(160, 80%, 60%)',
  'hsl(30, 80%, 60%)',
];

export default function DashboardPage() {
  const { summary, itcRecords, clear } = useGSTStore();

  if (!summary) {
    return (
      <div className="container flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <AlertCircle className="h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold text-foreground">No Data Available</h2>
        <p className="text-muted-foreground">Upload your datasets first to see the dashboard.</p>
        <Button asChild>
          <Link to="/">
            <Upload className="mr-2 h-4 w-4" /> Go to Upload
          </Link>
        </Button>
      </div>
    );
  }

  const { 
    totalEligibleITC, 
    totalBlockedITC, 
    totalOutputGST, 
    netGSTPayable,
    netGSTRefund,
    expenseBreakdown 
  } = summary;

  const barData = [
    { name: 'Eligible ITC', value: totalEligibleITC },
    { name: 'Blocked ITC', value: totalBlockedITC },
    { name: 'Output GST', value: totalOutputGST },
    { name: 'Net Payable', value: netGSTPayable },
  ];

  const pieData = expenseBreakdown.map(e => ({
    name: e.name.replace(/_/g, ' '),
    value: Math.round((e.eligible + e.blocked) * 100) / 100,
  }));

  return (
    <div className="container py-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">GST Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {itcRecords.length} invoices processed • {new Date().toLocaleDateString()}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to="/">
              <Upload className="mr-2 h-4 w-4" /> New Upload
            </Link>
          </Button>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => {
              clear();
              window.location.href = '/';
            }}
          >
            <RefreshCw className="mr-2 h-4 w-4" /> Clear Data
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard 
          title="Eligible ITC" 
          value={totalEligibleITC} 
          icon={<TrendingUp className="h-5 w-5" />} 
          description="Amount available for credit"
        />
        <SummaryCard 
          title="Blocked ITC" 
          value={totalBlockedITC} 
          icon={<TrendingDown className="h-5 w-5" />} 
          variant="destructive"
          description="Cannot be claimed as credit"
        />
        <SummaryCard 
          title="Output GST" 
          value={totalOutputGST} 
          icon={<IndianRupee className="h-5 w-5" />} 
          description="Total GST received on sales"
        />
        <SummaryCard 
          title={netGSTRefund > 0 ? "GST Refund" : "Net GST Payable"} 
          value={netGSTRefund > 0 ? netGSTRefund : netGSTPayable} 
          icon={<IndianRupee className="h-5 w-5" />} 
          variant={netGSTRefund > 0 ? "default" : (netGSTPayable > 0 ? 'destructive' : 'default')}
          description={netGSTRefund > 0 ? "Refund due" : "Amount payable to GST"}
        />
      </div>

      {/* Charts */}
      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">GST Analysis</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip 
                  formatter={(v: number) => `₹${v.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
                  contentStyle={{ backgroundColor: 'var(--background)', border: '1px solid var(--border)' }}
                />
                <Bar dataKey="value" fill="hsl(258, 89%, 66%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Expense-wise GST Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie 
                  data={pieData} 
                  dataKey="value" 
                  nameKey="name" 
                  cx="50%" 
                  cy="50%" 
                  outerRadius={100} 
                  label={({ name, value }) => `${name}: ₹${value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v: number) => `₹${v.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Expense Breakdown */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-base">Expense-wise ITC Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {expenseBreakdown.map(e => (
              <div key={e.name} className="rounded-lg border border-border bg-card p-4">
                <div className="text-sm font-medium capitalize text-foreground mb-2">
                  {e.name.replace(/_/g, ' ')}
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-sm">
                    <div className="text-xs text-muted-foreground">Eligible</div>
                    <div className="text-lg font-semibold text-primary">
                      ₹{e.eligible.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </div>
                  </div>
                  {e.blocked > 0 && (
                    <div className="text-sm">
                      <div className="text-xs text-muted-foreground">Blocked</div>
                      <div className="text-lg font-semibold text-destructive">
                        ₹{e.blocked.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Invoice Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Purchase Invoice Details</CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            Showing {Math.min(20, itcRecords.length)} of {itcRecords.length} records
          </p>
        </CardHeader>
        <CardContent className="overflow-x-auto">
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
              {itcRecords.slice(0, 20).map(r => (
                <TableRow key={r.invoice_no}>
                  <TableCell className="font-mono text-sm font-medium">{r.invoice_no}</TableCell>
                  <TableCell className="capitalize text-sm">{r.expense_type.replace(/_/g, ' ')}</TableCell>
                  <TableCell className="text-right text-sm">₹{r.totalGST.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</TableCell>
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
              ))}
            </TableBody>
          </Table>
          {itcRecords.length > 20 && (
            <div className="mt-4 flex justify-center">
              <Button variant="outline" size="sm" asChild>
                <Link to="/database">View all {itcRecords.length} records</Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  icon,
  variant = 'default',
  description = '',
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  variant?: 'default' | 'destructive';
  description?: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${variant === 'destructive' ? 'bg-destructive/10 text-destructive' : 'bg-primary/10 text-primary'}`}>
          {icon}
        </div>
        <div className="flex-1">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold text-foreground">₹{value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</p>
          {description && <p className="text-xs text-muted-foreground mt-1">{description}</p>}
        </div>
      </CardContent>
    </Card>
  );
}
