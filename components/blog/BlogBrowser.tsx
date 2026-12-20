"use client";

import { useId, useMemo, useState } from "react";
import GuideCard, { type GuideCardData } from "./GuideCard";
import type { BlogAuthor, BlogCategory } from "@/lib/blog/types";

type Filter = BlogCategory | "All";

/**
 * The guide list with a topic filter and a search box. Every card is rendered on the server, so
 * search engines and visitors without JavaScript see all guides; filtering only hides cards.
 */
const BlogBrowser = ({
  guides,
  categories,
  author,
}: {
  guides: GuideCardData[];
  categories: readonly BlogCategory[];
  author: Pick<BlogAuthor, "name" | "photo">;
}) => {
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const searchId = useId();

  const counts = useMemo(
    () =>
      guides.reduce<Record<string, number>>(
        (acc, { category }) => ({ ...acc, [category]: (acc[category] ?? 0) + 1 }),
        { All: guides.length },
      ),
    [guides],
  );

  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visible = guides.filter(
    ({ category, title, description }) =>
      (filter === "All" || category === filter) &&
      words.every((word) => `${title} ${description}`.toLowerCase().includes(word)),
  );
  const showFeatured = filter === "All" && words.length === 0;
  const [featured, ...rest] = visible;

  return (
    <section className="blog-browser" aria-label="All guides">
      <div className="blog-tools">
        <div className="blog-tabs" role="toolbar" aria-label="Filter guides by topic">
          {(["All", ...categories] as Filter[]).map((option) => (
            <button
              key={option}
              type="button"
              className="blog-tab"
              data-cat={option.toLowerCase()}
              aria-pressed={filter === option}
              onClick={() => setFilter(option)}
            >
              {option}
              <span className="blog-tab-count">{counts[option] ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="blog-search">
          <label htmlFor={searchId} className="visually-hidden">
            Search guides
          </label>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18">
            <path
              fill="currentColor"
              d="M10.5 3a7.5 7.5 0 0 1 5.9 12.1l4.3 4.3-1.4 1.4-4.3-4.3A7.5 7.5 0 1 1 10.5 3Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z"
            />
          </svg>
          <input
            id={searchId}
            type="search"
            placeholder="Search guides, e.g. claim, tax, Karunya"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </div>

      <p className="blog-count" aria-live="polite">
        {visible.length === guides.length
          ? `${guides.length} guides`
          : `${visible.length} of ${guides.length} guides`}
      </p>

      {visible.length === 0 ? (
        <p className="blog-empty">
          No guide matches “{query}”.{" "}
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setQuery("");
              setFilter("All");
            }}
          >
            Show all guides
          </button>
        </p>
      ) : (
        <div className="guide-grid">
          {showFeatured && featured ? <GuideCard guide={featured} author={author} featured headingLevel={2} /> : null}
          {(showFeatured ? rest : visible).map((guide) => (
            <GuideCard key={guide.slug} guide={guide} author={author} headingLevel={2} />
          ))}
        </div>
      )}
    </section>
  );
};

export default BlogBrowser;
