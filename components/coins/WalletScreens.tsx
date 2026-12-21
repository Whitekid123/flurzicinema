"use client";

import { useState } from "react";
import { useCoinPreview } from "./CoinAccess";
import { CoinHeading, CoinLink, CoinMark, ServiceNotice } from "./CoinUi";
import { exampleActivity, examplePacks, formatCoins, formatPounds } from "./coin-examples";

export function WalletScreen() {
  const preview = useCoinPreview();
  return (
    <>
      <CoinHeading title="My Coins" description="Manage your viewing balance and rewards."/>
      <div className="coin-grid coin-grid-wide">
        <section className="coin-box">
          <h2>Your Cinema Coins</h2>
          {preview ? <>
            <p className="coin-amount"><CoinMark/> 1,250</p>
            <p>About 12h 30m of standard viewing at the illustrative rate.</p>
          </> : <ServiceNotice>Your viewing balance is unavailable until the coin service is connected.</ServiceNotice>}
          <div className="coin-actions"><CoinLink href="/coins/store" primary>Get coins</CoinLink><CoinLink href="/coins/activity">Coin activity</CoinLink></div>
        </section>
        <section className="coin-box">
          <h2>Monthly Premium</h2>
          <p>See plans and their monthly viewing allowances.</p>
          <CoinLink href="/premium">View plans</CoinLink>
        </section>
      </div>
      <h2 className="coin-section-title">Earn Cinema Coins</h2>
      <div className="coin-grid">
        <section className="coin-box">
          <h3>Watch &amp; Earn</h3>
          <p>{preview ? "7 of 15 example ads completed today · 14 minutes" : "See how rewarded viewing will work."}</p>
          <CoinLink href="/rewards/ads" primary>Watch &amp; Earn</CoinLink>
        </section>
        <section className="coin-box">
          <h3>Cinema Streak</h3>
          <p>{preview ? "3 days in a row in the example cycle" : "See the provisional daily reward schedule."}</p>
          <CoinLink href="/rewards/streak">View streak</CoinLink>
        </section>
      </div>
      <section className="coin-box coin-spaced">
        <h2>Balance details</h2>
        <dl className="coin-rows">
          <div><dt>Purchased coins <small>Unused purchased credits can be eligible for a refund.</small></dt><dd>{preview ? "1,000 coins" : "Unavailable"}</dd></div>
          <div><dt>Rewards and bonus coins <small>Promotional coins have no cash redemption value.</small></dt><dd>{preview ? "250 coins" : "Unavailable"}</dd></div>
          <div><dt>Streak and monthly viewing coins</dt><dd>{preview ? "0 coins in this example" : "Unavailable"}</dd></div>
        </dl>
        <CoinLink href="/coins/refund">Request a refund</CoinLink>
      </section>
    </>
  );
}

export function CoinStoreScreen() {
  const preview = useCoinPreview();
  return (
    <>
      <CoinHeading title="Get Coins" description="Choose a coin pack for standard viewing."/>
      {preview ? <>
        <p className="coin-notice">Proposed UK pack prices and bonuses for review. Prices and expiry rules require commercial approval.</p>
        <div className="coin-grid coin-grid-packs">
          {examplePacks.map(pack => (
            <article className="coin-box coin-pack" key={pack.id}>
              <h2><CoinMark/> {formatCoins(pack.purchased + pack.bonus)} coins</h2>
              <p>{formatCoins(pack.purchased)} purchased coins</p>
              <p>{pack.bonus ? "+" + formatCoins(pack.bonus) + " bonus coins · " + (pack.bonus / pack.purchased * 100) + "% extra" : "Starter pack"}</p>
              <strong className="coin-pack-price">{formatPounds(pack.price)}</strong>
              <CoinLink href={"/checkout/coins?pack=" + pack.id} primary>Preview this pack</CoinLink>
            </article>
          ))}
        </div>
      </> : <section className="coin-box"><h2>Coin packs are unavailable</h2><ServiceNotice>Approved pricing and the payment provider are required before coin packs can be bought.</ServiceNotice></section>}
      <p className="coin-footnote">The web handover specifies a £5 minimum top-up for the UK. Unused purchased credits can be eligible for a refund. Promotional coins have no cash redemption value.</p>
      <div className="coin-actions"><CoinLink href="/coins">Back to My Coins</CoinLink><CoinLink href="/coins/refund">Refund eligibility</CoinLink></div>
    </>
  );
}

