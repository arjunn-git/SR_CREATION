"use client";

import { useEffect, useState } from "react";
import {
  Layers,
  AlertTriangle,
  RefreshCw,
  Search,
  ArrowUpDown,
  History,
  CheckCircle2,
  X,
  PlusCircle,
  PackageCheck,
  ShieldAlert,
} from "lucide-react";

interface InventoryItem {
  id: string;
  product_id: string;
  product_name: string;
  product_sku: string;
  variant_name: string;
  sku: string;
  inventory_count: number;
  reserved_count?: number;
  low_stock_threshold: number;
  is_low_stock: boolean;
  options: Record<string, string>;
  image: string | null;
  status?: string;
}

interface InventoryMovement {
  id: string;
  variant_sku?: string;
  change_amount: number;
  previous_count?: number;
  new_count?: number;
  reason: string;
  performed_by: string;
  created_at: string;
}

export default function AdminPortalInventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Adjustment Modal
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [adjustCount, setAdjustCount] = useState<number>(0);
  const [adjustReason, setAdjustReason] = useState<string>("Supplier Restock Intake");
  const [adjusting, setAdjusting] = useState(false);
  const [adjustSuccess, setAdjustSuccess] = useState<string | null>(null);

  const fetchInventory = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (lowStockOnly) params.set("lowStock", "true");
      if (search.trim()) params.set("q", search.trim());

      const res = await fetch(`/api/admin/inventory?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to load inventory");
      }

      setItems(data.items || []);
      setMovements(data.movements || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error fetching inventory");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [lowStockOnly]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchInventory();
  };

  const openAdjustModal = (item: InventoryItem) => {
    setSelectedItem(item);
    setAdjustCount(item.inventory_count);
    setAdjustReason("Supplier Restock Intake");
    setAdjustSuccess(null);
  };

  const handleSaveAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    setAdjusting(true);
    setError(null);

    try {
      const res = await fetch("/api/admin/inventory/adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variant_id: selectedItem.id,
          new_count: Number(adjustCount),
          reason: adjustReason,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to adjust stock");
      }

      setAdjustSuccess("Inventory adjusted and ledger transaction logged.");
      setItems((prev) =>
        prev.map((it) =>
          it.id === selectedItem.id
            ? {
                ...it,
                inventory_count: Number(adjustCount),
                is_low_stock: Number(adjustCount) <= it.low_stock_threshold,
              }
            : it
        )
      );

      setTimeout(() => {
        setSelectedItem(null);
        setAdjustSuccess(null);
        fetchInventory();
      }, 1000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Adjustment error");
    } finally {
      setAdjusting(false);
    }
  };

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8E0D5] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#7C1D32] font-semibold uppercase tracking-wider mb-1">
            <Layers className="h-4 w-4" />
            <span>Stock management</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#1F1215] tracking-tight">
            Inventory
          </h1>
          <p className="text-xs text-[#6B5B5E] mt-1">
            Check stock by variant, record adjustments and find low-stock items.
          </p>
        </div>

        <button
          onClick={fetchInventory}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFFFFF] hover:bg-[#7C1D32] hover:text-[#FAF7F2] text-[#1F1215] border border-[#E8E0D5] text-xs font-semibold transition-all"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-[#7C1D32]" : ""}`} />
          <span>Sync Stock Levels</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch justify-between gap-3 p-3.5 sm:p-4 owner-panel">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setLowStockOnly(false)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              !lowStockOnly
                ? "bg-[#7C1D32]/10 text-[#7C1D32] border border-[#7C1D32]/30 shadow-sm font-semibold"
                : "bg-[#FAF7F2]/70 border border-[#E8E0D5]/80 text-[#6B5B5E] hover:text-[#1F1215] hover:bg-[#FFFFFF]/40"
            }`}
          >
            All variants{!loading && !error && !lowStockOnly && ` (${items.length})`}
          </button>
          <button
            onClick={() => setLowStockOnly(true)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
              lowStockOnly
                ? "bg-amber-400/10 text-amber-800 border border-amber-400/30 shadow-sm font-semibold"
                : "bg-[#FAF7F2]/70 border border-[#E8E0D5]/80 text-amber-800 hover:text-amber-800 hover:bg-amber-100"
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Low stock{!loading && !error && ` (${items.filter((item) => item.is_low_stock).length})`}</span>
          </button>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B5B5E]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SKU, product, or variant" aria-label="Search inventory"
            className="w-full h-9 pl-9 pr-4 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] text-xs text-[#1F1215] placeholder:text-[#6B5B5E]/60 focus:outline-none focus:border-[#7C1D32]/60 focus:ring-1 focus:ring-[#7C1D32]/30"
          />
        </form>
      </div>

      {/* Inventory Items Table */}
      <div className="owner-panel overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-xs text-[#6B5B5E]">
            <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-[#7C1D32]" />
            Reading atomic inventory balances...
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm">
            <p role="alert" className="text-rose-800">
              <AlertTriangle className="size-6 mx-auto mb-2" aria-hidden="true" /> {error}
            </p>
            <button type="button" className="atelier-text-link mt-3" onClick={() => void fetchInventory()}>Try again</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table role="table" aria-label="Stock by variant" className="owner-responsive-table w-full text-left text-xs">
              <thead role="rowgroup" className="bg-[#FAF7F2] border-b border-[#E8E0D5]/60 text-[#6B5B5E] text-[11px] uppercase tracking-wider font-semibold">
                <tr role="row">
                  <th role="columnheader" className="py-3 px-4 font-semibold">Item &amp; Variant</th>
                  <th role="columnheader" className="py-3 px-4 font-semibold">SKU Code</th>
                  <th role="columnheader" className="py-3 px-4 font-semibold">Available Quantity</th>
                  <th role="columnheader" className="py-3 px-4 font-semibold">Reserved Cart Stock</th>
                  <th role="columnheader" className="py-3 px-4 font-semibold">Safety Threshold</th>
                  <th role="columnheader" className="py-3 px-4 font-semibold">Status</th>
                  <th role="columnheader" className="py-3 px-4 text-right font-semibold">Quick Action</th>
                </tr>
              </thead>
              <tbody role="rowgroup" className="divide-y divide-[#E8E0D5]/40">
                {items.length === 0 ? (
                  <tr role="row">
                    <td role="cell" colSpan={7} className="py-12 text-center text-[#6B5B5E]">
                      No inventory items found matching your filter criteria.
                    </td>
                  </tr>
                ) : (
                  items.map((it) => (
                    <tr role="row" key={it.id} className="hover:bg-[#FFFFFF]/20 transition-colors">
                      <td role="cell" className="py-3.5 px-4">
                        <div className="font-semibold text-[#1F1215]">{it.product_name}</div>
                        <div className="text-[11px] text-[#7C1D32] mt-0.5">{it.variant_name}</div>
                      </td>
                      <td role="cell" className="py-3.5 px-4 font-mono font-medium text-[#1F1215]"><span className="owner-mobile-label" aria-hidden="true">SKU</span><div className="owner-cell-value">{it.sku}</div></td>
                      <td role="cell" className="py-3.5 px-4"><span className="owner-mobile-label" aria-hidden="true">Available</span><div className="owner-cell-value">
                        <span
                          className={`font-mono font-semibold text-xs ${
                            it.is_low_stock ? "text-amber-800" : "text-emerald-800"
                          }`}
                        >
                          {it.inventory_count} units
                        </span>
                      </div></td>
                      <td role="cell" className="py-3.5 px-4 font-mono text-[#6B5B5E]"><span className="owner-mobile-label" aria-hidden="true">Reserved stock</span><div className="owner-cell-value">
                        {it.reserved_count || 0}
                      </div></td>
                      <td role="cell" className="py-3.5 px-4 font-mono text-[#6B5B5E]"><span className="owner-mobile-label" aria-hidden="true">Low-stock threshold</span><div className="owner-cell-value">
                        {it.low_stock_threshold} units
                      </div></td>
                      <td role="cell" className="py-3.5 px-4"><span className="owner-mobile-label" aria-hidden="true">Status</span><div className="owner-cell-value">
                        {it.is_low_stock ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-800 border border-amber-200">
                            <AlertTriangle className="h-3 w-3" /> Low Stock Warning
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <CheckCircle2 className="h-3 w-3" /> Optimal Stock
                          </span>
                        )}
                      </div></td>
                      <td role="cell" className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openAdjustModal(it)}
                          className="px-2.5 py-1 rounded-lg bg-[#FAF7F2] hover:bg-[#FFFFFF] text-[#1F1215] hover:text-[#7C1D32] border border-[#E8E0D5] hover:border-[#7C1D32]/50 text-xs font-medium transition-colors inline-flex items-center gap-1.5"
                        >
                          <ArrowUpDown className="h-3.5 w-3.5" />
                          <span>Adjust Balance</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Inventory Movement History Log */}
      <div className="p-5 sm:p-6 owner-panel space-y-4">
        <h2 className="text-xs font-bold text-[#1F1215] uppercase tracking-wider flex items-center gap-2">
          <History className="h-4 w-4 text-[#7C1D32]" />
          <span>Stock adjustment history</span>
        </h2>

        {movements.length === 0 ? (
          <div className="py-8 text-center text-xs text-[#6B5B5E]">
            {error ? "Adjustment history is unavailable." : "No stock adjustments recorded yet."}
          </div>
        ) : (
          <div className="divide-y divide-[#E8E0D5]/40">
            {movements.slice(0, 8).map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <span className="font-mono font-medium text-[#7C1D32]">{m.variant_sku}</span>
                  <span className="text-[#6B5B5E] ml-2 font-normal">— {m.reason}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={`font-mono font-semibold ${
                      m.change_amount > 0 ? "text-emerald-800" : "text-rose-800"
                    }`}
                  >
                    {m.change_amount > 0 ? `+${m.change_amount}` : m.change_amount} units
                  </span>
                  <span className="text-[11px] text-[#6B5B5E]">
                    {new Date(m.created_at).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Adjust Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#FAF7F2] border border-[#E8E0D5] p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E8E0D5] pb-4">
              <div>
                <div className="text-xs text-[#7C1D32] font-semibold">Inventory Adjustment</div>
                <div className="text-base font-bold text-[#1F1215]">{selectedItem.product_name}</div>
                <div className="text-xs font-mono text-[#6B5B5E]">SKU: {selectedItem.sku}</div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="p-1 rounded-lg text-[#6B5B5E] hover:text-[#1F1215] bg-[#FFFFFF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {adjustSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                <span>{adjustSuccess}</span>
              </div>
            )}

            <form onSubmit={handleSaveAdjustment} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#1F1215]">New Available Stock Count</label>
                <input
                  type="number"
                  required
                  min={0}
                  value={adjustCount}
                  onChange={(e) => setAdjustCount(Number(e.target.value))}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] text-xs font-mono text-[#7C1D32] font-bold focus:outline-none focus:border-[#7C1D32]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#1F1215]">Reason / Ledger Entry</label>
                <select
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] text-xs text-[#1F1215] focus:outline-none focus:border-[#7C1D32]"
                >
                  <option value="Supplier Restock Intake">Supplier Restock Intake</option>
                  <option value="Physical Warehouse Inventory Audit">Physical Warehouse Inventory Audit</option>
                  <option value="Damaged / Scrapped Units">Damaged / Scrapped Units</option>
                  <option value="Customer Return Restock">Customer Return Restock</option>
                  <option value="Dropship Stock Adjustment">Dropship Stock Adjustment</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="px-4 py-2 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] text-xs font-semibold text-[#6B5B5E]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={adjusting}
                  className="px-5 py-2 rounded-xl bg-[#7C1D32] hover:bg-[#461224] text-[#FAF7F2] font-bold text-xs transition-all shadow-lg shadow-[#7C1D32]/10 disabled:opacity-50"
                >
                  {adjusting ? "Saving..." : "Confirm Adjustment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
