"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { getFaviconUrlForPath } from "@/lib/services/favicon";

export function DynamicFaviconManager({ customIcon }: { customIcon?: string }) {
  const pathname = usePathname();
  const icon = customIcon && !pathname?.startsWith("/admin") ? customIcon : getFaviconUrlForPath(pathname || "/");

  useEffect(() => {
    const link = document.createElement("link");
    link.id = "dynamic-favicon";
    link.rel = "icon";
    if (icon.startsWith("/favicons/")) link.type = "image/svg+xml";
    link.href = icon;
    document.head.append(link);
    // A page-specific metadata response can finish after the navigation.
    const observer = new MutationObserver(() => {
      const icons = document.head.querySelectorAll('link[rel="icon"]');
      if (icons[icons.length - 1] !== link) document.head.append(link);
    });
    observer.observe(document.head, { childList: true });
    return () => { observer.disconnect(); link.remove(); };
  }, [icon]);

  return null;
}
