"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { helpArticles } from "@/data/help";
import { Modal } from "@/components/ui/Modal";
import { ContactForm } from "./ContactForm";
import "@/components/streaming/care.css";

const topics = [
  { name: "Coins & refunds", description: "Balance, expiry and unused credit refunds.", categories: ["Coins & refunds"] },
  { name: "Watch & Earn", description: "Rewarded ads, daily limits and streak rewards.", categories: ["Watch & Earn"] },
  { name: "Premium plans", description: "Memberships, renewals and cancellation.", categories: ["Memberships"] },
  { name: "Playback & devices", description: "Streaming, audio, subtitles and devices.", categories: ["Devices & playback", "Watching content", "Troubleshooting"] },
  { name: "Account & safety", description: "Passwords, profiles and parental controls.", categories: ["Accounts & profiles"] },
  { name: "Cinema Rooms", description: "Private rooms and viewing together.", categories: ["Cinema Rooms"] },
];

export function HelpCenter({ contact = false }: { contact?: boolean }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const topic = topics.find((item) => item.name === selectedTopic);
  const search = query.trim().toLowerCase();
  const results = helpArticles.filter((article) =>
    (!topic || topic.categories.includes(article.category)) &&
    `${article.title} ${article.body} ${article.category}`.toLowerCase().includes(search),
  );
  const showResults = Boolean(topic || search);

  function reset() {
    setQuery("");
    setSelectedTopic("");
  }

  return (
    <section className="care-help">
      <header className="care-support-heading">
        <h1>Help centre</h1>
        <p>Find answers or contact the Flurzi Cinema team.</p>
      </header>
      <label className="care-field care-search">
        <span className="care-visually-hidden">Search help articles</span>
        <input type="search" placeholder="Search help articles" value={query} onChange={(event) => setQuery(event.target.value)}/>
      </label>
      {!search && (
        <nav className="care-topic-list" aria-label="Help topics">
          {topics.map((item) => (
            <button
              className="care-panel care-topic" type="button" key={item.name} aria-label={item.name}
              aria-pressed={selectedTopic === item.name}
              onClick={() => setSelectedTopic(selectedTopic === item.name ? "" : item.name)}
            >
              <span><strong>{item.name}</strong><small>{item.description}</small></span>
              <span aria-hidden="true">{selectedTopic === item.name ? "Hide articles" : "View articles"}</span>
            </button>
          ))}
        </nav>
      )}
      {showResults && (
        <section className="care-help-results" aria-label="Help article results">
          <p role="status">{results.length} demo articles found</p>
          {results.map((article) => (
            <details className="care-panel" key={article.id} id={article.id}>
              <summary>{article.title}</summary>
              <p>{article.body}</p>
            </details>
          ))}
          {!results.length && (
            <div className="care-panel">
              <h2>No articles match your search.</h2>
              <button type="button" className="care-text-button" onClick={reset}>Reset help search</button>
            </div>
          )}
        </section>
      )}
      <div className="care-help-contact">
        <Link className="care-button" href="/help/contact">Contact support</Link>
        <p>Reporting a title or payment issue? Include the relevant reference. Keep passwords and payment details private.</p>
      </div>
      {contact && (
        <Modal title="Contact support" onClose={() => router.replace("/help")}>
          <div className="care-dialog">
            <h2>Contact support</h2>
            <p>Tell us how we can help.</p>
            <ContactForm/>
          </div>
        </Modal>
      )}
    </section>
  );
}
