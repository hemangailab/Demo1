import { useMemo } from "react";
import { type StockAnalysis } from "@shared/schema";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2, TrendingUp, TrendingDown, Minus } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useDeleteStock } from "@/hooks/use-stocks";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { LineChart, Line, ResponsiveContainer, YAxis } from "recharts";

interface StockTableProps {
  stocks: StockAnalysis[];
  isLoading: boolean;
}

export function StockTable({ stocks, isLoading }: StockTableProps) {
  const { mutate: deleteStock } = useDeleteStock();
  const { toast } = useToast();

  const handleDelete = (id: number, symbol: string) => {
    deleteStock(id, {
      onSuccess: () => {
        toast({
          title: "Stock Removed",
          description: `${symbol} has been removed from your dashboard.`,
        });
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: "Error",
          description: error.message,
        });
      },
    });
  };

  const getRatingColor = (rating: number) => {
    if (rating > 0) return "rating-positive";
    if (rating < 0) return "rating-negative";
    return "rating-neutral";
  };

  const formatPercent = (val: number) => `${val > 0 ? "+" : ""}${val.toFixed(2)}%`;
  const formatCurrency = (val: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val);

  if (isLoading && stocks.length === 0) {
    return (
      <div className="w-full h-64 flex items-center justify-center border rounded-xl bg-card">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm font-medium animate-pulse">Fetching market data...</p>
        </div>
      </div>
    );
  }

  if (stocks.length === 0) {
    return (
      <div className="w-full py-20 flex flex-col items-center justify-center border border-dashed rounded-xl bg-muted/20">
        <div className="bg-muted p-4 rounded-full mb-4">
          <TrendingUp className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3 className="text-xl font-bold font-display text-foreground">No stocks tracked yet</h3>
        <p className="text-muted-foreground mt-2 max-w-sm text-center">
          Add your first stock symbol to see real-time technical analysis and ratings.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-card text-card-foreground shadow-sm overflow-hidden animate-enter">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50 border-b border-border/60">
              <TableHead className="w-[120px] font-bold text-foreground">Symbol</TableHead>
              <TableHead className="w-[100px] font-bold text-foreground">Trend (30d)</TableHead>
              <TableHead className="text-center font-bold text-foreground">Daily Rating</TableHead>
              <TableHead className="text-center font-bold text-foreground">Weekly Rating</TableHead>
              <TableHead className="text-center font-bold text-foreground">Monthly Rating</TableHead>
              <TableHead className="font-bold text-foreground">Daily Bias</TableHead>
              <TableHead className="font-bold text-foreground">Weekly Bias</TableHead>
              <TableHead className="font-bold text-foreground">Monthly Bias</TableHead>
              <TableHead className="text-right font-bold text-foreground">Price</TableHead>
              <TableHead className="text-right font-bold text-foreground">Change %</TableHead>
              <TableHead className="text-right font-bold text-muted-foreground text-xs">52W High</TableHead>
              <TableHead className="text-right font-bold text-muted-foreground text-xs">52W Low</TableHead>
              <TableHead className="text-right font-bold text-foreground text-xs">High Upside</TableHead>
              <TableHead className="text-right font-bold text-foreground text-xs">Low Upside</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {stocks.map((stock) => (
              <TableRow key={stock.id} className="hover:bg-muted/30 transition-colors">
                <TableCell className="font-bold font-mono text-base">{stock.symbol}</TableCell>
                <TableCell className="h-[40px] w-[100px] py-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={stock.sparkline.map((p, i) => ({ value: p }))}>
                      <YAxis domain={['dataMin', 'dataMax']} hide />
                      <Line 
                        type="monotone" 
                        dataKey="value" 
                        stroke={stock.changePct >= 0 ? "#10b981" : "#ef4444"} 
                        strokeWidth={2} 
                        dot={false} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </TableCell>
                
                {/* Ratings */}
                <TableCell className="p-2">
                  <span className={cn("rating-badge", getRatingColor(stock.dailyRating))}>
                    {stock.dailyRating}
                  </span>
                </TableCell>
                <TableCell className="p-2">
                  <span className={cn("rating-badge", getRatingColor(stock.weeklyRating))}>
                    {stock.weeklyRating}
                  </span>
                </TableCell>
                <TableCell className="p-2">
                  <span className={cn("rating-badge", getRatingColor(stock.monthlyRating))}>
                    {stock.monthlyRating}
                  </span>
                </TableCell>

                {/* Biases */}
                <TableCell className="text-xs font-medium text-muted-foreground whitespace-nowrap">{stock.dailyBias}</TableCell>
                <TableCell className="text-xs font-medium text-muted-foreground whitespace-nowrap">{stock.weeklyBias}</TableCell>
                <TableCell className="text-xs font-medium text-muted-foreground whitespace-nowrap">{stock.monthlyBias}</TableCell>

                {/* Price Data */}
                <TableCell className="text-right font-mono font-medium">{formatCurrency(stock.price)}</TableCell>
                <TableCell className={cn(
                  "text-right font-mono font-bold",
                  stock.changePct > 0 ? "text-green-600 dark:text-green-400" : 
                  stock.changePct < 0 ? "text-red-600 dark:text-red-400" : "text-muted-foreground"
                )}>
                  {formatPercent(stock.changePct)}
                </TableCell>
                
                {/* 52 Week Data */}
                <TableCell className="text-right text-xs text-muted-foreground font-mono">{formatCurrency(stock.high52)}</TableCell>
                <TableCell className="text-right text-xs text-muted-foreground font-mono">{formatCurrency(stock.low52)}</TableCell>
                
                {/* Upside/Downside */}
                <TableCell className={cn(
                  "text-right text-xs font-mono",
                  stock.high52Upside > 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                )}>
                  {formatPercent(stock.high52Upside)}
                </TableCell>
                <TableCell className={cn(
                  "text-right text-xs font-mono",
                  stock.low52Upside > 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                )}>
                  {formatPercent(stock.low52Upside)}
                </TableCell>

                {/* Actions */}
                <TableCell>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remove {stock.symbol}?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will remove {stock.symbol} from your dashboard. You can always add it back later.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={() => handleDelete(stock.id, stock.symbol)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Remove
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
