"use client";

import NextLink from "next/link";
import { useId, useState } from "react";

export interface IndexGuide {
  slug: string;
  href: string;
  title: string;
  description: string;
  /** YYYY-MM-DD */
  date: string;
  /** "8 Sep 2026" */
  dateLabel: string;
  minutes: number;
}

export interface IndexStage {
  id: string;
  title: string;
  note: string;
  step?: number;
  guides: IndexGuide[];
}

export interface IndexQuestion {
  question: string;
  href: string;
  title: string;
}

/** "KJ 000020": the guide count printed like a ticket serial. */
const serial = (count: number): string => `KJ ${String(count).padStart(6, "0")}`;

const matches = (guide: IndexGuide, words: string[]): boolean =>
  words.every((word) => `${guide.title} ${guide.description}`.toLowerCase().includes(word));

/**
 * The Guides list: a ticket-shaped heading with the search box, three questions most readers
 * arrive with, and the guides grouped by where the reader is with their ticket. Everything is
 * rendered on the server; the search only hides rows.
 */
const GuideIndex = ({
  heading,
  lead,
  stages,
  questions,
}: {
  heading: string;
  lead: string;
  stages: IndexStage[];
  questions: IndexQuestion[];
}) => {
  const [query, setQuery] = useState("");
  const searchId = useId();
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const searching = words.length > 0;
  const total = stages.reduce((sum, { guides }) => sum + guides.length, 0);
  const filtered = stages.map((stage) => ({ ...stage, guides: stage.guides.filter((guide) => matches(guide, words)) }));
  const found = filtered.reduce((sum, { guides }) => sum + guides.length, 0);

  return (
    <>
      <section className="gi-band">
        <div className="wrap">
          <div className="gi-ticket">
            <div className="gi-ticket-body">
              <p className="gi-issuer">Kerala lottery guides</p>
              <h1>{heading}</h1>
              <p className="gi-lead">{lead}</p>
              <div className="gi-search" role="search">
                <label htmlFor={searchId}>Search the guides</label>
                <div className="gi-search-field">
                  <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
                    <path
                      fill="currentColor"
                      d="M10.5 3a7.5 7.5 0 0 1 5.9 12.1l4.3 4.3-1.4 1.4-4.3-4.3A7.5 7.5 0 1 1 10.5 3Zm0 2a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z"
                    />
                  </svg>
                  <input
                    id={searchId}
                    type="search"
                    placeholder="Claim, tax, Karunya…"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </div>
              </div>
            </div>
            <div className="gi-stub">
              <span className="gi-stub-count">{total}</span>
              <span className="gi-stub-label">plain-language guides</span>
              <span className="gi-stub-serial" aria-hidden="true">
                {serial(total)}
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap gi-body">
        {searching ? (
          <p className="gi-found" aria-live="polite">
            {found === 0 ? (
              <>
                No guide matches “{query.trim()}”. Try a shorter word, or{" "}
                <button type="button" className="gi-clear" onClick={() => setQuery("")}>
                  show all guides
                </button>
                .
              </>
            ) : (
              <>
                {found} of {total} guides match “{query.trim()}”.{" "}
                <button type="button" className="gi-clear" onClick={() => setQuery("")}>
                  Clear search
                </button>
              </>
            )}
          </p>
        ) : (
          <nav className="gi-questions" aria-label="Common questions">
            {questions.map(({ question, href, title }) => (
              <NextLink key={href} href={href} className="gi-question">
                <span className="gi-question-q">{question}</span>
                <span className="gi-question-a">{title}</span>
              </NextLink>
            ))}
          </nav>
        )}

        {!searching ? (
          <nav className="gi-jump" aria-label="Guide groups">
            {stages.map(({ id, title, step }) => (
              <a key={id} href={`#${id}`}>
                {step ? <span className="gi-jump-step">{step}</span> : null}
                {title}
              </a>
            ))}
          </nav>
        ) : null}

        {filtered
          .filter(({ guides }) => guides.length > 0)
          .map(({ id, title, note, step, guides }) => (
            <section key={id} id={id} className="gi-stage" aria-labelledby={`${id}-title`}>
              <header className="gi-stage-head">
                {step ? (
                  <span className="gi-step" aria-hidden="true">
                    {step}
                  </span>
                ) : null}
                <h2 id={`${id}-title`}>
                  {step ? <span className="visually-hidden">Step {step}: </span> : null}
                  {title}
                </h2>
                <p>{note}</p>
              </header>
              <ul className="gi-rows">
                {guides.map((guide) => (
                  <li key={guide.slug}>
                    <NextLink href={guide.href} className="gi-row">
                      <span className="gi-row-title">{guide.title}</span>
                      <span className="gi-row-desc">{guide.description}</span>
                      <span className="gi-row-meta">
                        <time dateTime={guide.date}>{guide.dateLabel}</time>
                        <span>{guide.minutes} min read</span>
                      </span>
                    </NextLink>
                  </li>
                ))}
              </ul>
            </section>
          ))}
      </div>
    </>
  );
};

export default GuideIndex;
