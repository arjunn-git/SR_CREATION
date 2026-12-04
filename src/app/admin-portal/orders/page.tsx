"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ClientLiveActivityMonitor as LiveActivityMonitor } from "@/components/admin/ClientLiveActivityMonitor";
import {
  ShoppingBag,
  RefreshCw,
  Search,
  Truck,
  CheckCircle2,
  AlertCircle,
  Clock,
  Eye,
  X,
  Send,
  ExternalLink,
  Activity,
} from "lucide-react";
import { fulfillmentOptions } from "@/lib/config/fulfillment";
import type { OrderStatus, PaymentStatus } from "@/lib/types/database";

interface OrderItem {
  id: string;
  product_name: string;
  variant_name?: string | null;
  sku: string;
  unit_price: number;
  quantity: number;
  total_price: number;
}

interface AdminOrder {
  id: string;
  order_number: string;
  customer_email?: string;
  customer?: {
    email: string;
    full_name?: string;
  } | null;
  status: OrderStatus;
  payment_status: PaymentStatus;
  currency: "INR" | "GBP";
  subtotal: number;
  total_amount: number;
  shipping_fee: number;
  discount_amount?: number;
  created_at: string;
  shipping_address?: {
    recipientName?: string;
    phone?: string;
    line1?: string;
    line2?: string;
    city?: string;
    stateOrProvince?: string;
    postalCode?: string;
    countryCode?: string;
    tracking_number?: string;
    carrier_name?: string;
  } | null;
  payment_provider?: string;
  items?: OrderItem[];
}

