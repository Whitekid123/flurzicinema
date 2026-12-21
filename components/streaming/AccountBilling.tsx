"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useSession } from "@/lib/state/SessionContext";
import { ownedSubscription, membershipStatus, canCancelMembership, accountDate, billingAmount, invoiceHref, deadline } from "@/lib/account-centre";
import { AccountHeading, SettingsSection, AccountDetailRow, Unavailable, ResourceView, useAccountResource, ConfirmationDialog } from "./AccountUI";
import { Feedback } from "./EntryUI";

export function AccountBilling() {
  const { auth, profile, subscriptionService } = useSession();
  const accountId = auth.account!.id;
  const subscription = useAccountResource(
    () => subscriptionService.getSubscription().then(value => ownedSubscription(value, accountId)),
    [subscriptionService, accountId],
  );
  const plans = useAccountResource(() => subscriptionService.listPlans(), [subscriptionService]);
  const cancelling = useRef(false);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  const [message, setMessage] = useState("");

  async function cancel() {
    if (cancelling.current || profile?.isKids || !canCancelMembership(subscription.data ?? null, auth.isMock)) return;
    cancelling.current = true;
    setBusy(true);
    setError(undefined);
    try {
      const result = ownedSubscription(await deadline(subscriptionService.cancelSubscription()), accountId);
      if (!result || !(result.status === "cancelled" || result.cancelAtPeriodEnd)) {
        throw new Error("Cancellation could not be confirmed.");
      }
      subscription.replace(result);
      setConfirm(false);
      const periodEnd = accountDate(result.currentPeriodEnd);
      setMessage(result.cancelAtPeriodEnd && periodEnd !== "Not supplied"
        ? "Cancellation scheduled. Your current paid period ends on " + periodEnd + "."
        : "Your subscription cancellation was confirmed.");
    } catch (reason) {
      setError(reason);
    } finally {
      cancelling.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <AccountHeading eyebrow="MEMBERSHIP & BILLING" title="Manage subscription">Manage your plan, viewing allowance and renewal.</AccountHeading>
      {message && <Feedback>{message}</Feedback>}
      <ResourceView resource={subscription}>{subscription => {
        const status = membershipStatus(subscription, auth.isMock);
        const periodEnd = accountDate(subscription?.currentPeriodEnd);
        const canCancel = !profile?.isKids && canCancelMembership(subscription, auth.isMock);
        const isCurrent = subscription && !auth.isMock && subscription.status !== "none";
        return (
          <>
            <div className="account-billing-grid">
              <SettingsSection title="Your subscription">
                <span className="account-status" data-active={!auth.isMock && subscription?.status === "active" && !subscription.cancelAtPeriodEnd || undefined}>
                  {isCurrent && subscription.cancelAtPeriodEnd
                    ? periodEnd === "Not supplied" ? "Renewal cancelled" : "Cancelled · Access until " + periodEnd
                    : status.label}
                </span>
                {isCurrent ? <ResourceView resource={plans}>{list => {
                  const plan = list.find(item => item.id === subscription.planId);
                  const price = plan?.monthlyPriceMinor !== undefined && plan.currency
                    ? billingAmount(plan.monthlyPriceMinor, plan.currency)
                    : undefined;
                  return plan ? (
                    <>
                      <h3 className="account-plan-name">{plan.name}</h3>
                      {price && price !== "Amount unavailable" && <p className="account-plan-price">{price} / month</p>}
                      {plan.description && <p>{plan.description}</p>}
                      {Object.entries(plan.capabilities).map(([key, value]) => <AccountDetailRow key={key} label={key} value={value} />)}
                      <p className="account-footnote">Your remaining monthly allowance appears when supplied by your account service.</p>
                    </>
                  ) : <p>Plan details are unavailable.</p>;
                }}</ResourceView> : <p>{status.description}</p>}
                {auth.isMock && subscription?.planId && <ResourceView resource={plans}>{list => {
                  const name = list.find(plan => plan.id === subscription.planId)?.name;
                  return name && <AccountDetailRow label="Viewing preference" value={name.replace(/\s*\(mock\)/gi, "")} />;
                }}</ResourceView>}
                {!profile?.isKids && <div className="account-actions">
                  <Link className="account-button account-button-gold" href={isCurrent ? "/account/billing/change" : "/premium"}>{isCurrent ? "Change plan" : "Compare Premium plans"}</Link>
                  {auth.isMock && <Link className="account-button" href="/subscribe">Change viewing preference</Link>}
                </div>}
              </SettingsSection>
              <SettingsSection title="Billing details">
                {isCurrent && periodEnd !== "Not supplied" && <AccountDetailRow label="Current period ends" value={periodEnd} />}
                {isCurrent && subscription.cancelAtPeriodEnd && <p>Renewal is cancelled. Your membership ends at the close of the paid period.</p>}
                {!auth.isMock && subscription?.status === "past-due" && <p>Check with support for payment and renewal assistance.</p>}
                <AccountDetailRow label="Payment method" value="Unavailable" />
                {canCancel && <button type="button" className="account-button" disabled={busy} onClick={() => { setError(undefined); setConfirm(true); }}>Cancel subscription</button>}
                {auth.isMock && <p>Preview billing has no payment or renewal activity.</p>}
              </SettingsSection>
            </div>
            <SettingsSection title="Monthly Viewing Coins">
              <p>Your viewing coins refresh every billing cycle. Unused subscription coins expire at the end of the current period.</p>
            </SettingsSection>
            {confirm && canCancel && (
              <ConfirmationDialog
                title="Cancel your subscription?"
                description={periodEnd === "Not supplied"
                  ? "Your plan will stop renewing. Your billing provider will confirm when access and unused monthly coins expire."
                  : "Your plan will stop renewing. Access and unused monthly coins expire when your paid period ends on " + periodEnd + "."}
                confirm="Confirm cancellation"
                dismiss="Keep subscription"
                onClose={() => setConfirm(false)}
                onConfirm={() => void cancel()}
                busy={busy}
                error={error}
              />
            )}
          </>
        );
      }}</ResourceView>
      <BillingHistory />
    </>
  );
}

function BillingHistory() {
  const { auth, subscriptionService } = useSession();
  const [page, setPage] = useState(1);
  const history = useAccountResource(
    () => subscriptionService.getBillingHistory({ page, pageSize: 10 }),
    [subscriptionService, auth.account?.id, page],
  );
  return (
    <SettingsSection title="Payment history">
      {auth.isMock ? <Unavailable title="No billing activity">Preview accounts do not generate receipts.</Unavailable> : (
        <ResourceView resource={history}>{data => (
          <>
            {data.items.length ? <div className="account-billing-list">{data.items.map(item => {
              const invoice = invoiceHref(item.invoiceUrl);
              return (
                <article key={item.id}>
                  <div><strong>{accountDate(item.date)}</strong><span>{item.status}</span></div>
                  <div>
                    <strong>{billingAmount(item.amountMinor, item.currency)}</strong>
                    {invoice ? <a href={invoice} target="_blank" rel="noopener noreferrer">View invoice ↗</a> : <span>Invoice unavailable</span>}
                  </div>
                </article>
              );
            })}</div> : <Unavailable title="No billing records">There are no payment records to display on this page.</Unavailable>}
            {(page > 1 || page * data.pageSize < data.total) && <div className="account-actions">
              <button type="button" className="account-button" disabled={page === 1} onClick={() => setPage(value => value - 1)}>Previous records</button>
              <span>Page {page}</span>
              <button type="button" className="account-button" disabled={page * data.pageSize >= data.total} onClick={() => setPage(value => value + 1)}>Next records</button>
            </div>}
          </>
        )}</ResourceView>
      )}
    </SettingsSection>
  );
}
