"use client";

import NextLink from "next/link";
import { useId, useState } from "react";
import Icon from "@/components/Icon";
import Pager, { usePager } from "@/components/Pager";

export interface DrawRow {
  href: string;
  /** YYYY-MM-DD */
  date: string;
  /** "21 December 2026" */
  dateLabel: string;
  weekday: string;
  code: string;
  /** Winning ticket, or "" while the first prize is awaited. */
  ticket: string;
  place: string;
}

const compact = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Everything a visitor may type for a row: any spelling of the date, the code, the ticket, the place. */
const searchText = ({ date, dateLabel, weekday, code, ticket, place }: DrawRow): string => {
  const [year, month, day] = date.split("-");
  return [date, `${day}${month}${year}`, dateLabel, weekday, code, ticket, place].map(compact).join(" ");
};

/**
 * All draws of one lottery with a search box. The whole row opens the draw's page. Every row is in
 * the page from the start (search engines see all links); 10 of them show at a time.
 */
const DrawTable = ({ rows, lottery }: { rows: DrawRow[]; lottery: string }) => {
  const id = useId();
  const [query, setQuery] = useState("");
  const words = query.trim().split(/\s+/).map(compact).filter(Boolean);
  const joined = compact(query);
  const isMatch = (row: DrawRow): boolean => {
    const text = searchText(row);
    return joined === "" || text.includes(joined) || words.every((word) => text.includes(word));
  };
  const found = rows.filter(isMatch);
  const { list, page, pages, start, end, goTo } = usePager<HTMLDivElement>(found.length);
  const visible = new Set(found.slice(start, end).map(({ href }) => href));
  const search = (value: string) => {
    setQuery(value);
    goTo(1, { scroll: false });
  };

  return (
    <div ref={list} className="dl">
      <div className="dl-bar">
        <div className="dl-search" role="search">
          <label className="visually-hidden" htmlFor={id}>
            Search {lottery} draws
          </label>
          <Icon name="search" />
          <input
            id={id}
            type="search"
            autoComplete="off"
            placeholder="Date, draw number or winning ticket"
            value={query}
            onChange={({ target }) => search(target.value)}
          />
        </div>
        <p role="status">
          Showing <strong>{found.length > 0 ? `${start + 1}–${end}` : 0}</strong> of {found.length} draws
        </p>
      </div>
      {found.length === 0 ? <p className="dl-none">No {lottery} draw matches “{query.trim()}”. Try a date such as 21 December, or a draw number.</p> : null}
      <table className="dl-table" hidden={found.length === 0}>
        <caption className="visually-hidden">{lottery} draws, newest first</caption>
        <thead>
          <tr>
            <th scope="col">Draw date</th>
            <th scope="col">Draw</th>
            <th scope="col">1st prize ticket</th>
            <th scope="col">Sold at</th>
            <th scope="col">
              <span className="visually-hidden">Open</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.href} hidden={!visible.has(row.href)}>
              <td className="dl-date">
                <NextLink href={row.href} prefetch={false} transitionTypes={["nav-forward"]} aria-label={`${lottery} ${row.code} result, ${row.dateLabel}`}>
                  <time dateTime={row.date}>{row.dateLabel}</time>
                </NextLink>
                <span>{row.weekday}</span>
              </td>
              <td className="dl-code">
                <span>{row.code}</span>
              </td>
              <td className="dl-ticket">{row.ticket || "Awaited"}</td>
              <td className="dl-place">{row.place || "–"}</td>
              <td className="dl-open">
                <span aria-hidden="true">
                  View result <Icon name="arrow" />
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Pager page={page} pages={pages} onPage={goTo} label={`Pages of ${lottery} draws`} />
    </div>
  );
};

export default DrawTable;
