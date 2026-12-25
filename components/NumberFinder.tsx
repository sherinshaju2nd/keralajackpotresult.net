"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import Icon from "./Icon";
import { compactTicket, matchTicketEntry, parseTicketInput } from "@/lib/ticketMatch";

export interface FinderLabels {
  title: string;
  hint: string;
  search: string;
  /** Shown after pressing Search with too few digits. */
  short: string;
  /** "{number}" is what the visitor typed. */
  none: string;
  noneNote: string;
  found: string;
  foundNote: string;
  show: string;
  clear: string;
}

interface FoundPrize {
  prize: string;
  amount: string;
  ticket: string;
}

/** The numbers of the result this finder sits in, plus the first prize number shown beside it. */
const collectNumbers = (scope: HTMLElement, firstTicket: string): HTMLElement[] => [
  ...Array.from(document.querySelectorAll<HTMLElement>(".first-number")).filter(
    (element) => firstTicket !== "" && compactTicket(element.textContent ?? "") === firstTicket,
  ),
  ...Array.from(scope.querySelectorAll<HTMLElement>(".nums li")),
];

const textOf = (root: Element | null | undefined, selector: string): string => root?.querySelector(selector)?.textContent?.trim() ?? "";

/** Which prize a number on the page belongs to, read from the block or table row around it. */
const describePrize = (element: HTMLElement): FoundPrize => {
  const ticket = element.textContent?.trim() ?? "";
  if (element.matches(".first-number")) {
    const card = element.closest(".first");
    const amount = textOf(card, ".first-amount");
    return { prize: textOf(card, ".first-label").replace(amount, "").trim(), amount, ticket };
  }
  const row = element.closest("tr");
  return row
    ? { prize: textOf(row, "th"), amount: textOf(row, ".sheet-amount"), ticket }
    : { prize: textOf(element.closest(".tier"), "h3"), amount: textOf(element.closest(".tier"), ".tier-amount"), ticket };
};

const isSame = (a: FoundPrize[] | null, b: FoundPrize[] | null): boolean => JSON.stringify(a) === JSON.stringify(b);

/**
 * Ticket search inside one result: finds the visitor's number as they type, by the same rules as
 * the ticket checker, names the prize and marks the number in the list. Works on the numbers
 * already on the page, so it needs no request, and it keeps up when a live draw adds new ones.
 */
const NumberFinder = ({ labels, firstTicket = "" }: { labels: FinderLabels; firstTicket?: string }) => {
  const id = useId();
  const root = useRef<HTMLFormElement>(null);
  const [query, setQuery] = useState("");
  /** Prizes found for a usable query; null while the query is empty or too short. */
  const [found, setFound] = useState<FoundPrize[] | null>(null);
  const [isTooShort, setTooShort] = useState(false);

  useEffect(() => {
    const scope = root.current?.closest<HTMLElement>(".result-scope");
    if (!scope) return;
    const input = parseTicketInput(query);
    const first = compactTicket(firstTicket);

    const apply = () => {
      const hits = collectNumbers(scope, first).filter((element) => {
        const hit = matchTicketEntry(input, element.textContent ?? "") !== null;
        element.classList.toggle("is-match", hit);
        return hit;
      });
      scope.classList.toggle("is-finding", input.valid && hits.length > 0);
      const next = input.valid ? hits.map(describePrize) : null;
      // This runs again when the answer itself is drawn, so an unchanged answer must not set state.
      setFound((previous) => (isSame(previous, next) ? previous : next));
    };
    apply();

    // A live draw adds numbers while the page is open: check the new ones too.
    const observer = new MutationObserver(apply);
    observer.observe(scope, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      scope.classList.remove("is-finding");
      collectNumbers(scope, first).forEach((element) => element.classList.remove("is-match"));
    };
  }, [query, firstTicket]);

  const showFirstMatch = () => {
    document.querySelector(".is-match")?.scrollIntoView({ block: "center" });
  };

  const change = (value: string) => {
    setQuery(value);
    setTooShort(false);
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTooShort(found === null);
  };

  return (
    <form className="finder" ref={root} onSubmit={onSubmit} role="search">
      <div className="finder-head">
        <span className="finder-icon">
          <Icon name="search" />
        </span>
        <div>
          <label htmlFor={id}>{labels.title}</label>
          <p id={`${id}-hint`}>{labels.hint}</p>
        </div>
      </div>
      <div className="finder-row">
        <div className="finder-field">
          <Icon name="ticket" />
          <input
            id={id}
            type="text"
            enterKeyHint="search"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={12}
            placeholder="DN 814011 or 4011"
            value={query}
            onChange={({ target }) => change(target.value)}
            aria-describedby={`${id}-hint`}
            aria-invalid={isTooShort}
          />
          {query ? (
            <button type="button" className="finder-clear" aria-label={labels.clear} onClick={() => change("")}>
              <Icon name="close" />
            </button>
          ) : null}
        </div>
        <button type="submit" className="finder-go">
          <Icon name="search" /> {labels.search}
        </button>
      </div>
      <div role="status">
        {isTooShort ? (
          <p className="finder-short">{labels.short}</p>
        ) : found === null ? null : found.length === 0 ? (
          <div className="finder-answer is-none">
            <Icon name="close" />
            <div>
              <p>{labels.none.replace("{number}", query.trim().toUpperCase())}</p>
              <p>{labels.noneNote}</p>
            </div>
          </div>
        ) : (
          <div className="finder-answer is-found">
            <Icon name="trophy" />
            <div>
              <p>{labels.found.replace("{number}", query.trim().toUpperCase())}</p>
              <ul>
                {found.map(({ prize, amount, ticket }, index) => (
                  <li key={`${prize}-${ticket}-${index}`}>
                    <strong>
                      {prize} {amount}
                    </strong>{" "}
                    <span>{ticket}</span>
                  </li>
                ))}
              </ul>
              <p>{labels.foundNote}</p>
            </div>
            <button type="button" onClick={showFirstMatch}>
              {labels.show} <Icon name="down" />
            </button>
          </div>
        )}
      </div>
    </form>
  );
};

export default NumberFinder;
