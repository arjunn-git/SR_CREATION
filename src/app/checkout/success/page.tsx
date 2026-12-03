import { Suspense } from "react";
import Link from "next/link";
import { CircleCheck, Clock, CreditCard, MapPin } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ConfirmedCheckoutCart } from "@/components/storefront/ConfirmedCheckoutCart";
import { RefreshPendingPayment } from "@/components/storefront/RefreshPendingPayment";
import { getSecureOrderDetails } from "@/lib/services/payments";

export const dynamic = "force-dynamic";

type StatusParams = Promise<{
  orderNumber?: string;
  order_number?: string;
  orderId?: string;
  order_id?: string;
  token?: string;
  access_token?: string;
}>;

async function PaymentDetails({ searchParams }: { searchParams: StatusParams }) {
  const params = await searchParams;
  const orderNumber = (params.orderNumber || params.order_number || params.orderId || params.order_id || "")
    .toString().replace(/\s+/g, "").toUpperCase();
  const token = params.token || params.access_token;
  const result = orderNumber ? await getSecureOrderDetails(orderNumber, token) : null;
  const order = result?.order;

  if (!order) {
    const signIn = result?.status === 403;
    const next = `/checkout/success?${new URLSearchParams({ orderNumber })}`;
    return (
      <section className="delivery-card checkout-section payment-result">
        <CreditCard className="size-7" aria-hidden="true" />
        <h1 className="atelier-display">{signIn ? "Sign in to view this order" : "Order unavailable"}</h1>
        <p>{result?.error || "Open your orders to find a payment reference."}</p>
        {signIn ? <Link className="atelier-button" href={`/login?${new URLSearchParams({ next })}`}>Sign in</Link>
          : <Link className="atelier-button" href="/orders">View orders</Link>}
      </section>
    );
  }

  const refunded = order.payment_status === "refunded";
  const cancelled = order.status === "cancelled";
  const paid = !cancelled && order.payment_status === "succeeded";
  const pending = !cancelled && (order.payment_status === "pending" || order.payment_status === "processing");
  const title = paid ? "Payment confirmed" : refunded ? "Payment refunded" : cancelled ? "Order cancelled"
    : pending ? "Waiting for payment confirmation" : "Payment could not be confirmed";
  const message = paid ? "Thank you for your order. Track delivery from your orders."
    : pending ? "We’ll update this page when the payment provider confirms the transaction."
    : "Check your orders or contact the store for help with this payment.";
  const StatusIcon = paid ? CircleCheck : pending ? Clock : CreditCard;
  const amount = new Intl.NumberFormat(order.currency === "INR" ? "en-IN" : "en-GB", {
    style: "currency", currency: order.currency,
  }).format(order.total_amount);

  return (
    <section className="delivery-card checkout-section payment-result">
      {paid && <ConfirmedCheckoutCart orderNumber={order.order_number} />}
      {pending && <RefreshPendingPayment />}
      <StatusIcon className="size-8" aria-hidden="true" />
      <h1 className="atelier-display">{title}</h1>
      <p>{message}</p>
      <dl className="payment-result-details">
        <div><dt>Order reference</dt><dd>{order.order_number}</dd></div>
        <div><dt>Order total</dt><dd>{amount}</dd></div>
        {paid && order.payment_reference && <div><dt>Payment reference</dt><dd>{order.payment_reference}</dd></div>}
        {paid && <div><dt>Fulfilment</dt><dd>{order.status}</dd></div>}
      </dl>
      <div className="payment-result-actions">
        <Link href="/orders" className="atelier-button"><MapPin className="size-4" aria-hidden="true" /> View orders</Link>
        <Link href={paid ? "/products" : "/support"} className="atelier-text-link">{paid ? "Continue shopping" : "Contact the store"}</Link>
      </div>
    </section>
  );
}

export default function CheckoutSuccessPage({ searchParams }: { searchParams: StatusParams }) {
  return (
    <>
      <Header />
      <main className="delivery-shell grow">
        <Suspense fallback={<p role="status" className="payment-result">Checking payment status…</p>}>
          <PaymentDetails searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
