import Link from "next/link";
import "@/components/streaming/care.css";

export const metadata = { title: "Contact · Flurzi Cinema" };

export default function ContactPage() {
  return (
    <section className="care-help care-contact">
      <header className="care-support-heading">
        <h1>Contact</h1>
        <p>Direct messages to Flurzi Cinema are currently unavailable.</p>
      </header>
      <div className="care-panel">
        <h2>Using Flurzi Cinema</h2>
        <p>Find answers about searches, saved titles and missing artwork.</p>
        <Link className="care-button" href="/help">Visit the help centre</Link>
      </div>
      <div className="care-panel care-help-contact">
        <h2>Incorrect title information</h2>
        <p>Open a poster on Movies or Series and select View on TMDB to check the original listing. The Movie Database maintains the title information and artwork shown here.</p>
        <a className="care-text-button" href="https://www.themoviedb.org/faq" target="_blank" rel="noopener noreferrer">Read the TMDB FAQ ↗</a>
      </div>
    </section>
  );
}
