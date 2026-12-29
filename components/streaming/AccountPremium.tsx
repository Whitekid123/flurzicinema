"use client";

import Link from "next/link";
import { testLoginEnabled } from "@/lib/api/environment";
import { useState } from "react";
import { hasExistingMembership, ownedSubscription } from "@/lib/account-centre";
import { premiumPlans, type PremiumPlan } from "@/lib/premium-plans";
import { useSession } from "@/lib/state/SessionContext";
import { AccountHeading, ResourceView, SettingsSection, useAccountResource } from "./AccountUI";

function useMembership() {
  const { auth, subscriptionService } = useSession();
  const accountId = auth.account!.id;
  return useAccountResource(
    () => subscriptionService.getSubscription().then(subscription => ownedSubscription(subscription, accountId)),
    [subscriptionService, accountId],
  );
}

function MonthlyCoins() {
  return (
    <SettingsSection title="Monthly Viewing Coins">
      <p>Your viewing coins refresh every billing cycle. Unused subscription coins expire at the end of that cycle. Premium credits have no additional 30 coins per minute surcharge.</p>
    </SettingsSection>
  );
}

function PlanCards({ renderAction }: { renderAction: (plan: PremiumPlan) => React.ReactNode }) {
  return (
    <div className="premium-grid">
      {premiumPlans.map(plan => (
        <article className="premium-card" data-featured={plan.id === "premium-plus" || undefined} key={plan.id}>
          <h2>{plan.name}</h2>
          <p className="premium-price"><strong>{plan.price}</strong><span>per month</span></p>
          <ul>
            <li>Ad-free entertainment</li>
            <li>{plan.coins} monthly viewing coins</li>
            <li>{plan.hours} hours of monthly viewing</li>
            <li>{plan.quality} streaming</li>
            <li>{plan.streams} simultaneous {plan.streams === 1 ? "stream" : "streams"}</li>
            <li>Cancel anytime</li>
          </ul>
          {renderAction(plan)}
        </article>
      ))}
    </div>
  );
}

function KidsPremiumNotice() {
  return (
    <div className="account-centre premium-centre">
      <AccountHeading eyebrow="GO PREMIUM" title="Go Premium">Switch to an adult profile to view subscriptions.</AccountHeading>
      <Link className="account-button" href="/profiles">Switch profile</Link>
    </div>
  );
}

export function AccountPremiumPlans() {
  const { profile } = useSession();
  return profile?.isKids ? <KidsPremiumNotice /> : <PremiumPlans />;
}

function PremiumPlans() {
  const subscription = useMembership();
  const { auth } = useSession();
  const subscriber = !auth.isMock && hasExistingMembership(subscription.data ?? null);
  return (
    <div className="account-centre premium-centre">
      <AccountHeading eyebrow="GO PREMIUM" title="Go Premium">More entertainment. Fewer interruptions.</AccountHeading>
      <p className="premium-availability">{auth.isMock ? "Preview of UK pricing. Subscriptions and payments are disabled." : "UK plan pricing. New subscriptions are currently unavailable."}</p>
      {subscriber && <Link className="account-button premium-manage" href="/account/billing">Manage subscription</Link>}
      <PlanCards renderAction={plan => subscriber
        ? <span className="premium-card-note">Plan changes in Manage subscription</span>
        : <Link className="account-button" href={"/checkout/premium/" + plan.id}>Choose {plan.shortName}</Link>}
      />
      <MonthlyCoins />
    </div>
  );
}

export function AccountPremiumCheckout({ plan }: { plan: PremiumPlan }) {
  const { profile } = useSession();
  return profile?.isKids ? <KidsPremiumNotice /> : <PremiumCheckout plan={plan} />;
}

