"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { streamingServices } from "@/lib/api/client";
import { titleHref } from "@/lib/browse-home";
import { catalogSorts, discoveryHref, readDiscoveryState, type DiscoveryState } from "@/lib/catalog-discovery";
import type { CatalogTitle, Genre } from "@/types/streaming";
import "./collection-handover.css";

export function CatalogSearch({ path, state, genres, loading }: { path: string; state: DiscoveryState; genres: Genre[]; loading: boolean }) {
  const router = useRouter();
  const id = useId();
  const [typed, setTyped] = useState(state.q);
  const [suggestions, setSuggestions] = useState<{ query: string; items: CatalogTitle[] } | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filters, setFilters] = useState(false);
  const query = typed.trim();
  const matches = showSuggestions && suggestions?.query === query ? suggestions.items : [];

  useEffect(() => {
    if (!showSuggestions || query.length < 2) return;
    let active = true;
    const timer = window.setTimeout(() => {
      void streamingServices.catalog.search(query, { pageSize: 5 })
        .then((result) => { if (active) setSuggestions({ query, items: result.items }); })
        .catch(() => { if (active) setSuggestions({ query, items: [] }); });
    }, 300);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, showSuggestions]);

  function navigate(next: DiscoveryState) {
    setFilters(false);
    setShowSuggestions(false);
    router.push(discoveryHref(path, next), { scroll: false });
  }

  return <>
    <form className="catalog-search-bar" aria-label="Search catalog"
      onSubmit={(event) => {
        event.preventDefault();
        navigate({ ...state, q: query, page: 1 });
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setShowSuggestions(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && showSuggestions) {
          event.preventDefault();
          setShowSuggestions(false);
        }
      }}>
      <div className="catalog-search-input">
        <label className="cinema-sr-only" htmlFor={id}>Search movies and series</label>
        <input id={id} name="q" type="search" maxLength={150} value={typed} placeholder="Search movies and series…" autoComplete="off"
          onChange={(event) => { setTyped(event.target.value); setShowSuggestions(true); }}
          onFocus={() => setShowSuggestions(true)} />
        {typed && <button type="button" aria-label="Clear search query" onClick={() => {
          setTyped("");
          if (state.q) navigate({ ...state, q: "", page: 1 });
        }}>×</button>}
        {matches.length > 0 && <ul className="catalog-search-suggestions" aria-label="Suggested titles">
          {matches.map((title) => <li key={title.id}><Link href={titleHref(title)}>{title.title}<span>{title.releaseYear}</span></Link></li>)}
        </ul>}
      </div>
      <button className="cinema-button is-primary" type="submit">Search</button>
      <button className="cinema-button" type="button" aria-haspopup="dialog" onClick={() => {
        setShowSuggestions(false);
        setFilters(true);
      }}>Filters</button>
    </form>
    {filters && <Modal title="Filter results" onClose={() => setFilters(false)}>
      <SearchFilterDrawer state={state} query={query} genres={genres} loading={loading} onApply={navigate} />
    </Modal>}
  </>;
}

function SearchFilterDrawer({ state, query, genres, loading, onApply }: { state: DiscoveryState; query: string; genres: Genre[]; loading: boolean; onApply: (state: DiscoveryState) => void }) {
  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const params = new URLSearchParams({ q: query });
    for (const field of ["genre", "type", "year", "sort"]) {
      const value = form.get(field);
      if (typeof value === "string" && value) params.set(field, value);
    }
    if (loading && state.genre) params.set("genre", state.genre);
    onApply(readDiscoveryState(params));
  }

  return <form className="catalog-filter-drawer" onSubmit={apply}>
    <h2>Filter results</h2>
    <label>Title type
      <select name="type" defaultValue={state.type || ""}>
        <option value="">All titles</option><option value="movie">Films</option><option value="series">Series</option>
      </select>
    </label>
    <label>Genre
      <select name="genre" defaultValue={state.genre} disabled={loading}>
        <option value="">All genres</option>
        {state.genre && !genres.some((genre) => genre.slug === state.genre) && <option value={state.genre}>{state.genre}</option>}
        {genres.map((genre) => <option key={genre.id} value={genre.slug}>{genre.name}</option>)}
      </select>
    </label>
    <label>Release year<input type="number" name="year" min="1888" max="2100" step="1" placeholder="Any year" defaultValue={state.year || ""} /></label>
    <label>Sort by
      <select name="sort" defaultValue={state.sort}>
        {catalogSorts.map((sort) => <option key={sort.value} value={sort.value}>{sort.label}</option>)}
      </select>
    </label>
    <div className="collection-actions">
      <button className="cinema-button" type="button" onClick={() => onApply(readDiscoveryState(new URLSearchParams({ q: query })))}>Clear all</button>
      <button className="cinema-button is-primary" type="submit">Apply filters</button>
    </div>
  </form>;
}
