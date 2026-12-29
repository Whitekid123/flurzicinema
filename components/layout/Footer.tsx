import Link from "next/link";
import { BrandWordmark } from "@/components/ui/BrandWordmark";
import { Brand } from "./Header";

export function Footer() {
  return (
    <footer className="footer wrap">
      <div className="footer-top">
        <Link href="/" aria-label="Flurzi Cinema home"><Brand /></Link>
        <p>Movies. TV series. Flurzi Cinema.</p>
        <Link className="text-link" href="#main">Back to top</Link>
      </div>
      <div className="footer-columns">
        <div className="footer-description"><p>Discover your next movie night.</p></div>
        <div>
          <h3>Discover</h3>
          <Link href="/movies">Movies</Link>
          <Link href="/series">Series</Link>
          <Link href="/premieres">Coming soon</Link>
          <Link href="/catalogue">Movie guide</Link>
        </div>
        <div>
          <h3>Your cinema</h3>
          <Link href="/explore">Explore</Link>
          <Link href="/explore?saved=1#catalog">My watchlist</Link>
          <Link href="/cinema-reel">Cinema Reel</Link>
        </div>
        <div>
          <h3>Flurzi Cinema</h3>
          <Link href="/about">About Flurzi Cinema</Link>
          <Link href="/help">Help center</Link>
          <Link href="/legal/privacy">Privacy</Link>
          <Link href="/legal/copyright">Copyright &amp; content</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Flurzi Cinema.</span>
        <span>For the love of a good story.</span>
      </div>
      <div className="footer-wordmark" aria-hidden="true"><BrandWordmark /></div>
    </footer>
  );
}
