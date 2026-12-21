"use client";

import { useCoinPreview } from "./CoinAccess";
import { CoinHeading, CoinLink, CoinMark, ServiceNotice, StatusPanel } from "./CoinUi";
import { examplePacks, formatCoins, formatPounds } from "./coin-examples";

function exampleStatusHref(state: "pending" | "success" | "failed", packId: string) {
  return "/checkout/" + state + "?pack=" + encodeURIComponent(packId);
}

export function CoinCheckoutScreen({ packId }: { packId?: string }) {
  const preview = useCoinPreview();
  const pack = preview ? examplePacks.find(item => item.id === packId) : undefined;
  return (
    <>
      <CoinHeading title="Checkout" description="Review the coin pack and payment details."/>
      {pack ? <>
        <div className="coin-grid coin-grid-wide">
          <section className="coin-box">
            <h2>Payment details</h2>
            <dl className="coin-rows">
              <div><dt>Billing country</dt><dd>United Kingdom</dd></div>
              <div><dt>Payment method</dt><dd>Hosted checkout</dd></div>
            </dl>
            <ServiceNotice>This is an example quote. Secure checkout will be available after the payment provider is connected.</ServiceNotice>
            <CoinLink href="/coins/store">Choose another pack</CoinLink>
          </section>
          <section className="coin-box">
            <h2>Order summary</h2>
            <p className="coin-total"><CoinMark/> {formatCoins(pack.purchased + pack.bonus)} Cinema Coins</p>
            <dl className="coin-rows">
              <div><dt>Purchased coins</dt><dd>{formatCoins(pack.purchased)}</dd></div>
              <div><dt>Bonus coins</dt><dd>{formatCoins(pack.bonus)}</dd></div>
              <div><dt>Illustrative total</dt><dd><strong>{formatPounds(pack.price)}</strong></dd></div>
            </dl>
            <p className="coin-footnote">The provider will confirm the quote, applicable tax and eligibility.</p>
          </section>
        </div>
        <section className="coin-box coin-spaced">
          <h2>Example payment states</h2>
          <div className="coin-actions">
            <CoinLink href={exampleStatusHref("pending", pack.id)}>Pending example</CoinLink>
            <CoinLink href={exampleStatusHref("success", pack.id)}>Receipt example</CoinLink>
            <CoinLink href={exampleStatusHref("failed", pack.id)}>Unsuccessful example</CoinLink>
          </div>
        </section>
      </> : <section className="coin-box">
        <h2>{preview ? "Choose a coin pack" : "Checkout unavailable"}</h2>
        <ServiceNotice>{preview ? "Select an example pack to review a checkout quote." : "A connected provider and a verified price quote are required before checkout."}</ServiceNotice>
        <CoinLink href="/coins/store">Back to Get Coins</CoinLink>
      </section>}
    </>
  );
}

export type CoinPaymentStatus = "pending" | "complete" | "unsuccessful";

export function CoinResultScreen({ state, packId }: { state: CoinPaymentStatus; packId?: string }) {
  const preview = useCoinPreview();
  const pack = preview ? examplePacks.find(item => item.id === packId) : undefined;
  const back = <CoinLink href="/coins/store">Back to Get Coins</CoinLink>;
  return (
    <>
      <CoinHeading title="Payment status" description="Review the status of a coin pack purchase."/>
      {!preview || !pack ? (
        <StatusPanel title="No payment status available" icon="…" accent="pending" actions={back}>
          <p>{preview ? "Select a pack from the store to review example states." : "A connected provider must verify payment status."}</p>
        </StatusPanel>
      ) : state === "complete" ? (
        <StatusPanel title="Purchase complete · example" icon="✓" accent="success" actions={<><CoinLink href="/browse" primary>Continue to Flurzi Cinema</CoinLink><CoinLink href="/coins/activity">View coin activity</CoinLink></>}>
          <p className="coin-total">{formatCoins(pack.purchased + pack.bonus)} coins in this illustration</p>
          <p>{formatCoins(pack.purchased)} purchased · {formatCoins(pack.bonus)} bonus</p>
          <p>Example receipt reference FC-EXAMPLE-001 · {formatPounds(pack.price)} GBP</p>
          <p>A live receipt is issued after the provider verifies the payment.</p>
        </StatusPanel>
      ) : state === "pending" ? (
        <StatusPanel title="Payment pending · example" icon="…" accent="pending" actions={back}>
          <p>A pending payment will appear here while the provider verifies it. A confirmed payment updates the coin balance.</p>
        </StatusPanel>
      ) : (
        <StatusPanel title="Payment unsuccessful · example" icon="!" accent="error" actions={<><CoinLink href={"/checkout/coins?pack=" + encodeURIComponent(pack.id)} primary>Return to checkout preview</CoinLink>{back}</>}>
          <p>An unsuccessful payment adds no coins. A verified status is required before a real retry is offered.</p>
        </StatusPanel>
      )}
    </>
  );
}
