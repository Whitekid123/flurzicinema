import Link from "next/link";

export function CoinHeading({ title, description }: { title: string; description: string }) {
  return <header className="coin-heading"><h1>{title}</h1><p>{description}</p></header>;
}

export function CoinMark() {
  return <span className="coin-mark" aria-hidden="true">C</span>;
}

export function CoinLink({ href, children, primary = false }: { href: string; children: React.ReactNode; primary?: boolean }) {
  return <Link href={href} className={"cinema-button" + (primary ? " is-primary" : "")}>{children}</Link>;
}

export function ServiceNotice({ children }: { children: React.ReactNode }) {
  return <p className="coin-notice" role="status">{children}</p>;
}

export function StatusPanel({ title, icon, accent, children, actions }: {
  title: string;
  icon: string;
  accent: "pending" | "success" | "error";
  children: React.ReactNode;
  actions: React.ReactNode;
}) {
  return (
    <section className="coin-box coin-status" aria-labelledby="coin-status-heading" data-accent={accent}>
      <h2 id="coin-status-heading">{title}</h2>
      <span className="coin-status-icon" aria-hidden="true">{icon}</span>
      {children}
      <div className="coin-actions">{actions}</div>
    </section>
  );
}
