"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  PlusCircle,
  Search,
  ExternalLink,
  Edit,
  Trash2,
  AlertCircle,
  RefreshCw,
  Archive,
} from "lucide-react";
import type { Product, Category, ProductVariant } from "@/lib/types/database";

type ProductWithDetails = Product & {
  category?: Category;
  variants?: ProductVariant[];
};

export default function AdminPortalProductsPage() {
  const [products, setProducts] = useState<ProductWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [actionId, setActionId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (search.trim()) params.set("q", search.trim());

      const res = await fetch(`/api/admin/products?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to load products");
      }
      setProducts(data.products || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error fetching products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProducts();
  };

  async function changeProduct(product: ProductWithDetails, action: "status" | "delete") {
    if (actionId) return;
    if (action === "delete" && !window.confirm(`Delete "${product.name}"? Products linked to orders will be archived to preserve order history.`)) return;
    setActionId(product.id);
    setNotice("");
    setActionError("");
    try {
      const nextStatus = product.status === "active" ? "archived" : "active";
      const response = await fetch(`/api/admin/products/${product.id}`, action === "delete" ? { method: "DELETE" } : {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || "Could not update this product.");
      setNotice(action === "delete"
        ? result.action === "archived" ? "Product archived. Its order history was kept." : "Product deleted."
        : nextStatus === "active" ? "Product published." : "Product archived.");
      await fetchProducts();
    } catch (failure) {
      setActionError(failure instanceof Error ? failure.message : "Could not update this product.");
    } finally {
      setActionId(null);
    }
  }

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      {/* Header & New Product CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8E0D5] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#7C1D32] font-semibold uppercase tracking-wider mb-1">
            <Package className="h-4 w-4" />
            <span>Shri Radha Creation Catalog Engine</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#1F1215] tracking-tight">
            Products
          </h1>
          <p className="text-xs text-[#6B5B5E] mt-1">
            Manage product listings, prices and variants.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin-portal/products/new"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#7C1D32] hover:bg-[#461224] text-[#FAF7F2] text-xs font-semibold transition-colors shadow-sm"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Create New Product</span>
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col lg:flex-row items-stretch justify-between gap-3 p-3.5 sm:p-4 owner-panel">
        {/* Status filters */}
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <div className="flex items-center gap-1 bg-[#FAF7F2] p-1 rounded-xl border border-[#E8E0D5]">
            {["all", "active", "draft", "archived"].map((st) => (
              <button
                key={st}
                type="button" aria-pressed={statusFilter === st} onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                  statusFilter === st
                    ? "bg-[#7C1D32]/10 text-[#7C1D32] border border-[#7C1D32]/30 shadow-sm font-semibold"
                    : "text-[#6B5B5E] hover:text-[#1F1215]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="relative w-full lg:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B5B5E]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products" aria-label="Search products"
            className="w-full h-9 pl-9 pr-4 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] text-xs text-[#1F1215] placeholder:text-[#6B5B5E]/60 focus:outline-none focus:border-[#7C1D32]/60 focus:ring-1 focus:ring-[#7C1D32]/30"
          />
        </form>
      </div>

      {notice && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">{notice}</p>}
      {actionError && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-900">{actionError}</p>}

      {/* Products Table */}
      <div className="owner-panel overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-xs text-[#6B5B5E]">
            <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-[#7C1D32]" />
            Loading catalog database...
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm">
            <div role="alert" className="text-rose-800">
              <AlertCircle className="size-6 mx-auto mb-2" aria-hidden="true" /> {error}
            </div>
            <button type="button" onClick={() => void fetchProducts()} className="atelier-text-link mt-3">Try again</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table role="table" aria-label="Products" className="owner-responsive-table w-full text-left text-xs">
              <thead role="rowgroup" className="bg-[#FAF7F2] border-b border-[#E8E0D5]/60 text-[#6B5B5E] text-[11px] uppercase tracking-wider font-semibold">
                <tr role="row">
                  <th role="columnheader" className="py-3.5 px-4">Product Info</th>
                  <th role="columnheader" className="py-3.5 px-4">SKU / ID</th>
                  <th role="columnheader" className="py-3.5 px-4">Price (₹)</th>
                  <th role="columnheader" className="py-3.5 px-4">Stock</th>
                  <th role="columnheader" className="py-3.5 px-4">Status</th>
                  <th role="columnheader" className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody role="rowgroup" className="divide-y divide-[#E8E0D5]/60">
                {products.length === 0 ? (
                  <tr role="row">
                    <td role="cell" colSpan={6} className="py-12 text-center text-[#6B5B5E]">
                      No products match your selected filters.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => {
                    const totalInventory =
                      p.variants && p.variants.length > 0
                        ? p.variants.reduce((acc, v) => acc + (v.inventory_count || 0), 0)
                        : 0;

                    return (
                      <tr role="row" key={p.id} className="hover:bg-[#FFFFFF]/30 transition-colors">
                        <td role="cell" className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-12 rounded-xl bg-[#FFFFFF] border border-[#E8E0D5] overflow-hidden shrink-0 flex items-center justify-center">
                              {p.images && p.images[0] ? (
                                <img
                                  src={p.images[0]}
                                  alt={p.name}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Package className="h-5 w-5 text-[#6B5B5E]" />
                              )}
                            </div>
                            <div>
                              <div className="font-bold text-[#1F1215] text-sm flex items-center gap-2">
                                <span>{p.name}</span>
                                {p.is_test_data && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                                    TEST
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-[#6B5B5E] mt-0.5">
                                {p.category?.name || "Uncategorized"}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td role="cell" className="py-4 px-4 font-mono text-[#7C1D32]"><span className="owner-mobile-label" aria-hidden="true">SKU</span><div className="owner-cell-value">{p.sku}</div></td>
                        <td role="cell" className="py-4 px-4">
                          <span className="owner-mobile-label" aria-hidden="true">Price</span>
                          <strong>₹{Number(p.price_inr).toLocaleString("en-IN")}</strong>
                        </td>
                        <td role="cell" className="py-4 px-4"><span className="owner-mobile-label" aria-hidden="true">Stock</span><div className="owner-cell-value">
                          <span
                            className={`font-mono font-bold ${
                              totalInventory <= 5 ? "text-amber-800" : "text-[#1F1215]"
                            }`}
                          >
                            {totalInventory} units
                          </span>
                        </div></td>
                        <td role="cell" className="py-4 px-4"><span className="owner-mobile-label" aria-hidden="true">Status</span><div className="owner-cell-value">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                              p.status === "active"
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                : p.status === "draft"
                                ? "bg-amber-50 text-amber-800 border border-amber-200"
                                : "bg-stone-50 text-stone-800 border border-stone-200"
                            }`}
                          >
                            {p.status}
                          </span>
                        </div></td>
                        <td role="cell" className="py-4 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {p.status === "active" && p.available_in_in !== false && !p.is_test_data && <Link
                              href={`/products/${p.slug}`}
                              target="_blank"
                              title="View on Live Storefront"
                              className="p-1.5 rounded-lg bg-[#FAF7F2] hover:bg-[#FFFFFF] border border-[#E8E0D5] text-[#6B5B5E] hover:text-[#7C1D32] transition-all"
                            >
                              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>}
                            <Link
                              href={`/admin-portal/products/${p.id}/edit`}
                              title="Edit Product"
                              className="p-1.5 rounded-lg bg-[#FAF7F2] hover:bg-[#FFFFFF] border border-[#E8E0D5] text-[#6B5B5E] hover:text-[#1F1215] transition-all"
                            >
                              <Edit className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              type="button"
                              disabled={Boolean(actionId)}
                              onClick={() => void changeProduct(p, "status")}
                              title={p.status === "active" ? "Archive Product" : "Publish Product"}
                              className={`p-1.5 rounded-lg border text-xs transition-all ${
                                p.status === "active"
                                  ? "bg-[#FAF7F2] border-[#E8E0D5] text-[#6B5B5E] hover:text-amber-800 hover:border-amber-400"
                                  : "bg-[#FAF7F2] border-[#E8E0D5] text-[#6B5B5E] hover:text-emerald-800 hover:border-emerald-400"
                              }`}
                            >
                              <Archive className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={Boolean(actionId)}
                              onClick={() => void changeProduct(p, "delete")}
                              aria-label={`Delete ${p.name}`}
                              title="Delete product"
                              className="p-1.5 rounded-lg bg-[#FAF7F2] hover:bg-rose-100 border border-[#E8E0D5] hover:border-rose-200 text-[#6B5B5E] hover:text-rose-800 transition-all"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
