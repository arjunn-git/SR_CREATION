"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { StorefrontSettings } from "@/lib/config/storefront-settings";

const fields = {
  heroTitle: "Homepage headline",
  heroAccent: "Headline second line",
  introduction: "Homepage introduction",
  announcement: "Homepage announcement",
  instagramUrl: "Instagram link",
} as const;

export default function StorefrontSettingsPage() {
  const [settings, setSettings] = useState<StorefrontSettings>();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings").then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setSettings(data.settings);
    }).catch((error: Error) => setMessage(error.message));
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!settings) return;
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMessage("Storefront settings saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save settings.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-5 sm:p-8">
      <h1 className="atelier-display text-4xl">Storefront settings</h1>
      {message && <p role="status" className="rounded border border-[#e2d4c6] bg-white p-3">{message}</p>}
      {settings && (
        <form onSubmit={save} className="grid gap-5 rounded-xl border border-[#e2d4c6] bg-white p-5">
          {(Object.keys(fields) as (keyof typeof fields)[]).map((field) => (
            <label key={field} className="grid gap-2 font-medium">
              {fields[field]}
              <input type={field === "instagramUrl" ? "url" : "text"} required={field !== "announcement"}
                value={settings[field]} className="rounded border border-[#d9c4b5] p-2"
                onChange={(event) => setSettings({ ...settings, [field]: event.target.value })} />
            </label>
          ))}
          <label className="grid gap-2 font-medium">
            Browser tab icon URL
            <input type="url" value={settings.faviconUrl} maxLength={500} placeholder="https://…"
              className="rounded border border-[#d9c4b5] p-2"
              onChange={(event) => setSettings({ ...settings, faviconUrl: event.target.value.trim() })} />
            <span className="text-sm font-normal text-[#6B5B5E]">Use an HTTPS image URL for the storefront tab icon. Leave this blank to use the Shri Radha Creation logo.</span>
          </label>
          {settings.outlets.map((outlet, index) => (
            <fieldset key={index} className="grid gap-3 rounded border border-[#e2d4c6] p-3">
              <legend className="font-semibold">Outlet {index + 1}</legend>
              {(["name", "address", "query"] as const).map((field) => (
                <label className="grid gap-1" key={field}>
                  {field === "query" ? "Google Maps search" : field === "name" ? "Name" : "Address"}
                  <input required className="rounded border border-[#d9c4b5] p-2" value={outlet[field]}
                    onChange={(event) => {
                      const outlets = [...settings.outlets] as StorefrontSettings["outlets"];
                      outlets[index] = { ...outlet, [field]: event.target.value };
                      setSettings({ ...settings, outlets });
                    }} />
                </label>
              ))}
            </fieldset>
          ))}
          <button disabled={busy} className="atelier-button justify-self-start">{busy ? "Saving…" : "Save storefront"}</button>
        </form>
      )}
    </div>
  );
}
