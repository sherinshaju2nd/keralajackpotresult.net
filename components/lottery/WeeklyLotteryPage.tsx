/**
 * A weekly lottery's own page ("Karunya Lottery Result Today …"), laid out section by section as
 * the content brief of that lottery describes. Wording lives in lib/lotteryPages.ts.
 */
import Breadcrumbs from "@/components/Breadcrumbs";
import Countdown from "@/components/Countdown";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import LiveRefresh from "@/components/LiveRefresh";
import { describePostponed } from "@/components/StatusBadge";
import ScreenTabs from "@/components/ScreenTabs";
import TicketForm from "@/components/TicketForm";
import { JackpotDisclaimer, OFFICIAL_RESULTS_URL, describeJackpot, formatUpdated } from "@/components/home/JackpotGuide";
import { renderInline } from "@/lib/blog/markdown";
import { hasFirstPrize, type Draw, type PrizeTierKey } from "@/lib/draws";
import { t } from "@/lib/i18n/t";
import type { Lottery } from "@/lib/lotteries";
import { CONDUCTED_BY, DRAW_VENUE, type WeeklyPageContent } from "@/lib/lotteryPages";
import { viewValues, type LotteryView } from "@/lib/lotteryView";
import { formatAmount } from "@/lib/prizes";
import { site, lotteryPath, webPageSchema } from "@/lib/site";
import { formatDrawTime, formatNumericDate } from "@/lib/time";
import { screenTab } from "@/lib/screenTabs";

type TierKey = "1st" | PrizeTierKey;