function PremiumCheckout({ plan }: { plan: PremiumPlan }) {
  const { auth } = useSession();
  const subscription = useMembership();
  const subscriber = !auth.isMock && hasExistingMembership(subscription.data ?? null);
  return (
    <div className="account-centre premium-centre">
      <Link className="account-back" href="/premium">← Compare plans</Link>
      <AccountHeading eyebrow="PREMIUM CHECKOUT" title="Checkout">Review your plan and renewal terms.</AccountHeading>
      {subscriber ? (
        <SettingsSection title="Manage your subscription">
          <p>You can review plan changes from your existing subscription.</p>
          <Link className="account-button" href="/account/billing">Manage subscription</Link>
        </SettingsSection>
      ) : (
        <div className="premium-checkout">
          <SettingsSection title="Payment details" description="Checkout for a UK monthly subscription.">
            <dl className="premium-payment-details">
              {!testLoginEnabled && <div><dt>Email address</dt><dd>{auth.account?.email || "Unavailable"}</dd></div>}
              <div><dt>Payment method</dt><dd>{testLoginEnabled ? "Unavailable" : "Card payment via secure checkout"}</dd></div>
              <div><dt>Supported billing country</dt><dd>United Kingdom</dd></div>
            </dl>
            <label className="premium-checkbox">
              <input type="checkbox" disabled /> I authorise the monthly renewal and accept the subscription terms.
            </label>
            <p id="premium-checkout-unavailable">{auth.isMock ? "Payment is disabled in this preview." : "Secure checkout is currently unavailable."}</p>
            <button type="button" className="account-button account-button-gold" aria-describedby="premium-checkout-unavailable" disabled>Subscribe securely</button>
          </SettingsSection>
          <SettingsSection title="Order summary">
            <h3 className="premium-name">{plan.name}</h3>
            <dl className="premium-summary">
              <div><dt>Monthly coins</dt><dd>{plan.coins}</dd></div>
              <div><dt>Ad-free viewing</dt><dd>{plan.hours} hours</dd></div>
              <div><dt>Quality</dt><dd>{plan.quality}</dd></div>
              <div><dt>Simultaneous streams</dt><dd>{plan.streams}</dd></div>
              <div><dt>Renewal</dt><dd>Every month</dd></div>
            </dl>
            <p>Unused monthly viewing coins expire at the end of each billing cycle. Cancel anytime.</p>
            <div className="premium-total"><span>Monthly price</span><strong>{plan.price}</strong></div>
            <p>Any applicable taxes and final total are confirmed by the payment provider before purchase.</p>
          </SettingsSection>
        </div>
      )}
    </div>
  );
}

export function AccountPremiumChange() {
  const { profile } = useSession();
  if (profile?.isKids) return (
    <>
      <AccountHeading eyebrow="CHANGE PLAN" title="Change plan">Switch to an adult profile to review plan changes.</AccountHeading>
      <Link className="account-button" href="/profiles">Switch profile</Link>
    </>
  );
  return <PremiumChange />;
}

function PremiumChange() {
  const { auth, subscriptionService } = useSession();
  const subscription = useMembership();
  return (
    <>
      <AccountHeading eyebrow="CHANGE PLAN" title="Change your plan">Review options for your current subscription.</AccountHeading>
      <ResourceView resource={subscription}>{current => !auth.isMock && current && hasExistingMembership(current)
        ? <ActivePlanChange key={current.planId} currentPlanId={current.planId} subscriptionService={subscriptionService} />
        : <SettingsSection title="Choose a Premium plan">
            <p>Your account has no current subscription to change.</p>
            <Link className="account-button account-button-gold" href="/premium">Compare Premium plans</Link>
          </SettingsSection>}</ResourceView>
      <MonthlyCoins />
    </>
  );
}

function ActivePlanChange({ currentPlanId, subscriptionService }: {
  currentPlanId: string;
  subscriptionService: ReturnType<typeof useSession>["subscriptionService"];
}) {
  const plans = useAccountResource(() => subscriptionService.listPlans(), [subscriptionService]);
  const [selected, setSelected] = useState<string>();
  const currentPlan = plans.data?.find(plan => plan.id === currentPlanId)?.name;
  return (
    <SettingsSection title="Monthly plans">
      <fieldset className="premium-change-tiers">
        <legend>Plans and allowances</legend>
        {premiumPlans.map(plan => {
          const isCurrent = currentPlan === plan.name;
          return (
            <label key={plan.id} className="premium-change-option" data-selected={!isCurrent && selected === plan.id || undefined}>
              <span><strong>{plan.name}</strong><small>{plan.price} per month · {plan.coins} coins · {plan.hours} hours</small></span>
              {isCurrent
                ? <span>Current plan</span>
                : <><span className="sr-only">Select {plan.name}</span><input type="radio" name="premium-plan" value={plan.id} checked={selected === plan.id} onChange={() => setSelected(plan.id)} /></>}
            </label>
          );
        })}
      </fieldset>
      <p id="plan-change-unavailable">Plan changes are unavailable. Before confirmation, the billing provider must quote the effective date, any prorated charge or credit, the next renewal total and the new coin allowance.</p>
      <button className="account-button account-button-gold" type="button" aria-describedby="plan-change-unavailable" disabled>Review plan change</button>
    </SettingsSection>
  );
}
