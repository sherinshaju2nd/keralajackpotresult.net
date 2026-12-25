"use client";

import NextLink from "next/link";
import { useId, useState } from "react";
import Icon from "@/components/Icon";
import GuideCard, { type GuideCardData } from "./GuideCard";

export interface IndexStage {
  id: string;
  title: string;
  note: string;
  /** Step number, for the groups that are steps in order. */
  step?: number;
  guides: GuideCardData[];
}

export interface IndexQuestion {
  question: string;
  href: string;
  title: string;
}

const matches = ({ title, description }: GuideCardData, words: string[]): boolean => {
  const text = `${title} ${description}`.toLowerCase();
  return words.every((word) => text.includes(word));
};

/**
 * The guides list: a coloured heading, topic buttons with a search box, the featured guide, then
 * every guide as a picture card in its group. Filtering happens on the page, without a request.
 */
const GuideIndex = ({
  heading,
  lead,
  stages,
  questions,
  featured,
}: {
  heading: string;
  lead: string;
  stages: IndexStage[];
  questions: IndexQuestion[];
  featured?: GuideCardData;
}) => {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState("");
  const searchId = useId();
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtering = words.length > 0 || topic !== "";
  const shown = stages
    .filter(({ id }) => topic === "" || id === topic)
    .map((stage) => ({ ...stage, guides: stage.guides.filter((guide) => matches(guide, words)) }))
    .filter(({ guides }) => guides.length > 0);
  const found = shown.reduce((sum, { guides }) => sum + guides.length, 0);
  const reset = () => {
    setQuery("");
    setTopic("");
  };

  return (
    <>
      <section className="gx-hero">
        <div className="wrap">
          <p className="gx-tag">
            <Icon name="book" /> Guides &amp; safety
          </p>
          <h1>{heading}</h1>
          <p>{lead}</p>
        </div>
      </section>

      <div className="wrap gx-body">
        <div className="gx-filter">
          <div className="gx-topics" role="group" aria-label="Topics">
            {[{ id: "", title: "All" }, ...stages].map(({ id, title }) => (
              <button key={id} type="button" aria-pressed={topic === id} onClick={() => setTopic(id)}>
                {title}
              </button>
            ))}
          </div>
          <div className="gx-search" role="search">
            <label className="visually-hidden" htmlFor={searchId}>
              Search the guides
            </label>
            <Icon name="search" />
            <input
              id={searchId}
              type="search"
              placeholder="Search claim, tax, Karunya…"
              value={query}
              onChange={({ target }) => setQuery(target.value)}
            />
          </div>
        </div>

        {filtering ? (
          <p className="gx-found" aria-live="polite">
            {found === 0 ? "No guide matches. Try a shorter word or another topic." : `${found} ${found === 1 ? "guide" : "guides"}`}{" "}
            <button type="button" onClick={reset}>
              Show all guides
            </button>
          </p>
        ) : (
          <>
            {featured ? <GuideCard guide={featured} featured headingLevel={2} /> : null}
            <nav className="gx-questions" aria-label="Common questions">
              {questions.map(({ question, href, title }) => (
                <NextLink key={href} href={href}>
                  <span>
                    <strong>{question}</strong>
                    <span>{title}</span>
                  </span>
                  <Icon name="chevron" />
                </NextLink>
              ))}
            </nav>
          </>
        )}

        {shown.map(({ id, title, note, step, guides }) => (
          <section key={id} id={id} className="gx-stage" aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`}>
              {step ? <span className="gx-step">{step}</span> : null}
              {title}
            </h2>
            <p>{note}</p>
            <div className="guide-grid">
              {guides.map((guide) => (
                <GuideCard key={guide.slug} guide={guide} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
};

export default GuideIndex;
