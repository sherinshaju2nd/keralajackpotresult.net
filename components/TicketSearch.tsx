"use client";

import Form from "next/form";
import { useEffect, useId, useState, type ReactNode } from "react";
import Icon from "./Icon";
import SubmitButton from "./SubmitButton";

export interface SearchDraw {
  /** YYYY-MM-DD */
  date: string;
  /** "24/12/2026" */
  dateLabel: string;
  name: string;
  code: string;
}

interface TicketSearchProps {
  action: string;
  draws: SearchDraw[];
  /** First and last date with results, YYYY-MM-DD. */
  minDate: string;
  maxDate: string;
  values: { number: string; date: string; batch: string };
  /** Most ticket numbers one batch check accepts. */
  batchLimit: number;
  /** The camera button, rendered by the page. */
  scan: ReactNode;
}

const SAVED_KEY = "saved-tickets";
const SAVED_LIMIT = 12;

const readSaved = (): string[] => {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(SAVED_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").slice(0, SAVED_LIMIT) : [];
  } catch (err: unknown) {
    console.warn("[ticket-search] saved numbers unavailable:", err instanceof Error ? err.message : String(err));
    return [];
  }
};

const tidy = (value: string): string => value.toUpperCase().replace(/\s+/g, " ").trim();

/**
 * The full ticket search: one number or many, against one draw or all recent draws, with numbers
 * the visitor keeps on this device. It submits as a GET request, so results have an address, and only the
 * page content is replaced, without a full reload.
 */
const TicketSearch = ({ action, draws, minDate, maxDate, values, batchLimit, scan }: TicketSearchProps) => {
  const id = useId();
  const [mode, setMode] = useState<"single" | "batch">(values.batch ? "batch" : "single");
  const [number, setNumber] = useState(values.number);
  const [batch, setBatch] = useState(values.batch);
  const [date, setDate] = useState(values.date);
  const [saved, setSaved] = useState<string[]>([]);

  // Read after load: the server does not know what this device has saved.
  useEffect(() => setSaved(readSaved()), []);

  const store = (next: string[]) => {
    setSaved(next);
    try {
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch (err: unknown) {
      console.warn("[ticket-search] could not save:", err instanceof Error ? err.message : String(err));
    }
  };

  const current = tidy(number);
  const isSaved = saved.includes(current);
  const toggleSaved = () => {
    if (!current) return;
    store(isSaved ? saved.filter((item) => item !== current) : [current, ...saved].slice(0, SAVED_LIMIT));
  };

  return (
    <Form className="ts" action={action} prefetch={false} role="search">
      <div className="ts-modes" role="group" aria-label="Search type">
        <button type="button" aria-pressed={mode === "single"} onClick={() => setMode("single")}>
          <Icon name="ticket" /> Single search
        </button>
        <button type="button" aria-pressed={mode === "batch"} onClick={() => setMode("batch")}>
          <Icon name="layers" /> Batch search
        </button>
      </div>

      {mode === "single" ? (
        <div className="ts-block">
          <label htmlFor={`${id}-n`}>Ticket number</label>
          <div className="ts-row">
            <div className="ts-field">
              <input
                id={`${id}-n`}
                name="n"
                type="text"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={12}
                placeholder="DN 814011"
                value={number}
                onChange={({ target }) => setNumber(target.value)}
                aria-describedby={`${id}-hint`}
                required
              />
              <button
                type="button"
                className="ts-star"
                aria-pressed={isSaved}
                aria-label={isSaved ? "Remove from saved numbers" : "Save this number"}
                disabled={!current}
                onClick={toggleSaved}
              >
                <Icon name="star" />
              </button>
            </div>
            {scan}
          </div>
          <p className="ts-hint" id={`${id}-hint`}>
            Two letters and six digits, or only the last four digits.
          </p>
          {saved.length > 0 ? (
            <div className="ts-saved">
              <span>Saved</span>
              {saved.map((item) => (
                <button key={item} type="button" aria-pressed={item === current} onClick={() => setNumber(item)}>
                  {item}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : (
        <div className="ts-block">
          <label htmlFor={`${id}-b`}>Ticket numbers</label>
          <textarea
            id={`${id}-b`}
            name="batch"
            rows={5}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={600}
            placeholder={"DN 814011\nDN 814012\n4011"}
            value={batch}
            onChange={({ target }) => setBatch(target.value)}
            aria-describedby={`${id}-bhint`}
            required
          />
          <p className="ts-hint" id={`${id}-bhint`}>
            Up to {batchLimit} numbers, one on each line or separated by commas.
          </p>
        </div>
      )}

      <div className="ts-block">
        <label htmlFor={`${id}-d`}>Draw date</label>
        <div className="ts-field">
          <span className="ts-lead">
            <Icon name="calendar" />
          </span>
          <input
            id={`${id}-d`}
            name={date ? "d" : undefined}
            type="date"
            min={minDate}
            max={maxDate}
            value={date}
            onChange={({ target }) => setDate(target.value)}
          />
          {date ? (
            <button type="button" className="ts-clear" onClick={() => setDate("")}>
              All draws
            </button>
          ) : null}
        </div>
        <p className="ts-hint">{date ? "Only this draw is checked." : "No date chosen: every recent draw is checked."}</p>
      </div>

      {draws.length > 0 ? (
        <div className="ts-block">
          <p className="ts-label" id={`${id}-draws`}>
            Or pick a recent draw
          </p>
          <div className="ts-draws" role="group" aria-labelledby={`${id}-draws`}>
            {draws.map((draw) => (
              <button
                key={`${draw.date}-${draw.code}`}
                type="button"
                aria-pressed={draw.date === date}
                onClick={() => setDate(draw.date === date ? "" : draw.date)}
              >
                <span>
                  <span className="ts-draw-name">{draw.name}</span>
                  <span className="ts-draw-date">{draw.dateLabel}</span>
                </span>
                <span className="ts-draw-code">{draw.code}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <SubmitButton className="ts-go" pendingText="Checking…">
        <Icon name="search" /> {mode === "single" ? "Check winning status" : "Check all numbers"}
      </SubmitButton>
    </Form>
  );
};

export default TicketSearch;
