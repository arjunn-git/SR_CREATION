"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { StoreContactDock } from "@/components/layout/StoreContactDock";
import type { AIAssistantWidget } from "./AIAssistantWidget";

export function AssistantLauncher({ instagramUrl }: { instagramUrl: string }) {
  const pathname = usePathname();
  const [Assistant, setAssistant] = useState<typeof AIAssistantWidget>();
  const [loading, setLoading] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const loadingModule = useRef(false);
  const hidden = pathname?.startsWith("/admin-portal");

  const openAssistant = useCallback(async () => {
    if (loadingModule.current) return;
    loadingModule.current = true;
    setLoading(true);
    setLoadFailed(false);
    try {
      const { AIAssistantWidget } = await import("./AIAssistantWidget");
      setAssistant(() => AIAssistantWidget);
    } catch {
      setLoadFailed(true);
    } finally {
      loadingModule.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      if (!hidden && !Assistant && sessionStorage.getItem("one_store_ai_open") === "true") void openAssistant();
    } catch { /* Session storage can be unavailable. */ }
  }, [hidden, Assistant, openAssistant]);

  if (hidden) return null;
  if (Assistant) return <Assistant instagramUrl={instagramUrl} initiallyOpen />;
  return (
    <>
      <StoreContactDock instagramUrl={instagramUrl} openAssistant={openAssistant} loading={loading} />
      <p role="status" className="sr-only">{loading ? "Loading shopping assistant" : loadFailed ? "Shopping assistant could not load. Try again." : ""}</p>
    </>
  );
}
