import { Card } from "./ui/card";
import { Skeleton } from "./ui/skeleton";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { FileText, TrendingUp, Database, Download } from "lucide-react";
import { Button } from "./ui/button";
import type { AnalysisData } from "@/pages/Index";

interface AnalysisResultsProps {
  data: AnalysisData | null;
  isLoading: boolean;
}

export const AnalysisResults = ({ data, isLoading }: AnalysisResultsProps) => {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card className="p-6 shadow-card border-border/50">
          <Skeleton className="h-6 w-32 mb-4" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-3/4 mb-2" />
          <Skeleton className="h-4 w-5/6" />
        </Card>
        <Card className="p-6 shadow-card border-border/50">
          <Skeleton className="h-64 w-full" />
        </Card>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center space-y-4 p-12 bg-card/50 rounded-xl border border-border/30">
          <div className="w-16 h-16 mx-auto bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl flex items-center justify-center">
            <TrendingUp className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-foreground">Ready to analyze</h3>
            <p className="text-sm text-muted-foreground mt-2">
              Upload data and ask a question to get started
            </p>
          </div>
        </div>
      </div>
    );
  }

  const handleDownload = () => {
    const csv = [
      Object.keys(data.tableData[0] || {}).join(","),
      ...data.tableData.map((row) => Object.values(row).join(","))
    ].join("\n");
    
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "analysis-data.csv";
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <Card className="p-6 shadow-elevated border-border/50 bg-gradient-to-br from-card to-card/80">
        <div className="flex items-start gap-3 mb-4">
          <div className="p-2 rounded-lg bg-primary/10">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-foreground mb-1">Analysis Summary</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{data.summary}</p>
          </div>
        </div>
      </Card>

      {/* Chart Card */}
      {data.chartData && data.chartData.length > 0 && (
        <Card className="p-6 shadow-elevated border-border/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-secondary/10">
              <TrendingUp className="w-5 h-5 text-secondary" />
            </div>
            <h3 className="font-semibold text-foreground">Price & Demand Trends</h3>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="year" 
                stroke="hsl(var(--muted-foreground))"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="price" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                dot={{ fill: "hsl(var(--primary))" }}
              />
              <Line 
                type="monotone" 
                dataKey="demand" 
                stroke="hsl(var(--secondary))" 
                strokeWidth={2}
                dot={{ fill: "hsl(var(--secondary))" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Table Card */}
      {data.tableData && data.tableData.length > 0 && (
        <Card className="p-6 shadow-elevated border-border/50">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-accent/10">
                <Database className="w-5 h-5 text-accent" />
              </div>
              <h3 className="font-semibold text-foreground">Filtered Data</h3>
            </div>
            <Button
              onClick={handleDownload}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              Download CSV
            </Button>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {Object.keys(data.tableData[0] || {}).map((key) => (
                    <TableHead key={key} className="font-semibold">
                      {key}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.tableData.slice(0, 10).map((row, idx) => (
                  <TableRow key={idx}>
                    {Object.values(row).map((value, cellIdx) => (
                      <TableCell key={cellIdx}>{String(value)}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {data.tableData.length > 10 && (
              <p className="text-sm text-muted-foreground text-center mt-4">
                Showing 10 of {data.tableData.length} rows
              </p>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};
