import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateStock } from "@/hooks/use-stocks";
import { insertStockSchema, type InsertStock } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Plus, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function AddStockDialog() {
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useCreateStock();
  const { toast } = useToast();

  const form = useForm<InsertStock>({
    resolver: zodResolver(insertStockSchema),
    defaultValues: {
      symbol: "",
    },
  });

  const onSubmit = (data: InsertStock) => {
    // Force uppercase for cleaner data
    const normalizedData = { ...data, symbol: data.symbol.toUpperCase() };
    
    mutate(normalizedData, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
        toast({
          title: "Stock Added",
          description: `${normalizedData.symbol} is now being tracked.`,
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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          className="gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all font-semibold"
        >
          <Plus className="h-4 w-4" />
          Add Stock
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">Add New Stock</DialogTitle>
          <DialogDescription>
            Enter a stock symbol (e.g., AAPL, NVDA) to start tracking its technical analysis.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 pt-4">
            <FormField
              control={form.control}
              name="symbol"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="font-bold text-foreground/80">Stock Symbol</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g. MSFT" 
                      className="text-lg font-mono uppercase placeholder:normal-case"
                      autoComplete="off"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={isPending} className="w-full font-bold">
                {isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  "Track Stock"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
