"use client";

import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";
import { useCoinPreview } from "./CoinAccess";
import { CoinHeading, CoinLink, CoinMark, ServiceNotice } from "./CoinUi";
import { formatCoins, streakRewards } from "./coin-examples";

export function RewardAdsScreen({ example }: { example?: "player" | "complete" }) {
  const preview = useCoinPreview();
  const router = useRouter();
  const completed = 7;
  const maxAds = 15;
  const coins = completed * 10 / 3;
  return (
    <>
      <CoinHeading title="Watch &amp; Earn" description="Complete eligible rewarded advertisements to earn standard viewing time."/>
      <div className="coin-grid coin-grid-wide">
        <section className="coin-box">
          <h2>Today’s viewing rewards</h2>
          {preview ? <>
            <p className="coin-amount">{completed * 2} minutes</p>
            <p>{completed} of {maxAds} advertisements completed in this example.</p>
            <ol className="coin-ad-progress" aria-label="Example daily progress">
              {Array.from({ length: maxAds }, (_, i) => <li key={i} data-complete={i < completed} aria-label={"Ad " + (i + 1) + (i < completed ? ": completed in example" : ": remaining in example")}>{i < completed ? "✓" : i + 1}</li>)}
            </ol>
            <p>Up to 30 minutes from 15 eligible completed ads per day.</p>
            <CoinLink href="/rewards/ads/player" primary>View rewarded ad example</CoinLink>
          </> : <ServiceNotice>No rewarded ads are available. Verified rewards will appear here when an eligible provider is connected.</ServiceNotice>}
        </section>
        <section className="coin-box">
          <h2>How it works</h2>
          <ol className="coin-instructions">
            <li><strong>Watch a rewarded ad</strong><p>Choose an eligible advertisement.</p></li>
            <li><strong>Earn Cinema Coins</strong><p>Each verified completion earns 2 minutes of standard viewing when available.</p></li>
            <li><strong>Enjoy your film</strong><p>Use reward coins for standard viewing.</p></li>
          </ol>
        </section>
      </div>
      {preview && <p className="coin-footnote">Today’s reward coins in the example: {formatCoins(coins)} of 50.</p>}
      <div className="coin-actions coin-spaced"><CoinLink href="/rewards/streak">View streak</CoinLink><CoinLink href="/coins">Back to My Coins</CoinLink></div>
      {preview && example && <Modal title={example === "player" ? "Rewarded advertisement example" : "Reward earned example"} onClose={() => router.replace("/rewards/ads")} wide>
        <div className="coin-reward-modal">
          <p className="coin-example" role="note">Design preview · No advertisement is played and no reward is issued.</p>
          {example === "player" ? <>
            <h2>Rewarded advertisement</h2>
            <p>Complete an eligible ad to earn 2 minutes of standard viewing. Rewards require provider verification.</p>
            <div className="coin-video-placeholder"><span>Advertisement player preview</span></div>
            <div className="coin-actions"><CoinLink href="/rewards/ads/complete" primary>View reward example</CoinLink><CoinLink href="/rewards/ads">Close ad example</CoinLink></div>
          </> : <>
            <h2>Reward earned · example</h2>
            <p className="coin-total"><CoinMark/> +2 minutes of viewing</p>
            <p>8 of 15 advertisements completed in this example.</p>
            <div className="coin-actions"><CoinLink href="/rewards/ads/player" primary>Return to ad example</CoinLink><CoinLink href="/rewards/ads">Back to Watch &amp; Earn</CoinLink></div>
          </>}
        </div>
      </Modal>}
    </>
  );
}

export function StreakScreen() {
  const preview = useCoinPreview();
  return (
    <>
      <CoinHeading title="Cinema Streak" description="Return daily and keep the rewards going."/>
      <section className="coin-box">
        <h2>Your streak</h2>
        {preview ? <>
          <p className="coin-amount">3 days in a row</p>
          <p>The example shows a claimed day. No claim is made in this preview.</p>
          <ol className="coin-streak">
            {streakRewards.map((reward, index) => <li key={index} data-claimed={index < 3}><span>Day {index + 1}</span><strong aria-label={index < 3 ? "Claimed in the example" : "Unclaimed in the example"}>{index < 3 ? "✓" : "C"}</strong><small>{reward} coins</small></li>)}
          </ol>
          <p>Illustrative weekly total: 50 coins.</p>
        </> : <ServiceNotice>Your streak and eligibility will appear when verified reward activity is connected.</ServiceNotice>}
      </section>
      <section className="coin-box coin-spaced">
        <h2>Streak rules</h2>
        <p>Proposed schedule: one reward per account per day based on eligible verified activity. A missed day resets the seven-day cycle. Streak coins are promotional.</p>
        <div className="coin-actions"><CoinLink href="/rewards/ads">Watch &amp; Earn</CoinLink><CoinLink href="/coins">Back to My Coins</CoinLink></div>
      </section>
    </>
  );
}
