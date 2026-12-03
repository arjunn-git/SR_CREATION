import { Activity, Package, Users, DollarSign, TrendingUp, RefreshCw } from "lucide-react";

export default function AdminPortalLoading() {
  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 animate-pulse">
      {/* Title skeleton */}
      <div className="border-b border-[#4A1828] pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#F59E0B]/50" />
            <div className="h-3 w-48 bg-[#2B0B16] rounded" />
          </div>
          <div className="h-8 w-64 bg-[#2B0B16] rounded-lg" />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-9 w-32 bg-[#2B0B16] rounded-xl" />
          <div className="h-9 w-36 bg-[#2B0B16] rounded-xl" />
        </div>
      </div>

      {/* 4 Metric cards skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="p-6 rounded-2xl bg-[#2B0B16]/40 border border-[#4A1828] space-y-3"
          >
            <div className="flex justify-between items-center">
              <div className="h-3 w-28 bg-[#2B0B16] rounded" />
              <div className="h-4 w-4 bg-[#2B0B16] rounded-full" />
            </div>
            <div className="h-7 w-36 bg-[#2B0B16] rounded-lg" />
            <div className="h-3 w-24 bg-[#2B0B16]/60 rounded" />
          </div>
        ))}
      </div>

      {/* Live Stream skeleton */}
      <div className="rounded-2xl bg-[#2B0B16]/40 border border-[#4A1828] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <div className="h-4 w-52 bg-[#2B0B16] rounded" />
            <div className="h-3 w-80 bg-[#2B0B16]/60 rounded" />
          </div>
          <div className="h-8 w-36 bg-[#2B0B16] rounded-xl" />
        </div>
        <div className="py-8 flex flex-col items-center justify-center gap-2 text-xs text-[#D6B8C0]">
          <RefreshCw className="h-5 w-5 animate-spin text-[#F59E0B]" />
          <span>Synchronizing Operations Command Telemetry...</span>
        </div>
      </div>

      {/* Orders table skeleton */}
      <div className="p-6 rounded-2xl bg-[#2B0B16]/40 border border-[#4A1828] space-y-4">
        <div className="h-5 w-40 bg-[#2B0B16] rounded" />
        <div className="h-3 w-72 bg-[#2B0B16]/60 rounded" />
        <div className="h-48 bg-[#14060A]/40 rounded-xl border border-[#4A1828]/60" />
      </div>
    </div>
  );
}
