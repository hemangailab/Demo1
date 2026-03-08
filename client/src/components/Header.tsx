import { LineChart, RefreshCw, Play, Pause } from "lucide-react";
import { AddStockDialog } from "./AddStockDialog";
import { Button } from "./ui/button";

interface HeaderProps {
  lastUpdated?: Date;
  isRefetching: boolean;
  onRefresh: () => void;
  autoRefreshEnabled: boolean;
  onToggleAutoRefresh: () => void;
}

export function Header({ lastUpdated, isRefetching, onRefresh, autoRefreshEnabled, onToggleAutoRefresh }: HeaderProps) {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-8 border-b border-border/40 mb-8 animate-enter">
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 p-2.5 rounded-lg text-primary">
            <LineChart className="h-6 w-6" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground">
            Market Intelligence
          </h1>
        </div>
        <p className="text-muted-foreground text-sm md:text-base pl-1">
          Technical ratings and bias analysis dashboard.
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex flex-col items-end text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
             <span>{autoRefreshEnabled ? "Auto-updates every 60s" : "Auto-update paused"}</span>
             {isRefetching && <RefreshCw className="h-3 w-3 animate-spin text-primary" />}
          </div>
          {lastUpdated && (
            <span>Last updated: {lastUpdated.toLocaleTimeString()}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onToggleAutoRefresh}
            className="gap-2"
          >
            {autoRefreshEnabled ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
            {autoRefreshEnabled ? "Pause" : "Resume"}
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onRefresh} 
            disabled={isRefetching}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${isRefetching ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <AddStockDialog />
        </div>
      </div>
    </div>
  );
}
