# Shri Radha Creation

The Agra storefront sells festive wear, casual clothing, and school and college uniforms. The owner portal manages products, collections, inventory, orders, and homepage content.

- [Live storefront](https://one-store-gray.vercel.app/)
- [Owner portal](https://one-store-gray.vercel.app/admin-portal/login)

## Configure the production store

1. **Supabase.** Apply the migrations in `supabase/migrations` in order. Existing projects should apply the pending migrations only. The store operations migration adds the image bucket, storefront settings, and transactional product, inventory, order, and payment functions. `supabase/seed.sql` is a local test fixture. Publish real products and stock through the portal. If the existing project has Supabase Auth but the product tables are missing, run `supabase/migrations/20261203000003_restore_store_catalog.sql` in that project's SQL Editor. This installs product tables and catalog operations without seeding inventory. Then run `supabase/migrations/20261203000004_restore_store_operations.sql` to restore orders, storefront settings and activity storage.
2. **Vercel.** Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (or `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`), `SUPABASE_SERVICE_ROLE_KEY`, and `NEXT_PUBLIC_SITE_URL`. Set the owner's `ADMIN_EMAIL`, a strong `ADMIN_PASSWORD`, and a random `ADMIN_SESSION_SECRET` of at least 32 characters. On first successful owner sign-in, the application enrolls the configured email in the admin registry. A verified Supabase password for that email is also supported. Keep secret values in Vercel.
3. **Customer sign-in.** In Supabase Auth, enable email login and include `{{ .Token }}` in the passwordless email template so customers receive the full verification code. Configure the production site URL and the callback URL `/auth/callback` if using Google or Apple sign-in.
4. **Payments.** For INR orders set `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and `RAZORPAY_WEBHOOK_SECRET`; register the `payment.captured` and `order.paid` webhook at `/api/webhooks/razorpay`. For GBP orders set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`; register `checkout.session.completed` and `checkout.session.async_payment_succeeded` at `/api/webhooks/stripe`. Verify the full payment flow using provider test credentials in a staging project. Investigate any outstanding payments created before this migration in the provider dashboard before marking them fulfilled.
5. **Shopping assistant.** Set one of `OPENAI_API_KEY`, `GEMINI_API_KEY`, or `GROQ_API_KEY` to enable streaming model responses. Optionally set `AI_PROVIDER` to `openai`, `gemini`, or `groq` and choose `AI_MODEL`. The assistant uses catalog matching and store links when a provider is unavailable. Order lookup requires a verified customer session and uses that customer's saved orders.
6. **Analytics.** The storefront loads Google Tag Manager container `GTM-N234BNJ9`, which publishes to GA4 property `G-M57DQ68PWF`. To use another container, set `NEXT_PUBLIC_GTM_CONTAINER_ID` and its corresponding `NEXT_PUBLIC_GA_MEASUREMENT_ID`. Use Tag Assistant or GA4 Realtime to confirm storefront events after deployment.
7. **Redeploy.** Open the owner portal. Publish products, confirm prices and initial stock, then place a staging order and verify it arrives in **Orders**. Configure email delivery separately if you want order notifications in addition to the portal.

## Owner workflows

- **Products** and **Add product** manage images, prices, variants, availability, and publication. Catalog prices are in rupees. Deleting a product removes unused listings and archives products linked to existing orders.
- **Collections** adds, edits, and hides storefront categories.
- **Inventory** adjusts stock with a recorded reason.
- **Orders** refreshes automatically. Open an order to see payment status and items, set fulfillment status, or add tracking. Cancelling an unpaid order releases stock reserved by that order.
- **Cash on delivery** is available for Indian deliveries after applying `20261204000001_cash_on_delivery.sql`. Mark a parcel as shipped, then select delivered and confirm that cash was collected. The order only counts as paid after that confirmation.
- **Storefront settings** edits homepage copy, the Instagram link, outlet details, and the browser tab icon.

## WhatsApp order and enquiry notifications

Customers can share order details or send an enquiry directly to +91 98088 09939 using the WhatsApp links on the store. To enable automatic notifications, configure a Meta WhatsApp Business sender that can message the owner’s number. Set the sender’s ID and access token in Vercel as `WHATSAPP_PHONE_NUMBER_ID` and `WHATSAPP_ACCESS_TOKEN`. Configure two approved templates in `WHATSAPP_ORDER_TEMPLATE` and `WHATSAPP_ENQUIRY_TEMPLATE`. Each template uses two body variables in order, the order or ticket reference and the details. Set `WHATSAPP_TEMPLATE_LANGUAGE` to the approved template language and redeploy.

Store any additional private order recipients in the Supabase `order_whatsapp_recipients` table as international digits, including the country code. Only the server can read this table. Enquiries and customer-facing WhatsApp links continue to use the public store number.

## Local development

Copy `.env.example` to `.env.local` and use a development Supabase project and test payment keys.

```sh
npm ci
npm run dev
npm test
npm run build
```