const activityFilters = ["All", "Purchased", "Rewards", "Subscription", "Used", "Refunds"] as const;
const exampleActivityDownload = "data:text/csv;charset=utf-8," + encodeURIComponent(
  ["Date,Example event,Category,Change in Cinema Coins", ...exampleActivity.map(entry =>
    [entry.date, entry.title, entry.category, formatCoins(entry.amount).replaceAll(",", "")].join(",")
  )].join("\r\n")
);

export function ActivityScreen() {
  const preview = useCoinPreview();
  const [filter, setFilter] = useState<(typeof activityFilters)[number]>("All");
  const entries = filter === "All" ? exampleActivity : exampleActivity.filter(entry => entry.category === filter);
  return (
    <>
      <CoinHeading title="Coin activity" description="Track earned, purchased and used Cinema Coins."/>
      {preview && <div className="coin-filters" role="group" aria-label="Filter example activity">
        {activityFilters.map(item => <button type="button" key={item} aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}
      </div>}
      <section className="coin-box">
        <h2>{preview ? "Illustrative activity" : "Recent activity"}</h2>
        {preview ? entries.length ? <ul className="coin-rows">
          {entries.map(entry => (
            <li key={entry.title}>
              <details className="coin-activity-detail">
                <summary>{entry.title}<small>{entry.date} · {entry.source}</small></summary>
                <p>{entry.expiry}</p>
              </details>
              <strong className="coin-delta" data-credit={entry.amount > 0}>{entry.amount < 0 ? "−" : "+"}{formatCoins(Math.abs(entry.amount))} coins</strong>
            </li>
          ))}
        </ul> : <ServiceNotice>No example entries for this filter.</ServiceNotice>
        : <ServiceNotice>Account activity and receipts will appear when the coin service is connected.</ServiceNotice>}
        <div className="coin-actions">
          <CoinLink href="/coins/refund">Request a refund</CoinLink>
          {preview && <a className="cinema-button" href={exampleActivityDownload} download="flurzi-example-coin-activity.csv">Download example activity</a>}
          <CoinLink href="/coins">Back to My Coins</CoinLink>
        </div>
      </section>
      <p className="coin-footnote">Downloadable account activity requires a connected ledger.</p>
    </>
  );
}

export function RefundScreen() {
  const preview = useCoinPreview();
  const [amount, setAmount] = useState("12000");
  const numeric = /^[0-9]+$/.test(amount) ? Number(amount) : 0;
  const valid = numeric > 0 && numeric <= 12_000;
  return (
    <>
      <CoinHeading title="Request a refund" description="Refund eligible unused purchased coins to the original payment method."/>
      {preview ? <div className="coin-grid coin-grid-wide">
        <section className="coin-box">
          <h2>Example purchase</h2>
          <div className="coin-selection"><strong>18 December 2026 · £20.00</strong><small>20,000 purchased coins · 12,000 unused in the example</small><span>Selected</span></div>
          <div className="coin-selection" data-unavailable="true"><strong>12 December 2026 · £5.00</strong><small>5,000 purchased coins · 0 unused</small><span>Ineligible</span></div>
          <label className="coin-field" htmlFor="example-refund-coins">Example refund amount in coins</label>
          <input id="example-refund-coins" value={amount} onChange={event => setAmount(event.target.value)} inputMode="numeric" pattern="[0-9]*" maxLength={5} aria-invalid={!valid} aria-describedby="example-refund-help"/>
          <p id="example-refund-help">{valid ? "Try a value between 1 and 12,000 coins." : "Enter a whole number between 1 and 12,000 coins."}</p>
        </section>
        <section className="coin-box">
          <h2>Refund summary</h2>
          <dl className="coin-rows"><div><dt>Eligible purchased coins</dt><dd>12,000 coins</dd></div></dl>
          <p>Estimated refund</p>
          <p className="coin-amount" aria-live="polite">{valid ? formatPounds(numeric / 1000) : "—"}</p>
          <p>Illustrative estimate from the original £20.00 payment. The payment provider will verify unused principal and any adjustments to unused bonus credits.</p>
          <ServiceNotice>Submitting refund requests requires a connected provider.</ServiceNotice>
        </section>
      </div> : <section className="coin-box"><h2>No purchase records available</h2><ServiceNotice>Refund eligibility, quotes and submission require a connected payment provider.</ServiceNotice></section>}
      <div className="coin-actions coin-spaced"><CoinLink href="/coins/activity">View coin activity</CoinLink><CoinLink href="/coins">Back to My Coins</CoinLink></div>
    </>
  );
}