export default function AdminPortalOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const initialSearch = useSearchParams().get("q")?.slice(0, 100) || "";
  const [search, setSearch] = useState(initialSearch);
  const [submittedSearch, setSubmittedSearch] = useState(initialSearch);
  const orderRequest = useRef<AbortController | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");

  // Inspect Modal
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const orderDialog = useRef<HTMLDialogElement>(null);
  const currentOrderId = selectedOrder?.id;
  useEffect(() => {
    const dialog = orderDialog.current;
    if (!currentOrderId || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [currentOrderId]);
  const [nextStatus, setNextStatus] = useState<string>("");
  const [trackingNumber, setTrackingNumber] = useState<string>("");
  const [carrierName, setCarrierName] = useState<string>("");
  const [cashCollected, setCashCollected] = useState(false);
  const requiresCashConfirmation = selectedOrder?.payment_provider === "cod" &&
    selectedOrder.payment_status === "pending" && nextStatus === "delivered";
  const [updating, setUpdating] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState<string | null>(null);

  const [isLiveSync, setIsLiveSync] = useState(true);

  const fetchOrders = useCallback(async (silent = false) => {
    if (silent && orderRequest.current) return;
    orderRequest.current?.abort();
    const controller = new AbortController();
    orderRequest.current = controller;

    if (!silent) setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (submittedSearch) params.set("q", submittedSearch);
      const res = await fetch(`/api/admin/orders?${params.toString()}`, {
        cache: "no-store", signal: controller.signal,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load orders");
      if (!controller.signal.aborted) {
        setOrders(data.orders || []);
        setError(null);
      }
    } catch (err: unknown) {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : "Error fetching orders");
    } finally {
      if (orderRequest.current === controller) {
        orderRequest.current = null;
        setLoading(false);
      }
    }
  }, [statusFilter, submittedSearch]);

  useEffect(() => {
    void fetchOrders();
    return () => orderRequest.current?.abort();
  }, [fetchOrders]);

  useEffect(() => {
    if (!isLiveSync || selectedOrder || error) return;
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") void fetchOrders(true);
    }, 4000);
    return () => clearInterval(interval);
  }, [isLiveSync, selectedOrder, fetchOrders, error]);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const value = search.trim();
    if (value === submittedSearch) void fetchOrders();
    else setSubmittedSearch(value);
  };

  const openOrderModal = (order: AdminOrder) => {
    setSelectedOrder(order);
    setNextStatus(order.status);
    setTrackingNumber(order.shipping_address?.tracking_number || "");
    setCarrierName(order.shipping_address?.carrier_name || "");
    setCashCollected(false);
    setUpdateSuccess(null);
  };

  const handleUpdateFulfillment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    if (selectedOrder.status !== "cancelled" && nextStatus === "cancelled"
      && !window.confirm("Cancel this unpaid order and return its reserved stock?")) return;

    setUpdating(true);
    setError(null);

    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          tracking_number: trackingNumber,
          carrier_name: carrierName,
          cash_collected: requiresCashConfirmation && cashCollected,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update order");
      }

      setUpdateSuccess("Fulfillment status updated successfully.");

      setOrders((prev) =>
        prev.map((o) =>
          o.id === selectedOrder.id ? { ...o, ...data.order } : o
        )
      );

      setTimeout(() => {
        setSelectedOrder(null);
        setUpdateSuccess(null);
        fetchOrders();
      }, 1200);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error updating fulfillment");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8E0D5] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#7C1D32] font-semibold uppercase tracking-wider mb-1">
            <ShoppingBag className="h-4 w-4" />
            <span>Order management</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#1F1215] tracking-tight">
            Orders
          </h1>
          <p className="text-xs text-[#6B5B5E] mt-1">
            Review payments, update fulfilment and add tracking details.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsLiveSync(!isLiveSync)}
            disabled={Boolean(error)}
            aria-pressed={isLiveSync && !error}
            className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
              isLiveSync && !error
                ? "bg-emerald-50 border-emerald-500/50 text-emerald-800"
                : "bg-[#FAF7F2] border-[#E8E0D5] text-[#6B5B5E]"
            }`}
          >
            <span className="relative flex h-2 w-2">
              {isLiveSync && !error && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  isLiveSync && !error ? "bg-emerald-500" : "bg-zinc-600"
                }`}
              ></span>
            </span>
            <span>{error ? "Sync unavailable" : isLiveSync ? "Auto-refresh on" : "Auto-refresh paused"}</span>
          </button>

          <button
            onClick={() => fetchOrders(false)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFFFFF] hover:bg-[#7C1D32] hover:text-[#FAF7F2] text-[#1F1215] border border-[#E8E0D5] text-xs font-semibold transition-all"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin text-[#7C1D32]" : ""}`} />
            <span>Refresh Orders</span>
          </button>
        </div>
      </div>

      {/* Filters and search */}
      <div className="flex flex-col md:flex-row items-stretch justify-between gap-3 p-3.5 sm:p-4 owner-panel">
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {["all", "pending_payment", "processing", "shipped", "delivered", "cancelled"].map(
            (status) => (
              <button
                key={status}
                type="button" aria-pressed={statusFilter === status}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize whitespace-nowrap transition-colors ${
                  statusFilter === status
                    ? "bg-[#7C1D32]/10 text-[#7C1D32] border border-[#7C1D32]/30 shadow-sm font-semibold"
                    : "bg-[#FAF7F2]/70 border border-[#E8E0D5]/80 text-[#6B5B5E] hover:text-[#1F1215] hover:bg-[#FFFFFF]/40"
                }`}
              >
                {status.replace("_", " ")}
              </button>
            )
          )}
        </div>

        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B5B5E]" />
          <input
            type="text"
            value={search}
            aria-label="Search orders"
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order reference"
            className="w-full h-9 pl-9 pr-4 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] text-xs text-[#1F1215] placeholder:text-[#6B5B5E]/60 focus:outline-none focus:border-[#7C1D32]/60 focus:ring-1 focus:ring-[#7C1D32]/30"
          />
        </form>
      </div>

      {/* Orders Table */}
      <div className="owner-panel overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-xs text-[#6B5B5E]">
            <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-[#7C1D32]" />
            Fetching real-time orders...
          </div>
        ) : error ? (
          <div className="p-8 text-center text-sm">
            <p role="alert" className="text-rose-800">
              <AlertCircle className="size-6 mx-auto mb-2" aria-hidden="true" /> {error}
            </p>
            <button type="button" className="atelier-text-link mt-3" onClick={() => void fetchOrders()}>Try again</button>
          </div>
        ) : orders.length === 0 ? (
          <div className="p-16 text-center text-xs text-[#6B5B5E] space-y-2">
            <ShoppingBag className="h-8 w-8 mx-auto text-[#E8E0D5]" />
            <div className="font-semibold text-[#1F1215]">No orders found</div>
            <div>Try adjusting your search criteria or wait for live customer transactions.</div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table role="table" aria-label="Orders" className="owner-responsive-table w-full text-left text-xs">
              <thead role="rowgroup" className="bg-[#FAF7F2] border-b border-[#E8E0D5]/60 text-[#6B5B5E] text-[11px] uppercase tracking-wider font-semibold">
                <tr role="row">
                  <th role="columnheader" className="py-3 px-4 font-semibold">Order Ref</th>
                  <th role="columnheader" className="py-3 px-4 font-semibold">Customer Details</th>
                  <th role="columnheader" className="py-3 px-4 font-semibold">Market</th>
                  <th role="columnheader" className="py-3 px-4 font-semibold">Items</th>
                  <th role="columnheader" className="py-3 px-4 font-semibold">Total Amount</th>
                  <th role="columnheader" className="py-3 px-4 font-semibold">Payment</th>
                  <th role="columnheader" className="py-3 px-4 font-semibold">Fulfillment Status</th>
                  <th role="columnheader" className="py-3 px-4 font-semibold">Created</th>
                  <th role="columnheader" className="py-3 px-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody role="rowgroup" className="divide-y divide-[#E8E0D5]/40">
                {orders.map((ord) => {
                  const customerName =
                    ord.shipping_address?.recipientName ||
                    ord.customer?.full_name ||
                    ord.customer_email ||
                    "Customer";

                  const customerEmail = ord.customer_email || ord.customer?.email || "";

                  return (
                    <tr role="row" key={ord.id} className="hover:bg-[#FFFFFF]/20 transition-colors">
                      <td role="cell" className="py-3.5 px-4 font-mono font-medium text-[#7C1D32]">
                        {ord.order_number}
                      </td>
                      <td role="cell" className="py-3.5 px-4"><span className="owner-mobile-label" aria-hidden="true">Customer</span><div className="owner-cell-value">
                        <div className="font-medium text-[#1F1215]">{customerName}</div>
                        {customerEmail && (
                          <div className="text-[11px] text-[#6B5B5E]">{customerEmail}</div>
                        )}
                        {ord.shipping_address?.phone && (
                          <div className="text-[10px] text-[#6B5B5E]/80">
                            {ord.shipping_address.phone}
                          </div>
                        )}
                      </div></td>
                      <td role="cell" className="py-3.5 px-4 text-[#6B5B5E]"><span className="owner-mobile-label" aria-hidden="true">Market</span><div className="owner-cell-value">
                        {ord.currency === "GBP" ? (
                          <span className="inline-flex items-center gap-1 font-medium text-[#1F1215]">
                            🇬🇧 UK (£)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-medium text-[#1F1215]">
                            🇮🇳 India (₹)
                          </span>
                        )}
                      </div></td>
                      <td role="cell" className="py-3.5 px-4 text-[#6B5B5E]"><span className="owner-mobile-label" aria-hidden="true">Items</span><div className="owner-cell-value">
                        {ord.items && ord.items.length > 0 ? (
                          <span>
                            {ord.items.length} item{ord.items.length > 1 ? "s" : ""}
                          </span>
                        ) : (
                          <span>1 item</span>
                        )}
                      </div></td>
                      <td role="cell" className="py-3.5 px-4 font-semibold text-[#1F1215]"><span className="owner-mobile-label" aria-hidden="true">Total</span><div className="owner-cell-value">
                        {ord.currency === "INR"
                          ? `₹${Number(ord.total_amount).toLocaleString("en-IN")}`
                          : `£${Number(ord.total_amount).toFixed(2)}`}
                      </div></td>
                      <td role="cell" className="py-3.5 px-4"><span className="owner-mobile-label" aria-hidden="true">Payment</span><div className="owner-cell-value">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium uppercase ${
                            ord.payment_status === "succeeded"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : ord.payment_status === "failed"
                              ? "bg-rose-50 text-rose-800 border border-rose-200"
                              : "bg-amber-50 text-amber-800 border border-amber-200"
                          }`}
                        >
                          {ord.payment_provider === "cod" && ord.payment_status === "pending" ? "Cash on delivery" : ord.payment_status}
                        </span>
                      </div></td>
                      <td role="cell" className="py-3.5 px-4"><span className="owner-mobile-label" aria-hidden="true">Fulfilment</span><div className="owner-cell-value">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium ${
                            ord.status === "delivered"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : ord.status === "shipped"
                              ? "bg-sky-50 text-sky-800 border border-sky-200"
                              : ord.status === "cancelled"
                              ? "bg-rose-50 text-rose-800 border border-rose-200"
                              : "bg-amber-50 text-amber-800 border border-amber-200"
                          }`}
                        >
                          {ord.status.replace("_", " ")}
                        </span>
                      </div></td>
                      <td role="cell" className="py-3.5 px-4 text-[#6B5B5E] whitespace-nowrap"><span className="owner-mobile-label" aria-hidden="true">Created</span><div className="owner-cell-value">
                        {ord.created_at ? new Date(ord.created_at).toLocaleDateString() : "—"}
                      </div></td>
                      <td role="cell" className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => openOrderModal(ord)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF7F2] hover:bg-[#FFFFFF] text-[#1F1215] hover:text-[#7C1D32] border border-[#E8E0D5] hover:border-[#7C1D32]/50 text-xs font-medium transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Dispatch</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Dispatch & Inspection Modal */}
      {/* Live Telemetry & Activity Stream */}
      <LiveActivityMonitor
        onOrderClick={(orderNum) => {
          setSearch(orderNum);
          const params = new URLSearchParams();
          params.set("q", orderNum);
          fetch(`/api/admin/orders?${params.toString()}`)
            .then((r) => r.json())
            .then((d) => {
              if (d.orders) setOrders(d.orders);
            });
        }}
      />

      {selectedOrder && (
        <dialog ref={orderDialog} aria-label="Manage order"
          className="owner-dialog space-y-5 overflow-y-auto"
          onCancel={(event) => { event.preventDefault(); if (!updating) setSelectedOrder(null); }}>
            <div className="flex items-center justify-between border-b border-[#E8E0D5] pb-4">
              <div>
                <div className="text-xs text-[#7C1D32] font-semibold">Order Fulfillment Manager</div>
                <div className="text-lg font-bold text-[#1F1215] font-mono">
                  {selectedOrder.order_number}
                </div>
              </div>
              <button
                type="button" aria-label="Close order details" autoFocus disabled={updating}
                onClick={() => setSelectedOrder(null)}
                className="grid size-10 place-items-center rounded-lg text-[#66545a] hover:bg-[#f3e9dd] hover:text-[#461224] bg-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">{error}</p>}
            {updateSuccess && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                <span>{updateSuccess}</span>
              </div>
            )}

            {/* Customer & Address Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[#FFFFFF]/30 border border-[#E8E0D5] space-y-1.5">
                <div className="font-semibold text-[#7C1D32] uppercase tracking-wider text-[10px]">
                  Customer Contact
                </div>
                <div className="font-bold text-[#1F1215]">
                  {selectedOrder.shipping_address?.recipientName ||
                    selectedOrder.customer?.full_name ||
                    "Customer"}
                </div>
                <div className="text-[#6B5B5E]">
                  {selectedOrder.customer_email || selectedOrder.customer?.email}
                </div>
                <div className="text-[#6B5B5E]">{selectedOrder.shipping_address?.phone || "—"}</div>
              </div>

              <div className="p-4 rounded-xl bg-[#FFFFFF]/30 border border-[#E8E0D5] space-y-1.5">
                <div className="font-semibold text-[#7C1D32] uppercase tracking-wider text-[10px]">
                  Delivery Address
                </div>
                <div className="text-[#1F1215]">
                  {selectedOrder.shipping_address?.line1}
                  {selectedOrder.shipping_address?.line2
                    ? `, ${selectedOrder.shipping_address.line2}`
                    : ""}
                </div>
                <div className="text-[#6B5B5E]">
                  {selectedOrder.shipping_address?.city},{" "}
                  {selectedOrder.shipping_address?.stateOrProvince}{" "}
                  {selectedOrder.shipping_address?.postalCode}
                </div>
                <div className="text-[#7C1D32] font-semibold">
                  {selectedOrder.shipping_address?.countryCode === "GB"
                    ? "United Kingdom"
                    : "India"}
                </div>
              </div>
            </div>

            {/* Line Items */}
            {selectedOrder.items && selectedOrder.items.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#6B5B5E] uppercase tracking-wider">
                  Order Line Items
                </div>
                <div className="rounded-xl border border-[#E8E0D5] overflow-x-auto text-xs owner-table-scroll" tabIndex={0} role="region" aria-label="Order items">
                  <table className="w-full min-w-[25rem] text-left">
                    <thead className="bg-[#FFFFFF] text-[#6B5B5E]">
                      <tr>
                        <th className="py-2 px-3">Item</th>
                        <th className="py-2 px-3">SKU</th>
                        <th className="py-2 px-3 text-center">Qty</th>
                        <th className="py-2 px-3 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E8E0D5]/60">
                      {selectedOrder.items.map((item) => (
                        <tr key={item.id}>
                          <td className="py-2 px-3 text-[#1F1215]">
                            {item.product_name}
                            {item.variant_name && (
                              <span className="text-[#6B5B5E] text-[11px] block">
                                {item.variant_name}
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-3 font-mono text-[#6B5B5E]">{item.sku}</td>
                          <td className="py-2 px-3 text-center font-bold text-[#1F1215]">
                            {item.quantity}
                          </td>
                          <td className="py-2 px-3 text-right font-bold text-[#1F1215]">
                            {selectedOrder.currency === "INR" ? "₹" : "£"}
                            {Number(item.total_price).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Fulfillment Status Update Form */}
            <form onSubmit={handleUpdateFulfillment} className="space-y-4 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <label htmlFor="order-dispatch-status" className="text-xs font-semibold text-[#1F1215]">Dispatch Status</label>
                  <select id="order-dispatch-status"
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] text-xs text-[#1F1215] focus:outline-none focus:border-[#7C1D32]"
                  >
                    {fulfillmentOptions(selectedOrder.status, selectedOrder.payment_status, selectedOrder.payment_provider).map((status) => (
                      <option key={status} value={status}>{status.replaceAll("_", " ")}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="order-carrier" className="text-xs font-semibold text-[#1F1215]">Logistics Carrier</label>
                  <input id="order-carrier"
                    type="text"
                    value={carrierName}
                    onChange={(e) => setCarrierName(e.target.value)}
                    placeholder="e.g. Blue Dart / Royal Mail"
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] text-xs text-[#1F1215] focus:outline-none focus:border-[#7C1D32]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="order-tracking" className="text-xs font-semibold text-[#1F1215]">Tracking Number / AWB</label>
                  <input id="order-tracking"
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="e.g. BLUEDART-981249"
                    className="w-full h-10 px-3 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] text-xs font-mono text-[#7C1D32] focus:outline-none focus:border-[#7C1D32]"
                  />
                </div>
              </div>

              {requiresCashConfirmation && (
                <label className="flex items-center gap-2 text-sm font-semibold">
                  <input type="checkbox" required checked={cashCollected} onChange={(event) => setCashCollected(event.target.checked)} />
                  Confirm cash was collected on delivery
                </label>
              )}
              <div className="flex flex-wrap items-center justify-end gap-3 pt-3">
                <button
                  type="button" disabled={updating}
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] text-xs font-semibold text-[#6B5B5E]"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#7C1D32] hover:bg-[#461224] text-[#FAF7F2] font-bold text-xs transition-all shadow-lg shadow-[#7C1D32]/10 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{updating ? "Saving..." : "Save changes"}</span>
                </button>
              </div>
            </form>
        </dialog>
      )}
    </div>
  );
}
