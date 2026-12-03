"use client";

import { useEffect, useState, Fragment } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  RefreshCw,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  FileText,
  Clock,
} from "lucide-react";

interface CustomerRecord {
  id: string;
  auth_user_id: string;
  email: string;
  full_name: string | null;
  phone_number: string | null;
  phone_verified?: boolean;
  role: string;
  apartment_unit: string | null;
  street_address: string | null;
  city: string | null;
  state_or_province: string | null;
  postal_code: string | null;
  delivery_instructions: string | null;
  is_profile_complete: boolean;
  profile_completion_percentage: number;
  created_at: string;
  orders_count: number;
  total_spent_inr: number;
  total_spent_gbp: number;
  addresses?: any[];
}

export default function AdminPortalCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"ALL" | "COMPLETE" | "INCOMPLETE">("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchCustomers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/customers");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load customers.");
      setCustomers(data.customers || []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error fetching customer details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const filtered = customers.filter((c) => {
    if (filter === "COMPLETE" && !c.is_profile_complete) return false;
    if (filter === "INCOMPLETE" && c.is_profile_complete) return false;

    if (!search.trim()) return true;
    const query = search.toLowerCase();
    return (
      (c.full_name && c.full_name.toLowerCase().includes(query)) ||
      (c.email && c.email.toLowerCase().includes(query)) ||
      (c.phone_number && c.phone_number.includes(query)) ||
      (c.city && c.city.toLowerCase().includes(query)) ||
      (c.postal_code && c.postal_code.toLowerCase().includes(query))
    );
  });

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8E0D5] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#7C1D32] font-semibold uppercase tracking-wider mb-1">
            <Users className="h-4 w-4" />
            <span>Customer records</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-[#1F1215] tracking-tight">
            Customers
          </h1>
          <p className="text-xs text-[#6B5B5E] mt-1">
            Find customer details, saved addresses and order totals.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchCustomers}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFFFFF] hover:bg-[#7C1D32] hover:text-[#FAF7F2] text-[#7C1D32] border border-[#E8E0D5] text-xs font-bold transition-all shadow-md self-start sm:self-auto"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          <span>Fetch All Details</span>
        </button>
      </div>

      {/* Filters and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch justify-between gap-3 p-3.5 sm:p-4 owner-panel">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-1 bg-[#FAF7F2] p-1 rounded-xl border border-[#E8E0D5] text-xs">
            {(["ALL", "COMPLETE", "INCOMPLETE"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  filter === tab
                    ? "bg-[#7C1D32]/10 text-[#7C1D32] border border-[#7C1D32]/30 shadow-sm font-semibold"
                    : "text-[#6B5B5E] hover:text-[#1F1215]"
                }`}
              >
                {tab === "ALL" && `All Users (${customers.length})`}
                {tab === "COMPLETE" && `100% Complete (${customers.filter((c) => c.is_profile_complete).length})`}
                {tab === "INCOMPLETE" && `Incomplete (${customers.filter((c) => !c.is_profile_complete).length})`}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B5B5E]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone, city, PIN..."
            className="w-full h-9 pl-9 pr-4 rounded-xl bg-[#FAF7F2] border border-[#E8E0D5] text-xs text-[#1F1215] placeholder:text-[#6B5B5E]/60 focus:outline-none focus:border-[#7C1D32]/60 focus:ring-1 focus:ring-[#7C1D32]/30"
          />
        </div>
      </div>

      {/* Customer Directory Table */}
      <div className="owner-panel overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-xs text-[#6B5B5E]">
            <RefreshCw className="h-6 w-6 animate-spin mx-auto mb-2 text-[#7C1D32]" />
            Fetching verified customer accounts and saved addresses...
          </div>
        ) : error ? (
          <div className="p-8 text-center text-xs text-rose-800">
            <AlertCircle className="h-6 w-6 mx-auto mb-2 text-rose-500" />
            {error}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-xs text-[#6B5B5E]">
            No customer accounts found matching your search.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table role="table" aria-label="Customers" className="owner-responsive-table w-full text-left text-xs">
              <thead role="rowgroup" className="bg-[#FAF7F2] border-b border-[#E8E0D5]/60 text-[#6B5B5E] text-[11px] uppercase tracking-wider font-semibold">
                <tr role="row">
                  <th role="columnheader" className="py-3 px-4 font-semibold">Customer</th>
                  <th role="columnheader" className="py-3 px-4 font-semibold">Contact Info</th>
                  <th role="columnheader" className="py-3 px-4 font-semibold">Profile Status</th>
                  <th role="columnheader" className="py-3 px-4 font-semibold">Primary Address</th>
                  <th role="columnheader" className="py-3 px-4 font-semibold">Orders &amp; Spend</th>
                  <th role="columnheader" className="py-3 px-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody role="rowgroup" className="divide-y divide-[#E8E0D5]/40">
                {filtered.map((c) => {
                  const isExpanded = expandedId === c.id;
                  const hasAddress = c.street_address || c.city || c.postal_code;

                  return (
                    <Fragment key={c.id}>
                      <tr role="row" className={`hover:bg-[#FFFFFF]/30 transition-colors ${isExpanded ? "bg-[#FFFFFF]/20" : ""}`}>
                        {/* Customer Name & Role */}
                        <td role="cell" className="py-4 px-4">
                          <div className="font-bold text-[#1F1215] text-sm flex items-center gap-2">
                            <span>{c.full_name || "Guest Account"}</span>
                            {c.role === "admin" && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#7C1D32]/15 text-[#7C1D32] border border-[#7C1D32]/30">
                                ADMIN
                              </span>
                            )}
                          </div>
                          <div className="font-mono text-[11px] text-[#6B5B5E] mt-0.5">
                            ID: {c.auth_user_id ? `${c.auth_user_id.slice(0, 10)}...` : c.id}
                          </div>
                          <div className="text-[10px] text-[#6B5B5E] flex items-center gap-1 mt-0.5">
                            <Clock className="h-3 w-3" />
                            <span>Joined {new Date(c.created_at).toLocaleDateString()}</span>
                          </div>
                        </td>

                        {/* Contact Info */}
                        <td role="cell" className="py-4 px-4 space-y-1"><span className="owner-mobile-label" aria-hidden="true">Contact</span><div className="owner-cell-value">
                          <div className="flex items-center gap-1.5 text-[#1F1215]">
                            <Mail className="h-3.5 w-3.5 text-[#7C1D32]" />
                            <span className="font-medium">{c.email}</span>
                          </div>
                          {c.phone_number ? (
                            <div className="flex items-center gap-1.5 text-xs text-[#6B5B5E]">
                              <Phone className="h-3 w-3 text-emerald-800" />
                              <span className="font-mono">{c.phone_number}</span>
                            </div>
                          ) : (
                            <div className="text-[11px] text-amber-800">Phone missing</div>
                          )}
                        </div></td>

                        {/* Profile Status */}
                        <td role="cell" className="py-4 px-4"><span className="owner-mobile-label" aria-hidden="true">Profile</span><div className="owner-cell-value">
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-semibold text-[#1F1215]">
                                {c.is_profile_complete ? "100% Complete" : `${c.profile_completion_percentage || 0}%`}
                              </span>
                              {c.is_profile_complete ? (
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-800" />
                              ) : (
                                <AlertCircle className="h-3.5 w-3.5 text-amber-800" />
                              )}
                            </div>
                            <div className="h-1.5 w-28 bg-[#FAF7F2] rounded-full overflow-hidden border border-[#E8E0D5]">
                              <div
                                className={`h-full transition-all rounded-full ${
                                  c.is_profile_complete ? "bg-emerald-400" : "bg-amber-400"
                                }`}
                                style={{ width: `${Math.min(100, Math.max(10, c.profile_completion_percentage || 0))}%` }}
                              />
                            </div>
                            <div className="text-[10px] text-[#6B5B5E]">
                              {c.is_profile_complete ? "Eligible for checkout" : "Profile incomplete"}
                            </div>
                          </div>
                        </div></td>

                        {/* Primary Address */}
                        <td role="cell" className="py-4 px-4 max-w-xs"><span className="owner-mobile-label" aria-hidden="true">Address</span><div className="owner-cell-value">
                          {hasAddress ? (
                            <div className="space-y-0.5 text-xs">
                              <div className="text-[#1F1215] font-medium truncate">
                                {[c.apartment_unit, c.street_address].filter(Boolean).join(", ")}
                              </div>
                              <div className="text-[#6B5B5E] text-[11px]">
                                {[c.city, c.state_or_province, c.postal_code].filter(Boolean).join(", ")}
                              </div>
                              {c.delivery_instructions && (
                                <div className="text-[10px] text-[#7C1D32] italic truncate">
                                  Note: {c.delivery_instructions}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="text-[11px] text-[#6B5B5E] italic">No address on file</span>
                          )}
                        </div></td>

                        {/* Orders & Lifetime Spend */}
                        <td role="cell" className="py-4 px-4"><span className="owner-mobile-label" aria-hidden="true">Orders and spend</span><div className="owner-cell-value">
                          <div className="font-bold text-[#1F1215] flex items-center gap-1.5">
                            <ShoppingBag className="h-3.5 w-3.5 text-[#7C1D32]" />
                            <span>{c.orders_count || 0} order(s)</span>
                          </div>
                          {c.total_spent_inr > 0 && (
                            <div className="text-[11px] text-emerald-800 font-semibold">
                              ₹{c.total_spent_inr.toLocaleString("en-IN")}
                            </div>
                          )}
                          {c.total_spent_gbp > 0 && (
                            <div className="text-[11px] text-emerald-800 font-semibold">
                              £{c.total_spent_gbp.toFixed(2)}
                            </div>
                          )}
                          {c.total_spent_inr === 0 && c.total_spent_gbp === 0 && (
                            <div className="text-[10px] text-[#6B5B5E]">No spend yet</div>
                          )}
                        </div></td>

                        {/* Actions */}
                        <td role="cell" className="py-4 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : c.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#FAF7F2] hover:bg-[#FFFFFF] border border-[#E8E0D5] text-[#7C1D32] text-xs font-semibold inline-flex items-center gap-1 transition-all"
                          >
                            <span>{isExpanded ? "Hide" : "Details"}</span>
                            {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                          </button>
                        </td>
                      </tr>

                      {/* Expanded Details Row */}
                      {isExpanded && (
                        <tr role="row" className="bg-[#f3e9dd] border-y border-[#E8E0D5]">
                          <td role="cell" colSpan={6} className="p-4 sm:p-5">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                              {/* 1. Profile & Verification Details */}
                              <div className="rounded-xl border border-[#E8E0D5] bg-[#FFFFFF]/20 p-4 space-y-3">
                                <div className="flex items-center gap-2 text-sm font-semibold text-[#1F1215] border-b border-[#E8E0D5] pb-2">
                                  <Users className="h-4 w-4 text-[#7C1D32]" />
                                  <span>Customer Profile</span>
                                </div>
                                <div className="space-y-1">
                                  <div className="text-[11px] text-[#6B5B5E]">Full Legal Name</div>
                                  <div className="font-semibold text-[#1F1215]">{c.full_name || "Guest Account"}</div>
                                </div>
                                <div className="space-y-1">
                                  <div className="text-[11px] text-[#6B5B5E]">Auth Email</div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-[#1F1215] truncate">{c.email}</span>
                                    <a
                                      href={`mailto:${c.email}`}
                                      className="text-[11px] text-[#7C1D32] hover:underline"
                                    >
                                      Contact
                                    </a>
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <div className="text-[11px] text-[#6B5B5E]">Phone Number</div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-[#1F1215]">{c.phone_number || "Not provided"}</span>
                                    {c.phone_verified ? (
                                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/15 text-emerald-800 border border-emerald-500/30">
                                        Verified
                                      </span>
                                    ) : c.phone_number ? (
                                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/15 text-amber-800 border border-amber-500/30">
                                        Unverified
                                      </span>
                                    ) : null}
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <div className="text-[11px] text-[#6B5B5E]">Account / User ID</div>
                                  <div className="font-mono text-[10px] text-[#6B5B5E] break-all bg-[#FAF7F2] p-1.5 rounded border border-[#E8E0D5]">
                                    {c.auth_user_id || c.id}
                                  </div>
                                </div>
                              </div>

                              {/* 2. Primary Shipping & Delivery Instructions */}
                              <div className="rounded-xl border border-[#E8E0D5] bg-[#FFFFFF]/20 p-4 space-y-3">
                                <div className="flex items-center gap-2 text-sm font-semibold text-[#1F1215] border-b border-[#E8E0D5] pb-2">
                                  <MapPin className="h-4 w-4 text-[#7C1D32]" />
                                  <span>Delivery Address &amp; Instructions</span>
                                </div>
                                {hasAddress ? (
                                  <div className="space-y-2">
                                    {c.apartment_unit && (
                                      <div>
                                        <span className="text-[11px] text-[#6B5B5E]">Unit / Flat / Suite: </span>
                                        <span className="font-medium text-[#1F1215]">{c.apartment_unit}</span>
                                      </div>
                                    )}
                                    {c.street_address && (
                                      <div>
                                        <span className="text-[11px] text-[#6B5B5E]">Street: </span>
                                        <span className="font-medium text-[#1F1215]">{c.street_address}</span>
                                      </div>
                                    )}
                                    <div>
                                      <span className="text-[11px] text-[#6B5B5E]">City &amp; Postal: </span>
                                      <span className="font-medium text-[#1F1215]">
                                        {[c.city, c.state_or_province, c.postal_code].filter(Boolean).join(", ")}
                                      </span>
                                    </div>
                                    {c.delivery_instructions && (
                                      <div className="mt-2 p-2 rounded-lg bg-[#FAF7F2] border border-[#E8E0D5]">
                                        <div className="text-[10px] uppercase font-bold text-[#7C1D32] mb-0.5">
                                          Delivery Gate Instructions
                                        </div>
                                        <div className="text-xs text-[#6B5B5E] italic">&ldquo;{c.delivery_instructions}&rdquo;</div>
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="text-[#6B5B5E] italic py-2">
                                    No shipping address registered yet. Address will be recorded during initial checkout.
                                  </div>
                                )}
                              </div>

                              {/* 3. Account Status & Lifetime Value */}
                              <div className="rounded-xl border border-[#E8E0D5] bg-[#FFFFFF]/20 p-4 space-y-3">
                                <div className="flex items-center gap-2 text-sm font-semibold text-[#1F1215] border-b border-[#E8E0D5] pb-2">
                                  <ShoppingBag className="h-4 w-4 text-[#7C1D32]" />
                                  <span>Orders &amp; Account Health</span>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <div className="bg-[#FAF7F2] p-2.5 rounded-lg border border-[#E8E0D5]">
                                    <div className="text-[10px] text-[#6B5B5E]">Total Orders</div>
                                    <div className="text-base font-bold text-[#1F1215]">{c.orders_count || 0}</div>
                                  </div>
                                  <div className="bg-[#FAF7F2] p-2.5 rounded-lg border border-[#E8E0D5]">
                                    <div className="text-[10px] text-[#6B5B5E]">Profile Setup</div>
                                    <div className="text-base font-bold text-emerald-800">
                                      {c.profile_completion_percentage || (c.is_profile_complete ? 100 : 50)}%
                                    </div>
                                  </div>
                                </div>
                                <div className="space-y-1">
                                  <div className="text-[11px] text-[#6B5B5E]">Total Lifetime Spend:</div>
                                  <div className="flex items-center gap-3">
                                    <span className="font-bold text-[#1F1215]">₹{c.total_spent_inr.toLocaleString("en-IN")}</span>
                                    <span className="text-[#6B5B5E]">|</span>
                                    <span className="font-bold text-[#1F1215]">£{c.total_spent_gbp.toFixed(2)}</span>
                                  </div>
                                </div>
                                <div className="pt-1">
                                  <Link
                                    href={`/admin-portal/orders?q=${encodeURIComponent(c.email)}`}
                                    className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg bg-[#7C1D32]/10 hover:bg-[#7C1D32]/20 border border-[#7C1D32]/30 text-[#7C1D32] text-xs font-semibold transition-all"
                                  >
                                    <ShoppingBag className="h-3.5 w-3.5" />
                                    <span>View Customer Orders</span>
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
