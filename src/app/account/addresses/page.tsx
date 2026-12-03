"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Plus, Pencil, Trash2, Check } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { DeliveryAddressFields } from "@/components/account/DeliveryAddressFields";
import { blankAddress, deliveryAddressError, type DeliveryAddress, type SavedDeliveryAddress } from "@/lib/config/delivery-address";
import { useMarket } from "@/lib/context/MarketContext";

export default function AddressesPage() {
  const { market } = useMarket();
  const router = useRouter();
  const editor = useRef<HTMLHeadingElement>(null);
  const [addresses, setAddresses] = useState<SavedDeliveryAddress[]>([]);
  const [address, setAddress] = useState<DeliveryAddress>(() => blankAddress(market));
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/account/addresses", { cache: "no-store" });
      if (response.status === 401) {
        router.replace("/login?next=/account/addresses");
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load your addresses.");
      setAddresses(data.addresses);
      setReady(true);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not load your addresses.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (editing) editor.current?.focus(); }, [editing]);

  const startEdit = (entry?: SavedDeliveryAddress) => {
    setAddress(entry ?? { ...blankAddress(market), is_default: addresses.length === 0 });
    setEditing(entry?.id ?? "new");
    setNotice("");
    setError("");
  };

  async function change(method: "POST" | "PUT" | "DELETE", body: Partial<SavedDeliveryAddress>, message: string) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const url = method === "DELETE" ? `/api/account/addresses?id=${encodeURIComponent(body.id || "")}` : "/api/account/addresses";
      const response = await fetch(url, {
        method, ...(method === "DELETE" ? {} : {
          headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not update the address.");
      setAddresses(data.addresses);
      setNotice(message);
      setEditing(null);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not update the address.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const message = deliveryAddressError(address);
    if (message) return setError(message);
    if (!editing) return;
    void change(editing === "new" ? "POST" : "PUT", { ...address, id: editing === "new" ? undefined : editing }, "Address saved.");
  }

  return (
    <>
      <Header />
      <main className="delivery-shell grow">
        <div className="delivery-heading">
          <div>
            <Link className="atelier-text-link" href="/account">My account</Link>
            <h1 className="atelier-display">Saved addresses</h1>
            <p>Manage the addresses you use for delivery.</p>
          </div>
          {ready && <button type="button" onClick={() => startEdit()} disabled={busy} className="atelier-button">
            <Plus className="size-4" aria-hidden="true" /> Add address
          </button>}
        </div>

        {notice && <p className="delivery-message" role="status">{notice}</p>}
        {!editing && error && <p className="delivery-message delivery-error" role="alert">{error}</p>}

        {editing && (
          <form onSubmit={submit} className="delivery-card delivery-editor">
            <h2 ref={editor} tabIndex={-1}>{editing === "new" ? "Add a delivery address" : "Edit delivery address"}</h2>
            {error && <p className="delivery-message delivery-error" role="alert">{error}</p>}
            <DeliveryAddressFields address={address} setAddress={setAddress} addressBook disabled={busy} />
            <label className="delivery-check">
              <input type="checkbox" checked={address.is_default} disabled={busy || addresses.length === 0 || editing === addresses[0]?.id}
                onChange={(event) => setAddress((current) => ({ ...current, is_default: event.target.checked }))} />
              Use as my default address
            </label>
            <div className="atelier-actions">
              <button type="submit" disabled={busy} className="atelier-button">{busy ? "Saving…" : "Save address"}</button>
              <button type="button" disabled={busy} className="atelier-text-link" onClick={() => { setEditing(null); setError(""); }}>Cancel</button>
            </div>
          </form>
        )}

        {loading ? <p role="status">Loading saved addresses…</p> : !ready ? (
          <button className="atelier-text-link" onClick={() => void load()}>Try again</button>
        ) : addresses.length ? (
          <ul className="delivery-address-grid" aria-label="Your delivery addresses">
            {addresses.map((entry) => (
              <li key={entry.id} className="delivery-card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2"><MapPin className="size-5 text-[#711e34]" aria-hidden="true" />{entry.label}</h2>
                  {entry.is_default && <span className="delivery-badge"><Check className="size-3.5" aria-hidden="true" /> Default</span>}
                </div>
                <address className="delivery-address-lines">
                  <strong>{entry.recipient_name}</strong><br />
                  {entry.line1}{entry.line2 ? `, ${entry.line2}` : ""}<br />
                  {entry.city}, {entry.state_or_province} {entry.postal_code}<br />
                  {entry.country_code === "GB" ? "United Kingdom" : "India"} · {entry.phone}
                </address>
                <div className="delivery-card-actions">
                  <button type="button" disabled={busy} onClick={() => startEdit(entry)} className="delivery-outline"
                    aria-label={`Edit ${entry.label} address for ${entry.recipient_name}`}><Pencil className="size-4" aria-hidden="true" /> Edit</button>
                  {!entry.is_default && <button type="button" disabled={busy} className="atelier-text-link"
                    onClick={() => void change("PUT", { id: entry.id, is_default: true }, "Default delivery address updated.")}>Make default</button>}
                  <button type="button" disabled={busy} className="delivery-outline"
                    aria-label={`Remove ${entry.label} address for ${entry.recipient_name}`}
                    onClick={() => {
                      if (window.confirm(`Remove the saved ${entry.label.toLowerCase()} address for ${entry.recipient_name}?`)) {
                        void change("DELETE", { id: entry.id }, "Address removed.");
                      }
                    }}><Trash2 className="size-4" aria-hidden="true" /> Remove</button>
                </div>
              </li>
            ))}
          </ul>
        ) : !editing && (
          <div className="delivery-card delivery-empty">
            <MapPin className="size-7 text-[#711e34]" aria-hidden="true" />
            <h2>No saved addresses yet</h2>
            <p>Add an address to fill in your delivery details faster at checkout.</p>
            <button type="button" className="atelier-text-link" onClick={() => startEdit()}>Add your first address</button>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
