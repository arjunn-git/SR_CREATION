"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, LockKeyhole, MapPin, Package, Truck } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { DeliveryAddressFields } from "@/components/account/DeliveryAddressFields";
import { ProductImage } from "@/components/storefront/ProductImage";
import { blankAddress, deliveryAddressError, type DeliveryAddress, type SavedDeliveryAddress } from "@/lib/config/delivery-address";
import { storeWhatsAppUrl } from "@/lib/config/store-brand";
import { useMarket } from "@/lib/context/MarketContext";
import { getCartItemImage, useCart } from "@/lib/context/CartContext";
import { checkoutCartKey, rememberCheckout, rememberCodRequest } from "@/lib/checkout/snapshot";
import { loadRazorpay } from "@/lib/checkout/razorpay-client";
import type { OrderResult } from "@/lib/services/checkout";

type PaymentAvailability = { provider: "razorpay" | "stripe"; available: boolean; cashOnDelivery: boolean };
type CheckoutOrder = OrderResult & { orderNumber: string; totalAmount: number };
type ContactProfile = {
  email: string; full_name?: string; phone?: string; country?: string; street_address?: string;
  apartment_unit?: string; city?: string; state_or_province?: string; postal_code?: string;
};

export default function CheckoutPage() {
  const router = useRouter();
  const { market } = useMarket();
  const { items, itemCount, total, subtotal, discountAmount, shippingFee, appliedPromo, applyPromo } = useCart();
  const [profile, setProfile] = useState<ContactProfile | null>(null);
  const [addresses, setAddresses] = useState<SavedDeliveryAddress[]>([]);
  const [addressId, setAddressId] = useState("new");
  const [address, setAddress] = useState<DeliveryAddress>(() => blankAddress(market));
  const [payment, setPayment] = useState<PaymentAvailability | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<"online" | "cod" | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [promo, setPromo] = useState<string | null>(null);
  const [promoMessage, setPromoMessage] = useState("");
  const [pending, setPending] = useState<{ order: CheckoutOrder; key: string } | null>(null);
  const inProgress = useRef(false);
  const codRequest = useRef<{ key: string; id: string } | null>(null);
  const formatter = new Intl.NumberFormat(market === "IN" ? "en-IN" : "en-GB", {
    style: "currency", currency: market === "IN" ? "INR" : "GBP", minimumFractionDigits: market === "IN" ? 0 : 2,
  });
  const providerLabel = payment?.provider === "stripe" ? "Stripe" : "Razorpay";
  const cartKey = checkoutCartKey(items);
  const method = selectedMethod ?? (payment?.available ? "online" : "cod");
  const canSubmit = method === "cod" ? payment?.cashOnDelivery : payment?.available;
  const orderKey = JSON.stringify([market, method, cartKey, total, appliedPromo?.code, address]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setPayment(null);

    Promise.all([
      fetch("/api/account/profile", { cache: "no-store", signal: controller.signal }),
      fetch(`/api/checkout?market=${market}`, { cache: "no-store", signal: controller.signal }),
    ]).then(async ([accountResponse, paymentResponse]) => {
      if (accountResponse.status === 401) return router.replace("/login?next=/checkout");
      if (!accountResponse.ok || !paymentResponse.ok) throw new Error("Could not load checkout. Refresh the page to try again.");
      const [account, availability] = await Promise.all([accountResponse.json(), paymentResponse.json()]);
      if (controller.signal.aborted) return;

      const customer: ContactProfile = account.profile;
      const eligible: SavedDeliveryAddress[] = (account.addresses || []).filter((entry: SavedDeliveryAddress) => entry.country_code === market);
      const preferred = eligible.find((entry) => entry.is_default) || eligible[0];
      setProfile(customer);
      setAddresses(eligible);
      setAddressId(preferred?.id || "new");
      setAddress(preferred ?? {
        ...blankAddress(market), recipient_name: customer.full_name || "",
        ...(customer.country === market ? {
          phone: customer.phone || "", line1: [customer.apartment_unit, customer.street_address].filter(Boolean).join(", "),
          city: customer.city || "", state_or_province: customer.state_or_province || "", postal_code: customer.postal_code || "",
        } : {}),
      });
      setPayment(availability);
    }).catch((failure: Error) => {
      if (!controller.signal.aborted) setError(failure.message);
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [market, router]);

  function selectAddress(id: string) {
    setAddressId(id);
    setError("");
    setAddress(addresses.find((entry) => entry.id === id) ?? { ...blankAddress(market), recipient_name: profile?.full_name || "" });
  }

  function orderLink(order: CheckoutOrder) {
    return `/checkout/success?${new URLSearchParams({ orderNumber: order.orderNumber })}`;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!payment || !canSubmit || !profile || items.length === 0 || inProgress.current) return;
    const message = deliveryAddressError(address);
    if (message) return setError(message);

    inProgress.current = true;
    setBusy(true);
    setProgress(method === "cod" ? "Placing your order…" : "Preparing payment…");
    setError("");
    let keepBusy = false;
    try {
      const razorpay = method === "online" && payment.provider === "razorpay" ? await loadRazorpay() : undefined;
      let order = pending?.key === orderKey ? pending.order : undefined;
      if (!order) {
        if (method === "cod" && codRequest.current?.key !== orderKey) {
          codRequest.current = { key: orderKey, id: await rememberCodRequest(orderKey) };
        }
        const result = await fetch("/api/checkout", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: items.map(({ productId, variantId, quantity }) => ({ productId, variantId, quantity })),
            market, method, requestId: method === "cod" ? codRequest.current?.id : undefined,
            expectedTotal: total, promoCode: appliedPromo?.code,
            recipientName: address.recipient_name, phone: address.phone, countryCode: address.country_code,
            line1: address.line1, line2: address.line2, city: address.city,
            stateOrProvince: address.state_or_province, postalCode: address.postal_code,
          }),
        });
        const data = await result.json();
        if (result.status === 401) return router.push("/login?next=/checkout");
        if (!result.ok || !data.success || !data.orderNumber) throw new Error(data.error || "Could not place your order.");
        order = data as CheckoutOrder;
        setPending({ order, key: orderKey });
      }
      rememberCheckout(order.orderNumber, cartKey);

      if (order.paymentProvider === "cod") {
        router.replace(orderLink(order));
        keepBusy = true;
        return;
      }
      if (order.stripeCheckoutUrl) {
        window.location.assign(order.stripeCheckoutUrl);
        keepBusy = true;
        return;
      }
      const { razorpayOrderId, razorpayKeyId, orderNumber, totalAmount } = order;
      if (!razorpay || !razorpayOrderId || !razorpayKeyId) throw new Error("Could not open the payment provider.");
      const currentOrder = order;
      const gateway = new razorpay({
        key: razorpayKeyId, amount: Math.round(totalAmount * 100), currency: currentOrder.currency || "INR",
        name: "Shri Radha Creation", order_id: razorpayOrderId, description: `Order ${orderNumber}`,
        prefill: { name: address.recipient_name, email: profile.email, contact: address.phone },
        theme: { color: "#711e34" },
        handler: async (details) => {
          setProgress("Checking your payment…");
          try {
            await fetch("/api/payments/verify/razorpay", {
              method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(12000),
              body: JSON.stringify({
                orderNumber, razorpayOrderId: details.razorpay_order_id, razorpayPaymentId: details.razorpay_payment_id,
                razorpaySignature: details.razorpay_signature,
              }),
            });
          } catch {
            // The order page keeps checking as the webhook confirms payment.
          } finally {
            router.push(orderLink(currentOrder));
          }
        },
        modal: { ondismiss: () => {
          setError("Payment was closed. Reopen payment to continue with this order, or check its status.");
          inProgress.current = false;
          setBusy(false);
          setProgress("");
        } },
      });
      setProgress("Payment window open");
      gateway.open();
      keepBusy = true;
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not start checkout.");
    } finally {
      if (!keepBusy) {
        inProgress.current = false;
        setBusy(false);
        setProgress("");
      }
    }
  }

  return (
    <>
      <Header />
      <main className="delivery-shell grow">
        <div className="delivery-heading">
          <div>
            <Link href="/cart" className="atelier-text-link">Back to cart</Link>
            <h1 className="atelier-display">Checkout</h1>
            <p>Review delivery details and choose how to pay.</p>
          </div>
          <span className="delivery-badge"><LockKeyhole className="size-3.5" aria-hidden="true" /> Secure checkout</span>
        </div>

        {loading ? <p role="status">Loading checkout…</p> : !profile ? (
          <div className="delivery-card delivery-empty">
            <p role="alert">{error || "Sign in to continue."}</p>
            <Link className="atelier-button" href="/login?next=/checkout">Sign in</Link>
          </div>
        ) : !itemCount ? (
          <div className="delivery-card delivery-empty">
            <Package className="size-7 text-[#711e34]" aria-hidden="true" />
            <h2>Your cart is empty</h2>
            <Link className="atelier-text-link" href="/products">Shop the collection</Link>
          </div>
        ) : (
          <form className="checkout-grid" onSubmit={submit}>
            <div className="checkout-stack">
              <section className="delivery-card checkout-section" aria-labelledby="checkout-delivery">
                <div className="checkout-section-title"><Truck className="size-5" aria-hidden="true" /><h2 id="checkout-delivery">Delivery details</h2></div>
                <p className="checkout-muted">Order updates go to <strong>{profile.email}</strong>.</p>
                {addresses.length > 0 && (
                  <fieldset disabled={busy} className="checkout-address-options">
                    <legend className="sr-only">Select a delivery address</legend>
                    {addresses.map((entry) => (
                      <label className="checkout-address-choice" key={entry.id}>
                        <input type="radio" name="address" checked={addressId === entry.id} onChange={() => selectAddress(entry.id)} />
                        <span>
                          <strong>{entry.label} · {entry.recipient_name}</strong>
                          <span>{entry.line1}{entry.line2 ? `, ${entry.line2}` : ""}, {entry.city}, {entry.state_or_province} {entry.postal_code}</span>
                          <span>{entry.phone}</span>
                        </span>
                        {entry.is_default && <span className="delivery-badge">Default</span>}
                      </label>
                    ))}
                    <label className="checkout-address-choice">
                      <input type="radio" name="address" checked={addressId === "new"} onChange={() => selectAddress("new")} />
                      <strong>Use another address</strong>
                    </label>
                  </fieldset>
                )}
                {addressId === "new" && <DeliveryAddressFields address={address} setAddress={setAddress} disabled={busy} />}
                <Link href="/account/addresses" className="atelier-text-link"><MapPin className="size-4" aria-hidden="true" /> Manage saved addresses</Link>
              </section>

              <section className="delivery-card checkout-section" aria-labelledby="checkout-payment">
                <div className="checkout-section-title"><CreditCard className="size-5" aria-hidden="true" /><h2 id="checkout-payment">Payment</h2></div>
                <fieldset className="checkout-address-options" disabled={busy || Boolean(pending)}>
                  <legend className="sr-only">Payment method</legend>
                  {payment?.cashOnDelivery && (
                    <label className="checkout-address-choice">
                      <input type="radio" name="payment" checked={method === "cod"} onChange={() => setSelectedMethod("cod")} />
                      <span><strong>Cash on delivery</strong><span>Pay the order total in cash when your parcel arrives.</span></span>
                    </label>
                  )}
                  <label className="checkout-address-choice">
                    <input type="radio" name="payment" checked={method === "online"} disabled={!payment?.available} onChange={() => setSelectedMethod("online")} />
                    <span><strong>Pay online with {providerLabel}</strong><span>{payment?.available ? "Pay in the secure payment window." : "Online payment is currently unavailable."}</span></span>
                  </label>
                </fieldset>
                {!payment?.available && !payment?.cashOnDelivery && (
                  <p className="delivery-message delivery-error" role="status">
                    Online payment is currently unavailable. <a href={storeWhatsAppUrl} target="_blank" rel="noopener noreferrer">Contact the store on WhatsApp</a> to place an order.
                  </p>
                )}
                {error && <p className="delivery-message delivery-error" role="alert">{error}</p>}
                {pending && <Link className="atelier-text-link" href={orderLink(pending.order)}>Check order {pending.order.orderNumber}</Link>}
                {busy && progress && <p role="status" className="checkout-muted">{progress}</p>}
              </section>
            </div>

            <aside className="delivery-card checkout-summary" aria-label="Order summary">
              <h2>Order summary <small>({itemCount})</small></h2>
              <ul className="checkout-items">
                {items.map((item) => (
                  <li key={item.id}>
                    <ProductImage src={getCartItemImage(item)} alt="" className="size-12 rounded-md object-cover" />
                    <div>
                      <strong>{item.productName}</strong>
                      <p>{item.variantName ? `${item.variantName} · ` : ""}Qty {item.quantity}</p>
                    </div>
                    <strong>{formatter.format((market === "IN" ? item.priceInr : item.priceGbp) * item.quantity)}</strong>
                  </li>
                ))}
              </ul>
              <div className="checkout-promo">
                <label className="delivery-field">
                  <span>Promo code</span>
                  <input value={promo ?? appliedPromo?.code ?? ""} maxLength={40} autoComplete="off"
                    onChange={(event) => setPromo(event.target.value)} disabled={busy}
                    onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); setPromoMessage(applyPromo(promo ?? appliedPromo?.code ?? "") ? "Promotion applied." : "That promo code is unavailable."); } }} />
                </label>
                <button type="button" className="delivery-outline" disabled={busy}
                  onClick={() => setPromoMessage(applyPromo(promo ?? appliedPromo?.code ?? "") ? "Promotion applied." : "That promo code is unavailable.")}>Apply</button>
              </div>
              {promoMessage && <p role="status" className="checkout-muted">{promoMessage}</p>}
              <dl className="checkout-totals">
                <div><dt>Subtotal</dt><dd>{formatter.format(subtotal)}</dd></div>
                <div><dt>Shipping</dt><dd>{shippingFee === 0 ? "Free" : formatter.format(shippingFee)}</dd></div>
                {discountAmount > 0 && <div><dt>Discount</dt><dd>−{formatter.format(discountAmount)}</dd></div>}
                <div className="checkout-total"><dt>Total</dt><dd>{formatter.format(total)}</dd></div>
              </dl>
              <button type="submit" className="atelier-button w-full" disabled={busy || !canSubmit}>
                <LockKeyhole className="size-4" aria-hidden="true" />
                {busy ? progress || "Starting checkout…" : !canSubmit ? "Payment unavailable" : method === "cod" ? "Place cash-on-delivery order" : pending?.key === orderKey ? "Reopen payment" : `Pay ${formatter.format(total)}`}
              </button>
            </aside>
          </form>
        )}
      </main>
      <Footer />
    </>
  );
}
