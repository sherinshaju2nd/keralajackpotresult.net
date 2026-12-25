/**
 * A weekly lottery's own page ("Karunya Lottery Result Today …"), laid out section by section as
 * the content brief of that lottery describes. Wording lives in lib/lotteryPages.ts.
 */
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import LiveRefresh from "@/components/LiveRefresh";
import TicketForm from "@/components/TicketForm";
import { JackpotDisclaimer, OFFICIAL_RESULTS_URL, describeJackpot, formatUpdated } from "@/components/home/JackpotGuide";
import { renderInline } from "@/lib/blog/markdown";
import { t } from "@/lib/i18n/t";
import type { Lottery } from "@/lib/lotteries";
import { CONDUCTED_BY, DRAW_VENUE, type WeeklyPageContent } from "@/lib/lotteryPages";
import type { LotteryListData } from "@/lib/lotteryList";
import { viewValues, type LotteryView } from "@/lib/lotteryView";
import { lotteryPath, webPageSchema } from "@/lib/site";
import { formatDrawTime } from "@/lib/time";
import LotteryList from "./LotteryList";

const WeeklyLotteryPage = ({
  lottery,
  content,
  view,
  list,
  title,
  description,
  today,
}: {
  lottery: Lottery;
  content: WeeklyPageContent;
  view: LotteryView;
  list: LotteryListData;
  title: string;
  description: string;
  today: string;
}) => {
  const name = lottery.name;
  const path = lotteryPath(lottery.code);
  const last = content.structure[content.structure.length - 1]?.[0].slice(0, 3) ?? "";
  const values = { ...viewValues(view), last, updated: formatUpdated(new Date()) };
  const fill = (text: string): string => t(text, values);
  const rich = (text: string) => renderInline(fill(text));
  const time = formatDrawTime(view.startMinutes);
  const faq = content.faq.map(({ q, a }) => ({ q: fill(q), a: fill(a) }));
  const drawLabel = `${t(name)} ${view.code}`.trim();
  const firstPrizeShort = describeJackpot(lottery.jackpot).replace(/^₹[\d,]+ \((.*)\)$/, "₹$1");

  return (
    <div className="wrap stack lottery-page lottery-list-page">
      <LotteryList
        lottery={lottery}
        data={list}
        title={t("{lottery} Lottery Result Today", { lottery: name })}
        intro={
          <>
            <p>{rich(content.intro)}</p>
            <p className="legal-updated">
              {content.fullMetaLine
                ? rich("**Last updated:** {updated} | **Draw:** " + `${name} {code}` + " | **Source:** official result of the Kerala State Lotteries Department")
                : rich("**Last updated:** {updated}")}
            </p>
          </>
        }
        heading={fill(content.prevHeading)}
        lead={rich(content.prevIntro)}
      />

      <section className="prose" aria-labelledby="read-heading">
        <h2 id="read-heading">{t("How to Read a {lottery} Result", { lottery: name })}</h2>
        {content.readingResult.map((paragraph) => (
          <p key={paragraph.slice(0, 40)}>{rich(paragraph)}</p>
        ))}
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
          <li>{t("Compare the letters and the full number with the 1st, 2nd and 3rd prize lines on the result page of your draw.")}</li>
          <li>{t("For the consolation prize, look for the same six-digit number as the first prize with a different series letter.")}</li>
          <li>{fill("For the 4th to {last} prizes, match only the last four digits of your number with the lists on that page.")}</li>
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
  );
};

export default WeeklyLotteryPage;
