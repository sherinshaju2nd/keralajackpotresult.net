import Breadcrumbs from "./Breadcrumbs";
import { renderInline } from "@/lib/blog/markdown";
import { formatDate } from "@/lib/i18n/format";
import { t, type Vars } from "@/lib/i18n/t";

export interface InfoSection {
  heading?: string;
  paragraphs?: string[];
  /** Bullet points, shown after the paragraphs. */
  list?: string[];
  /** Paragraphs that follow the list. */
  after?: string[];
  /** A highlighted warning, shown last in the section. */
  note?: string;
}

/**
 * Shared shell of the plain text pages (about, contact, privacy, terms, disclaimer).
 * Headings, paragraphs and list items are filled here, with
 * `vars` filling placeholders such as {site}. `numbered` numbers the section headings, as legal
 * documents do; `updated` prints the "last updated" date.
 */
const InfoPage = ({
  title,
  path,
  sections,
  vars,
  updated,
  numbered = false,
  closing,
  children,
}: {
  title: string;
  path: string;
  sections: InfoSection[];
  vars?: Vars;
  /** YYYY-MM-DD */
  updated?: string;
  numbered?: boolean;
  closing?: string;
  children?: React.ReactNode;
}) => {
  const headed = sections.filter(({ heading }) => Boolean(heading));
  const text = (source: string): string => t(source, vars);
  /** Text with **bold**, [links](target) and {contact-email} rendered. */
  const rich = (source: string) => renderInline(text(source));
  return (
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: text(title), path }]} />
      <article className="prose">
        <h1>{text(title)}</h1>
        {updated ? (
          <p className="legal-updated">
            {t("Last updated:")} <time dateTime={updated}>{formatDate(updated)}</time>
          </p>
        ) : null}
        {sections.map(({ heading, paragraphs = [], list = [], after = [], note }, index) => (
          <section key={heading ?? index}>
            {heading ? (
              <h2>
                {numbered ? `${headed.findIndex((section) => section.heading === heading) + 1}. ` : ""}
                {rich(heading)}
              </h2>
            ) : null}
            {paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 48)}>{rich(paragraph)}</p>
            ))}
            {list.length > 0 ? (
              <ul>
                {list.map((item) => (
                  <li key={item.slice(0, 48)}>{rich(item)}</li>
                ))}
              </ul>
            ) : null}
            {after.map((paragraph) => (
              <p key={paragraph.slice(0, 48)}>{rich(paragraph)}</p>
            ))}
            {note ? (
              <p className="legal-note" role="note">
                {rich(note)}
              </p>
            ) : null}
          </section>
        ))}
        {children}
        {closing ? <p className="legal-closing">{rich(closing)}</p> : null}
      </article>
    </div>
  );
};

export default InfoPage;
