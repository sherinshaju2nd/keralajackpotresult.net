/**
 * Renders the small Markdown subset used by the guides (lib/blog/types.ts describes it) into the
 * site's own elements. No HTML in the source is ever passed through, so a post cannot inject markup.
 */
import { Fragment, type ReactNode } from "react";
import Link from "@/components/Link";
import { CONTACT_EMAIL, lotteryPath } from "@/lib/site";

/** "Where to submit the ticket" → "where-to-submit-the-ticket" (heading anchors). */
export const slugifyHeading = (text: string): string =>
  text
    .toLowerCase()
    .replace(/\*\*/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Resolves a link target to an internal path, or undefined for an outside address. */
const resolveInternal = (target: string): string | undefined => {
  if (target.startsWith("blog:")) return `/blog/${target.slice(5)}`;
  if (target.startsWith("lottery:")) return lotteryPath(target.slice(8));
  if (target.startsWith("/")) return target;
  return undefined;
};

/** Every guide slug a body links to, in order of first use (for "related guides"). */
export const linkedPosts = (body: string): string[] => [
  ...new Set([...body.matchAll(/\]\(blog:([a-z0-9-]+)\)/g)].map(([, slug]) => slug)),
];

const INLINE = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|\{contact-email\}/g;

/** Inline text: **bold**, [links](target) and {contact-email}. Also used by the information pages. */
export const renderInline = (text: string): ReactNode[] => {
  const nodes: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const [whole, bold, label, target] = match;
    const index = match.index ?? 0;
    if (index > last) nodes.push(text.slice(last, index));
    const key = `${index}-${whole.length}`;
    if (bold !== undefined) {
      nodes.push(<strong key={key}>{renderInline(bold)}</strong>);
    } else if (label !== undefined && target !== undefined) {
      const internal = resolveInternal(target);
      if (internal) {
        nodes.push(
          <Link key={key} href={internal}>
            {label}
          </Link>,
        );
      } else if (target === "mailto:") {
        nodes.push(
          <a key={key} href={`mailto:${CONTACT_EMAIL}`}>
            {label}
          </a>,
        );
      } else {
        nodes.push(
          <a key={key} href={target} rel="noopener noreferrer" target="_blank">
            {label}
          </a>,
        );
      }
    } else {
      nodes.push(
        <a key={key} href={`mailto:${CONTACT_EMAIL}`}>
          {CONTACT_EMAIL}
        </a>,
      );
    }
    last = index + whole.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
};

const splitRow = (line: string): string[] =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((cell) => cell.trim());

/** One block of lines (separated from the next by a blank line). */
const renderBlock = (block: string, key: number): ReactNode => {
  const lines = block.split("\n").map((line) => line.trimEnd());
  const [first = ""] = lines;

  if (first.startsWith("## ")) {
    const heading = first.slice(3).trim();
    return (
      <h2 key={key} id={slugifyHeading(heading)}>
        {renderInline(heading)}
      </h2>
    );
  }

  if (lines.every((line) => line.startsWith("- "))) {
    return (
      <ul key={key}>
        {lines.map((line, index) => (
          <li key={index}>{renderInline(line.slice(2))}</li>
        ))}
      </ul>
    );
  }

  if (lines.every((line) => /^\d+\.\s/.test(line))) {
    return (
      <ol key={key}>
        {lines.map((line, index) => (
          <li key={index}>{renderInline(line.replace(/^\d+\.\s/, ""))}</li>
        ))}
      </ol>
    );
  }

  if (lines.every((line) => line.startsWith("|"))) {
    const [head = [], , ...rows] = lines.map(splitRow);
    return (
      <div key={key} className="sheet-scroll">
        <table>
          <thead>
            <tr>
              {head.map((cell, index) => (
                <th key={index} scope="col">
                  {renderInline(cell)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, index) =>
                  index === 0 ? (
                    <th key={index} scope="row">
                      {renderInline(cell)}
                    </th>
                  ) : (
                    <td key={index}>{renderInline(cell)}</td>
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (lines.every((line) => line.startsWith(">"))) {
    return (
      <p key={key} className="legal-note" role="note">
        {renderInline(lines.map((line) => line.replace(/^>\s?/, "")).join(" "))}
      </p>
    );
  }

  return <p key={key}>{renderInline(lines.join(" "))}</p>;
};

/** The article body as React elements. */
export const renderMarkdown = (body: string): ReactNode => (
  <Fragment>
    {body
      .trim()
      .split(/\n\s*\n/)
      .map((block, index) => renderBlock(block.trim(), index))}
  </Fragment>
);

/** The "## " headings of a body, for the table of contents. */
export const headingsOf = (body: string): { id: string; text: string }[] =>
  body
    .split("\n")
    .filter((line) => line.startsWith("## "))
    .map((line) => {
      const text = line.slice(3).replace(/\*\*/g, "").trim();
      return { id: slugifyHeading(text), text };
    });

/** Approximate reading time in minutes (200 words a minute, at least 1). */
export const readingMinutes = (body: string): number =>
  Math.max(1, Math.round(body.replace(/\]\([^)]*\)/g, "]").split(/\s+/).filter(Boolean).length / 200));
