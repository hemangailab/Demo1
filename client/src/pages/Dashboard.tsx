import { useState, useMemo } from "react";
import { useStocks } from "@/hooks/use-stocks";
import { StockTable } from "@/components/StockTable";
import { Header } from "@/components/Header";
import { AlertCircle, Search, Filter } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

export default function Dashboard() {
  const [autoRefreshEnabled, setAutoRefreshEnabled] = useState(true);
  const { data: stocks, isLoading, error, isRefetching, dataUpdatedAt, refetch } = useStocks(autoRefreshEnabled);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [priceFilter, setPriceFilter] = useState("all");
  const [ratingPeriod, setRatingPeriod] = useState<"daily" | "weekly" | "monthly">("daily");

  const filteredStocks = useMemo(() => {
    if (!stocks) return [];
    
    return stocks.filter(stock => {
      const matchesSearch = stock.symbol.toLowerCase().includes(search.toLowerCase());
      
      const currentRating = ratingPeriod === "daily" ? stock.dailyRating : 
                            ratingPeriod === "weekly" ? stock.weeklyRating : 
                            stock.monthlyRating;

      const matchesRating = ratingFilter === "all" || 
        (ratingFilter === "3" && currentRating === 3) ||
        (ratingFilter === "2" && currentRating === 2) ||
        (ratingFilter === "1" && currentRating === 1) ||
        (ratingFilter === "0" && currentRating === 0) ||
        (ratingFilter === "-1" && currentRating === -1) ||
        (ratingFilter === "-2" && currentRating === -2) ||
        (ratingFilter === "-3" && currentRating === -3) ||
        (ratingFilter === "bullish" && currentRating > 0) ||
        (ratingFilter === "bearish" && currentRating < 0);

      const matchesPrice = priceFilter === "all" ||
        (priceFilter === "low" && stock.price < 50) ||
        (priceFilter === "mid" && stock.price >= 50 && stock.price < 200) ||
        (priceFilter === "high" && stock.price >= 200);

      return matchesSearch && matchesRating && matchesPrice;
    });
  }, [stocks, search, ratingFilter, priceFilter, ratingPeriod]);

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-10">
      <div className="max-w-7xl mx-auto space-y-6">
        <Header 
          lastUpdated={dataUpdatedAt ? new Date(dataUpdatedAt) : undefined} 
          isRefetching={isRefetching}
          onRefresh={() => refetch()}
          autoRefreshEnabled={autoRefreshEnabled}
          onToggleAutoRefresh={() => setAutoRefreshEnabled(!autoRefreshEnabled)}
        />

        {error ? (
          <Alert variant="destructive" className="animate-enter">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Failed to load market data</AlertTitle>
            <AlertDescription>
              {(error as Error).message}. Please try refreshing the page later.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-enter" style={{ animationDelay: '0.1s' }}>
              <div className="relative group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  placeholder="Search symbol..."
                  className="pl-9 h-10 border-border/60"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
                <Select value={ratingPeriod} onValueChange={(v: any) => setRatingPeriod(v)}>
                  <SelectTrigger className="h-10 border-border/60">
                    <SelectValue placeholder="Period" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={ratingFilter} onValueChange={setRatingFilter}>
                  <SelectTrigger className="h-10 border-border/60">
                    <SelectValue placeholder="Rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Ratings</SelectItem>
                    <SelectItem value="bullish">Any Bullish (&gt;0)</SelectItem>
                    <SelectItem value="bearish">Any Bearish (&lt;0)</SelectItem>
                    <SelectItem value="3">3 (Strong)</SelectItem>
                    <SelectItem value="2">2</SelectItem>
                    <SelectItem value="1">1</SelectItem>
                    <SelectItem value="0">0 (Neutral)</SelectItem>
                    <SelectItem value="-1">-1</SelectItem>
                    <SelectItem value="-2">-2</SelectItem>
                    <SelectItem value="-3">-3 (Strong)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <div className="h-4 w-4 text-muted-foreground shrink-0">$</div>
                <Select value={priceFilter} onValueChange={setPriceFilter}>
                  <SelectTrigger className="h-10 border-border/60">
                    <SelectValue placeholder="Filter Price" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Prices</SelectItem>
                    <SelectItem value="low">Under $50</SelectItem>
                    <SelectItem value="mid">$50 - $200</SelectItem>
                    <SelectItem value="high">Over $200</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="animate-enter" style={{ animationDelay: '0.2s' }}>
              <StockTable stocks={filteredStocks} isLoading={isLoading} />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 text-xs text-muted-foreground border-t border-border/40">
              <div className="flex gap-2 items-center">
                <span className="w-3 h-3 rounded-full bg-green-100 border border-green-200 block"></span>
                <span>Positive Rating / Upside</span>
              </div>
              <div className="flex gap-2 items-center">
                <span className="w-3 h-3 rounded-full bg-red-100 border border-red-200 block"></span>
                <span>Negative Rating / Downside</span>
              </div>
              <div className="flex gap-2 items-center">
                <span className="w-3 h-3 rounded-full bg-gray-100 border border-gray-200 block"></span>
                <span>Neutral / No Change</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
