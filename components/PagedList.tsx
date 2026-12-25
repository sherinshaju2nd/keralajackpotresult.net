"use client";

import type { ReactNode } from "react";
import Pager, { usePager } from "./Pager";

export interface PagedItem {
  key: string;
  content: ReactNode;
}

/** A list shown 10 items at a time. All items stay in the page, so search engines see every link. */
const PagedList = ({ items, className, label }: { items: PagedItem[]; className: string; label: string }) => {
  const { list, page, pages, start, end, goTo } = usePager<HTMLDivElement>(items.length);
  return (
    <div ref={list} className="paged">
      <p className="pages-count" role="status">
        Showing <strong>{`${start + 1}–${end}`}</strong> of {items.length}
      </p>
      <ul className={`${className} is-paged`}>
        {items.map(({ key, content }, index) => (
          <li key={key} hidden={index < start || index >= end}>
            {content}
          </li>
        ))}
      </ul>
      <Pager page={page} pages={pages} onPage={goTo} label={label} />
    </div>
  );
};

export default PagedList;
