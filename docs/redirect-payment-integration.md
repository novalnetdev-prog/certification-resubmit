# Redirect payment integration for merchant storefronts

## Required integration

The connector uses the authenticated Checkout session's `merchantReturnUrl`, falling back to the configured `MERCHANT_RETURN_URL`. Configure an HTTPS checkout URL, not the thank-you page. Generate localized return URLs on the merchant backend from trusted configuration. Never accept an arbitrary browser-supplied destination.

Before redirecting to Novalnet (including credit card 3DS), the processor records a Pending Authorization. On return it verifies the response and returns the shopper to checkout with `paymentReference` (the commercetools Payment ID, not the Novalnet TID). Preserve the original valid Checkout session. Do not create a new payment merely because the shopper returned.

## Storefront recovery

1. Read `paymentReference` from the checkout URL.
2. Restore the payment component if checkout uses multiple steps.
3. Initialize the Checkout browser SDK on the client, with the original session and the returned reference. Use `checkoutFlow` for full checkout or `paymentFlow` for payment-only checkout. Use the SDK version's documented initialization options; merge `{ paymentReference }` into those options on recovery.
4. Handle `checkout_completed` and use the SDK-provided order ID to navigate to the merchant confirmation page. Never create an order or navigate to confirmation based only on a browser query parameter.
5. Handle expired sessions or unresolved payments through backend reconciliation; do not blindly retry a potentially successful payment.

For SSR storefronts, dynamically import the SDK inside client-side initialization rather than importing it at module scope.

## Launchpad example (adapt to your storefront)

```ts
const paymentReference = searchParams.get('paymentReference');
const isPaymentReturn = Boolean(isCtPaymentOnly && paymentReference);
const step = isPaymentReturn ? 2 : Number(searchParams.get('step') ?? 0);
const recoveryOptions = paymentReference ? { paymentReference } : {};
```

Step 2 is specific to the tested B2C Launchpad. The merchant should merge recoveryOptions into its existing SDK options, retain the original session and prevent duplicate initialization. Full checkout and B2B storefronts must adapt this to their own component lifecycle.

## Failure and cancellation

Verified terminal failures may include `paymentStatus=failed` or `paymentStatus=cancelled` and `novalnetPaymentError`. Display the verified provider message as text (not HTML). Query parameters are editable and must not be used as proof of payment status or authorization to retry. Consult verified backend/SDK state before allowing retry; an unresolved return should be reconciled rather than treated as a definitive failure. Avoid logging return URLs or payment secrets. Remove stale return parameters after recovery is resolved.

## QA before release

Validate full checkout, payment-only and B2B, localized returns, PayPal/iDEAL success and cancellation, card 3DS success/failure, direct decline messages, expired session, interrupted browser communication, webhook reconciliation, duplicate returns and order confirmation. B2C payment-only successful recovery was previously observed; failure/cancellation and other storefront modes require final UI verification. These are integration requirements and illustrative snippets, not a complete drop-in storefront implementation.
