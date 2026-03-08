import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type StockAnalysis } from "@shared/routes";
import { type InsertStock } from "@shared/schema";

// GET /api/stocks
export function useStocks(autoRefreshEnabled: boolean = true) {
  return useQuery({
    queryKey: [api.stocks.list.path],
    queryFn: async () => {
      const res = await fetch(api.stocks.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch stocks");
      return api.stocks.list.responses[200].parse(await res.json());
    },
    // Auto-refresh every 60 seconds, only runs when enabled
    refetchInterval: autoRefreshEnabled ? 60000 : false,
    refetchOnWindowFocus: true, // Refresh once when the user comes back to the app/logs in
  });
}

// POST /api/stocks
export function useCreateStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertStock) => {
      const res = await fetch(api.stocks.create.path, {
        method: api.stocks.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.stocks.create.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error("Failed to create stock");
      }
      return api.stocks.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.stocks.list.path] });
    },
  });
}

// DELETE /api/stocks/:id
export function useDeleteStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.stocks.delete.path, { id });
      const res = await fetch(url, {
        method: api.stocks.delete.method,
        credentials: "include",
      });
      
      if (!res.ok) {
         if (res.status === 404) {
            throw new Error("Stock not found");
         }
         throw new Error("Failed to delete stock");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.stocks.list.path] });
    },
  });
}