const TIER_KEYS: TierKey[] = ["1st", "consolation", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th"];

const TIER_LABEL: Record<TierKey, string> = {
  "1st": "1st prize (jackpot)",
  consolation: "Consolation prize",
  "2nd": "2nd prize",
  "3rd": "3rd prize",
  "4th": "4th prize",
  "5th": "5th prize",
  "6th": "6th prize",
  "7th": "7th prize",
  "8th": "8th prize",
  "9th": "9th prize",
};

/** Winning numbers of one tier, or [] while they are awaited. */
const ticketsOf = (draw: Draw | null, key: TierKey): string[] => {
  if (!draw) return [];
  if (key === "1st") return hasFirstPrize(draw) ? [draw.first.ticket ?? ""] : [];
  return (draw.prizes?.[key] ?? []).filter((ticket) => Boolean(ticket?.trim()));
};

/** "₹1,00,00,000 (1 Crore)" → "₹1,00,00,000", for tables that give the figure alone. */
const figureOnly = (amount: string): string => amount.replace(/\s*\(.*\)\s*$/, "");

const Numbers = ({ tickets, awaited }: { tickets: string[]; awaited: string }) =>
  tickets.length === 0 ? (
    <span className="lp-awaited">{awaited}</span>
  ) : tickets.length === 1 ? (
    <span className="lp-ticket">{tickets[0]}</span>
  ) : (
    <ul className="lp-nums">
      {tickets.map((ticket, index) => (
        <li key={`${ticket}-${index}`}>{ticket}</li>
      ))}
    </ul>
  );

/** Tabs of this screen on phones. The first one holds every section the others do not name. */
const TABS = [
  screenTab("result", t("Result")),
  screenTab("earlier", t("Earlier"), ["previous-heading"]),
  screenTab("check", t("Check"), ["check-heading", "claim-heading"]),
  screenTab("about", t("About"), ["details-heading", "structure-heading", "official-heading", "about-lottery-heading", "faq-heading", "disclaimer-heading"], [".lp-languages"]),
];

const WeeklyLotteryPage = ({
  lottery,
  content,
  view,
  title,
  description,
  today,
}: {
  lottery: Lottery;
  content: WeeklyPageContent;
  view: LotteryView;
  title: string;
  description: string;
  today: string;
}) => {
  const name = lottery.name;
  const path = lotteryPath(lottery.code);
  const lastKey = content.structure[content.structure.length - 1]?.[0].slice(0, 3) as TierKey;
  const tiers = TIER_KEYS.slice(0, TIER_KEYS.indexOf(lastKey) + 1);
  const values = { ...viewValues(view), last: lastKey, updated: formatUpdated(new Date()) };
  const fill = (text: string): string => t(text, values);
  const rich = (text: string) => renderInline(fill(text));
  const time = formatDrawTime(view.startMinutes);
  const awaited = t("Announced after the {time} draw", { time });
  const structureAmount = (key: TierKey): string =>
    content.structure.find(([label]) => label.startsWith(key === "consolation" ? "Consolation" : key))?.[1] ?? "–";
  const amountOf = (key: TierKey): string => {
    const published = formatAmount(view.draw?.prizes?.amounts?.[key]);
    const fallback = structureAmount(key);
    if (key === "1st") return content.numbersFirst ? figureOnly(fallback) : describeJackpot(lottery.jackpot);
    return published || fallback;
  };
  const faq = content.faq.map(({ q, a }) => ({ q: fill(q), a: fill(a) }));
  const drawLabel = `${t(name)} ${view.code}`.trim();
  const firstPrizeShort = describeJackpot(lottery.jackpot).replace(/^₹[\d,]+ \((.*)\)$/, "₹$1");

  return (
    <ScreenTabs label={t("Parts of this page")} tabs={TABS}>
    <div className="wrap stack lottery-page">
      <Breadcrumbs
        items={[
          { label: t(site.nav.lotteries), path: "/lotteries" },
          { label: t(name), path },
        ]}
      />

      <header className="prose lp-head">
        <h1>
          {t("{lottery} Lottery Result Today", { lottery: name })} <span className="nowrap">{values.dashed}</span> ({values.weekday}):{" "}
          <span className="nowrap">{view.code}</span> {t(content.h1Tail)}
        </h1>
        <p>{rich(content.intro)}</p>
        <p className="legal-updated">
          {content.fullMetaLine
            ? rich("**Last updated:** {updated} | **Draw:** " + `${name} {code}` + " | **Source:** official result of the Kerala State Lotteries Department")
            : rich("**Last updated:** {updated}")}
        </p>
      </header>

      <section aria-labelledby="result-table-caption" className="lp-result">
        {view.postponed && !view.draw ? (
          <p className="empty">{describePostponed(view.postponed, name)}</p>
        ) : null}
        {view.awaiting && !view.postponed ? (
          <div className="status">
            <div className="status-body">
              <p className="status-text">
                {t("Today’s {lottery} {code} draw starts at {time}. The table fills in as the numbers are announced.", {
                  lottery: name,
                  code: view.code,
                  time,
                })}
              </p>
            </div>
            <Countdown date={view.date} startMinutes={view.startMinutes} />
          </div>
        ) : null}
        <div className="sheet-scroll">
          <table className="lp-table">
            <caption id="result-table-caption">{fill(content.caption)}</caption>
            <thead>
              <tr>
                <th scope="col">{t("Prize")}</th>
                {content.numbersFirst ? (
                  <>
                    <th scope="col">{t("Winning number")}</th>
                    <th scope="col">{t("Prize amount")}</th>
                  </>
                ) : (
                  <>
                    <th scope="col">{t("Prize amount")}</th>
                    <th scope="col">{t("Winning ticket number")}</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {tiers.map((key) => {
                const label = content.numbersFirst && key === "1st" ? t("1st prize") : t(TIER_LABEL[key]);
                const numbers = <Numbers tickets={ticketsOf(view.draw, key)} awaited={awaited} />;
                return (
                  <tr key={key} className={key === "1st" ? "lp-first" : undefined}>
                    <th scope="row">{label}</th>
                    {content.numbersFirst ? (
                      <>
                        <td>{numbers}</td>
                        <td className="sheet-amount">{amountOf(key)}</td>
                      </>
                    ) : (
                      <>
                        <td className="sheet-amount">{amountOf(key)}</td>
                        <td>{numbers}</td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="prose">
          {content.afterTable.map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{rich(paragraph)}</p>
          ))}
        </div>
        {view.draw ? (
          <p>
            <Link className="btn btn-quiet" href={lotteryPath(lottery.code, view.date)}>
              {t("Open the full {code} result page", { code: view.code })}
            </Link>
          </p>
        ) : null}
      </section>

      <section className="prose" aria-labelledby="previous-heading">
        <h2 id="previous-heading">{fill(content.prevHeading)}</h2>
        <p>{rich(content.prevIntro)}</p>
        {view.earlier.length > 0 ? (
          <div className="sheet-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">{t("Date")}</th>
                  {content.prevFirstPrize ? (
                    <>
                      <th scope="col">{t("Draw")}</th>
                      <th scope="col">{t("1st prize")}</th>
                    </>
                  ) : (
                    <>
                      <th scope="col">{t("Lottery name")}</th>
                      <th scope="col">{t("Series code")}</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {view.earlier.map((draw) => {
                  const href = lotteryPath(lottery.code, draw.draw_date);
                  return (
                    <tr key={draw.draw_date}>
                      <th scope="row">
                        <Link href={href}>{formatNumericDate(draw.draw_date).replace(/\./g, "-")}</Link>
                      </th>
                      {content.prevFirstPrize ? (
                        <>
                          <td>
                            <Link href={href}>{draw.draw_code}</Link>
                          </td>
                          <td>{hasFirstPrize(draw) ? draw.first.ticket : "–"}</td>
                        </>
                      ) : (
                        <>
                          <td>{t(name)}</td>
                          <td>
                            <Link href={href}>{draw.draw_code}</Link>
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="empty">{t("No earlier draws to show yet.")}</p>
        )}
        <p>
          <Link href="/results">{t("Result chart by month")}</Link>
        </p>
      </section>

      <section className="prose" aria-labelledby="details-heading">
        <h2 id="details-heading">{fill(content.detailsHeading)}</h2>
        <p>{fill(content.detailsIntro)}</p>
        <ul>
          <li>{rich(`**Lottery name:** ${name}`)}</li>
          <li>{rich("**Series code and number:** {code} (also written {codeDot})")}</li>
          <li>{rich("**Date of draw:** {dashed}")}</li>
          <li>{rich("**Day:** {weekday}")}</li>
          <li>{rich(`**Draw time:** ${time}`)}</li>
          <li>{rich(`**Venue:** ${DRAW_VENUE}`)}</li>
          <li>{rich(`**${content.priceLabel}:** ${lottery.ticketPrice}`)}</li>
          <li>{rich(`**First prize (jackpot):** ${firstPrizeShort}`)}</li>
          <li>{rich(`**Conducted by:** ${CONDUCTED_BY}`)}</li>
        </ul>
        <p>
          {t(
            "The {lottery} lottery is drawn every {day}, except when the day is a public holiday. The draw is held in public, and the result is published on the same day. This website is not the Kerala State Lotteries Department, and it does not sell {lottery} tickets.",
            { lottery: name, day: lottery.day },
          )}
        </p>
      </section>

      <section className="prose" aria-labelledby="structure-heading">
        <h2 id="structure-heading">{t("{lottery} Lottery Prize Structure", { lottery: name })}</h2>
        <p>
          {t(
            "The table shows the prizes listed in recent {lottery} draws. The department can revise prize amounts, so read the notification for the draw you are checking.",
            { lottery: name },
          )}
        </p>
        <div className="sheet-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">{t("Prize")}</th>
                <th scope="col">{t("Amount")}</th>
              </tr>
            </thead>
            <tbody>
              {content.structure.map(([prize, amount]) => (
                <tr key={prize}>
                  <th scope="row">{t(prize)}</th>
                  <td className="sheet-amount">{amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="prose" aria-labelledby="official-heading">
        <h2 id="official-heading">{fill(content.officialHeading)}</h2>
        <p>{fill(content.officialIntro)}</p>
        <ul>
          <li>
            <strong>{t("Official source:")}</strong>{" "}
            <a href={OFFICIAL_RESULTS_URL} target="_blank" rel="noopener noreferrer">
              {t("Kerala State Lotteries Department result page")}
            </a>
          </li>
          {content.pdfLine ? (
            <li>
              <strong>{t("PDF link:")}</strong>{" "}
              <a href={OFFICIAL_RESULTS_URL} target="_blank" rel="noopener noreferrer">
                {t("{lottery} {code} result PDF on the department’s result page", { lottery: name, code: view.code })}
              </a>
            </li>
          ) : null}
          <li>
            <strong>{t("Published on:")}</strong>{" "}
            {view.draw && view.complete
              ? t("{date}, after the {time} draw", { date: values.dateLong, time })
              : t("after the {time} draw, usually within about an hour", { time })}
          </li>
          <li>
            <strong>{t("Draw:")}</strong> {drawLabel}, {values.weekday}, {values.dateLong}
          </li>
        </ul>
      </section>

      <section className="prose" aria-labelledby="check-heading">
        <h2 id="check-heading">{fill(content.checkHeading)}</h2>
        <ol>
          <li>
            {fill(
              "Read the two series letters and six digits printed on your ticket. The draw is named by the series code, such as {code}, and your ticket must belong to that draw.",
            )}
          </li>
          <li>{t("Compare the letters and the full number with the 1st, 2nd and 3rd prize lines in the result table at the top of this page.")}</li>
          <li>{t("For the consolation prize, look for the same six-digit number as the first prize with a different series letter.")}</li>
          <li>{fill("For the 4th to {last} prizes, match only the last four digits of your number with the lists in the table.")}</li>
          <li>
            {t("Confirm the result in the official {lottery} result above, or in the Kerala Government Gazette, before you act.", { lottery: name })}
          </li>
        </ol>
        <p>{rich(content.checkOutro)}</p>
        <div className="panel">
          <h3>{t("Check your own ticket")}</h3>
          <TicketForm />
        </div>
      </section>

      <section className="prose" aria-labelledby="claim-heading">
        <h2 id="claim-heading">{t("How to Claim a {lottery} Jackpot Prize", { lottery: name })}</h2>
        <p>
          {t("These are the usual steps for a {lottery} prize. Confirm them with the Kerala State Lotteries Department, because the rules can change.", {
            lottery: name,
          })}
        </p>
        <ul>
          <li>{rich("**Time limit:** a claim must be made within 30 days of the draw date. A late claim is not accepted.")}</li>
          <li>{rich("**Documents:** carry the original ticket and valid identity proof such as Aadhaar or PAN, with your bank account details.")}</li>
          <li>{rich("**First and second prize:** the ticket is surrendered to the Director of State Lotteries, in person or by insured registered post.")}</li>
          <li>{rich(`**Smaller prizes:** ${content.smallPrizes}`)}</li>
          <li>{rich("**Deductions:** tax deducted at source and the agent’s commission reduce the amount that reaches the winner.")}</li>
          <li>{rich("**Safety:** sign the back of the ticket, keep a copy, and never give the original ticket to a stranger who contacts you.")}</li>
        </ul>
        <p>
          <Link href="/blog/how-to-claim-kerala-lottery-prize">{t("Full guide: how to claim a Kerala lottery prize")}</Link>
        </p>
      </section>

      <section className="prose" aria-labelledby="about-lottery-heading">
        <h2 id="about-lottery-heading">{t("About the {lottery} Lottery", { lottery: name })}</h2>
        <p>{rich(content.about)}</p>
      </section>

      <Faq heading={t("Frequently Asked Questions About the {lottery} Lottery Result", { lottery: name })} items={faq} />

      <p className="lp-languages">
        <span>
          {t("Other languages:")} <span lang="mul">{content.languages}</span>
        </span>
      </p>

      <JackpotDisclaimer />

      <JsonLd data={webPageSchema({ path, title, description, date: view.date })} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
        }}
      />
      {view.isToday ? <LiveRefresh renderedDate={today} complete={view.complete} /> : null}
    </div>
    </ScreenTabs>
  );
};

export default WeeklyLotteryPage;
