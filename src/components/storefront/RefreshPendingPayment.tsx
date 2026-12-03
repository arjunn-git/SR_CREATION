"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function RefreshPendingPayment() {
  const router = useRouter();
  useEffect(() => {
    let checks = 0;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      router.refresh();
      checks += 1;
      if (checks >= 12) window.clearInterval(timer);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [router]);
  return null;
}
