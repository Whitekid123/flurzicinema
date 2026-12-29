"use client";

import Link from "next/link";
import { useState } from "react";
import { helpArticles, helpTopics } from "@/data/help";
import "@/components/streaming/care.css";

export function HelpCenter() {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const search = query.trim().toLowerCase();
  const results = helpArticles.filter(article =>
    (!topic || topic === article.category) &&
    `${article.title} ${article.body} ${article.category}`.toLowerCase().includes(search),
  );

  return (
    <section className="care-help">
      <header className="care-support-heading">
        <h1>Help centre</h1>
        <p>Find a title, manage your watchlist or troubleshoot a missing poster.</p>
      </header>
      <label className="care-field care-search">
        <span className="care-visually-hidden">Search help articles</span>
        <input type="search" placeholder="Search help articles" value={query} onChange={event => {
          setQuery(event.target.value);
          setTopic("");
        }} />
      </label>
      {!search && (
        <nav className="care-topic-list" aria-label="Help topics">
          {helpTopics.map(item => (
            <button
              className="care-panel care-topic" type="button" key={item.name} aria-label={item.name}
              aria-pressed={topic === item.name}
              onClick={() => setTopic(topic === item.name ? "" : item.name)}
            >
              <span><strong>{item.name}</strong><small>{item.description}</small></span>
              <span aria-hidden="true">{topic === item.name ? "Hide articles" : "View articles"}</span>
            </button>
          ))}
        </nav>
      )}
      {(topic || search) && (
        <section className="care-help-results" aria-label="Help article results">
          <p role="status">{results.length} {results.length === 1 ? "article" : "articles"} found</p>
          {results.map(article => (
            <details className="care-panel" key={article.id} id={article.id}>
              <summary>{article.title}</summary>
              <p>{article.body}</p>
              <p><Link className="care-text-button" href={article.href}>{article.link}</Link></p>
            </details>
          ))}
          {!results.length && (
            <div className="care-panel">
              <h2>No articles match your search.</h2>
              <button type="button" className="care-text-button" onClick={() => setQuery("")}>Reset help search</button>
            </div>
          )}
        </section>
      )}
      <div className="care-help-contact">
        <Link className="care-button" href="/contact">Contact options</Link>
      </div>
    </section>
  );
}
