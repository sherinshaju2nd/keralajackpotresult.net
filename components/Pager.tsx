"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { PAGE_SIZE } from "@/lib/paging";

const PARAM = "page";

/** 1 … 4 5 6 … 12: the first, the last and the pages around the current one; 0 stands for a gap. Up to 5 pages show in full. */
const pageNumbers = (page: number, pages: number): number[] => {
  const near = Array.from({ length: pages }, (_, index) => index + 1).filter(
    (number) => pages <= 5 || number === 1 || number === pages || Math.abs(number - page) <= 1,
  );
  return near.flatMap((number, index) => (index > 0 && number - near[index - 1] > 1 ? [0, number] : [number]));
};

/**
 * Page state of a list. The page is kept in the address (?page=2), so going back from a result
 * returns to the same page. `list` is the element to scroll to when the page changes.
 */
export const usePager = <T extends HTMLElement>(total: number) => {
  const list = useRef<T>(null);
  const [asked, setAsked] = useState(1);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(asked, pages);

  // Read after load: the server renders page 1 for everyone, so the page can be cached.
  useEffect(() => {
    const fromAddress = Number(new URLSearchParams(window.location.search).get(PARAM));
    if (Number.isInteger(fromAddress) && fromAddress > 1) setAsked(fromAddress);
  }, []);

  const goTo = (next: number, { scroll = true }: { scroll?: boolean } = {}) => {
    setAsked(next);
    const url = new URL(window.location.href);
    if (next > 1) url.searchParams.set(PARAM, String(next));
    else url.searchParams.delete(PARAM);
    window.history.replaceState(window.history.state, "", url);
    if (scroll) list.current?.scrollIntoView({ block: "start" });
  };

  const start = (page - 1) * PAGE_SIZE;
  return { list, page, pages, start, end: Math.min(start + PAGE_SIZE, total), goTo };
};

/** Previous, page numbers, next. Nothing when everything fits on one page. */
const Pager = ({ page, pages, onPage, label }: { page: number; pages: number; onPage: (page: number) => void; label: string }) =>
  pages < 2 ? null : (
    <nav className="pages" aria-label={label}>
      <button type="button" className="pages-step is-prev" disabled={page === 1} onClick={() => onPage(page - 1)}>
        <Icon name="chevron" /> <span>Previous</span>
      </button>
      {pageNumbers(page, pages).map((number, index) =>
        number === 0 ? (
          <span key={`gap-${index}`} aria-hidden="true">
            …
          </span>
        ) : (
          <button key={number} type="button" aria-label={`Page ${number}`} aria-current={number === page ? "page" : undefined} onClick={() => onPage(number)}>
            {number}
          </button>
        ),
      )}
      <button type="button" className="pages-step" disabled={page === pages} onClick={() => onPage(page + 1)}>
        <span>Next</span> <Icon name="chevron" />
      </button>
    </nav>
  );

export default Pager;
