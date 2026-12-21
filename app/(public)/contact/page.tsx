import Link from "next/link";
import { ContactForm } from "@/components/public/ContactForm";
import "@/components/streaming/care.css";

export const metadata = { title: "Contact support · Flurzi Cinema" };

export default function ContactPage() {
  return (
    <section className="care-help care-contact">
      <header className="care-support-heading">
        <h1>Contact support</h1>
        <p>Tell us how we can help.</p>
      </header>
      <div className="care-panel"><ContactForm/></div>
      <p className="care-help-contact"><Link className="care-text-button" href="/help">Back to the help centre</Link></p>
    </section>
  );
}
