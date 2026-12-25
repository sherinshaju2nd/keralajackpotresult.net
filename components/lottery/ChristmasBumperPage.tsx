/**
 * The Christmas New Year Bumper's own page, laid out as the content brief "Christmas New Year
 * Bumper" describes. The facts of the current edition (prize structure, price, number of prizes)
 * are the ones the brief gives for the 2026-27 edition.
 */
import Breadcrumbs from "@/components/Breadcrumbs";
import Countdown from "@/components/Countdown";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import LiveRefresh from "@/components/LiveRefresh";
import ScreenTabs from "@/components/ScreenTabs";
import TicketForm from "@/components/TicketForm";
import { JackpotDisclaimer, OFFICIAL_RESULTS_URL, formatUpdated } from "@/components/home/JackpotGuide";
import { renderInline } from "@/lib/blog/markdown";
import { hasFirstPrize, type Draw, type PrizeTierKey } from "@/lib/draws";
import { t } from "@/lib/i18n/t";
import type { Lottery } from "@/lib/lotteries";
import { CONDUCTED_BY, DRAW_VENUE } from "@/lib/lotteryPages";
import { viewValues, type LotteryView } from "@/lib/lotteryView";
import { formatAmount } from "@/lib/prizes";
import { lotteryPath, webPageSchema } from "@/lib/site";
import { formatDrawTime } from "@/lib/time";
import { screenTab } from "@/lib/screenTabs";

const FIRST_PRIZE_FIGURE = "25,00,00,000";

/** First-prize tickets of the last three editions, as the brief lists them. */
const EARLIER_EDITIONS = [
  { date: "24-01-2026", code: "BR-107", ticket: "XC 138455", prize: "₹20 crore" },
  { date: "05-02-2025", code: "BR-101", ticket: "XD 387132", prize: "₹20 crore" },
  { date: "24-01-2024", code: "BR-95", ticket: "XC 224091", prize: "₹20 crore" },
];

/** Prizes announced for the 2026-27 edition: [prize, amount, number of prizes]. */
const STRUCTURE = [
  ["1st prize (jackpot)", "₹25,00,00,000 (25 Crore)", "1"],
  ["2nd prize", "₹1,00,00,000 (1 Crore)", "24"],
  ["3rd prize", "₹10,00,000", "24"],
  ["4th prize", "₹5,00,000", "24"],
  ["5th prize", "₹1,00,000", "108"],
  ["Consolation prize and lower prizes", "As per the official notification", "As per the official notification"],
] as const;

/** "2027-02-01" → "2026-27": a January or February draw belongs to the season that started the year before. */
const seasonOf = (date: string): string => {
  const year = Number(date.slice(0, 4));
  const month = Number(date.slice(5, 7));
  const start = month <= 6 ? year - 1 : year;
  return `${start}-${String((start + 1) % 100).padStart(2, "0")}`;
};

const ticketsOf = (draw: Draw | null, keys: PrizeTierKey[]): string[] =>
  draw ? keys.flatMap((key) => (draw.prizes?.[key] ?? []).filter((ticket) => Boolean(ticket?.trim()))) : [];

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

/** Title and description of the page, from the brief. */
export const christmasBumperMeta = (view: LotteryView): { title: string; description: string } => {
  const values = viewValues(view);
  return {
    title: t("Christmas New Year Bumper Result {dashed} | {code}", values),
    description: t(
      "Christmas New Year Bumper result {dots}: {code} winning numbers, jackpot result, prize list and claim steps. Independent site.",
      values,
    ),
  };
};

/** Tabs of this screen on phones. The first one holds every section the others do not name. */
const TABS = [
  screenTab("result", t("Result")),
  screenTab("earlier", t("Earlier"), ["xn-earlier-heading"]),
  screenTab("check", t("Check"), ["xn-check-heading", "xn-claim-heading"]),
  screenTab("about", t("About"), ["xn-details-heading", "xn-structure-heading", "xn-official-heading", "xn-about-heading", "faq-heading", "disclaimer-heading"], [".lp-languages"]),
];

const ChristmasBumperPage = ({ lottery, view, today }: { lottery: Lottery; view: LotteryView; today: string }) => {
  const path = lotteryPath(lottery.code);
  const values = { ...viewValues(view), season: seasonOf(view.date), updated: formatUpdated(new Date()) };
  const fill = (text: string): string => t(text, values);
  const rich = (text: string) => renderInline(fill(text));
  const time = formatDrawTime(view.startMinutes);
  const awaited = t("Announced after the {time} draw", { time });
  const { title, description } = christmasBumperMeta(view);
  const draw = view.draw;
  const amount = (key: string, fallback: string): string => formatAmount(draw?.prizes?.amounts?.[key]) || fallback;
  const status = view.postponed
    ? t("The draw has been postponed. The new date will be added here when the department announces it.")
    : !draw
      ? t("The draw is on {weekday}, {date} at {time}. The winning numbers are added here after the draw.", {
          weekday: values.weekday,
          date: values.dateLong,
          time,
        })
      : view.complete
        ? t("Result published.")
        : t("Live: the numbers are being added as they are announced.");

  const rows: { key: string; prize: string; tickets: string[]; amount: string }[] = [
    { key: "1st", prize: "1st prize", tickets: draw && hasFirstPrize(draw) ? [draw.first.ticket ?? ""] : [], amount: amount("1st", `₹${FIRST_PRIZE_FIGURE}`) },
    { key: "consolation", prize: "Consolation prize", tickets: ticketsOf(draw, ["consolation"]), amount: amount("consolation", t("As per the official list")) },
    { key: "2nd", prize: "2nd prize", tickets: ticketsOf(draw, ["2nd"]), amount: amount("2nd", "₹1,00,00,000") },
    { key: "3rd", prize: "3rd prize", tickets: ticketsOf(draw, ["3rd"]), amount: amount("3rd", "₹10,00,000") },
    { key: "4th", prize: "4th prize", tickets: ticketsOf(draw, ["4th"]), amount: amount("4th", "₹5,00,000") },
    { key: "5th", prize: "5th prize", tickets: ticketsOf(draw, ["5th"]), amount: amount("5th", "₹1,00,000") },
    {
      key: "lower",
      prize: "6th prize and below",
      tickets: ticketsOf(draw, ["6th", "7th", "8th", "9th"]),
      amount: t("As per the official list"),
    },
  ];

  const faq = [
    {
      q: "When is the Christmas New Year bumper draw?",
      a: "The {season} draw {code} is held on {weekday}, {dateLong}. The result is added to this page after the official publication.",
    },
    {
      q: "How much is the Christmas New Year bumper first prize?",
      a: "The first prize of the {season} edition is ₹25 crore. Check the notification of the draw you hold, because the amount changes with the edition.",
    },
    {
      q: "What is the ticket price of the Christmas New Year bumper?",
      a: "The printed price of a {season} ticket is ₹450. The previous edition was ₹400.",
    },
    {
      q: "How many prizes does the Christmas New Year bumper have?",
      a: "The {season} edition lists 7,66,992 prizes, and 25 of them are worth ₹1 crore or more.",
    },
    {
      q: "Where can I see the Christmas New Year bumper result of earlier years?",
      a: "The first-prize tickets of the last three editions are in the table of earlier results on this page.",
    },
    {
      q: "Is the Xmas New Year bumper the same as the Christmas New Year bumper?",
      a: "Yes. Both names mean the same annual lottery of the Kerala State Lotteries Department.",
    },
    { q: "What is the deadline to claim a bumper prize?", a: "The usual period is 30 days from the draw date. Confirm it with the department." },
    {
      q: "Can I buy Christmas New Year bumper tickets online?",
      a: "No. There is no official online sale, and this website does not sell tickets.",
    },
    {
      q: "Is this the official Christmas New Year bumper result website?",
      a: "No. Kerala Jackpot Result is an independent website. The official result is published by the Kerala State Lotteries Department and the Kerala Government Gazette.",
    },
  ].map(({ q, a }) => ({ q: fill(q), a: fill(a) }));

  return (
    <ScreenTabs label={t("Parts of this page")} tabs={TABS}>
    <div className="wrap stack lottery-page">
      <Breadcrumbs
        items={[
          { label: t("Bumper"), path: "/bumper" },
          { label: t(lottery.name), path },
        ]}
      />

      <header className="prose lp-head">
        <h1>{fill("Christmas New Year Bumper {season}: {code} Result, {dateLong}")}</h1>
        <p>
          {rich(
            "The Christmas New Year Bumper {code} is drawn once a year by the Kerala State Lotteries Department, and this page lists its winning numbers as published in the official result. It is part of [Kerala Jackpot Result](/), an independent website that publishes Kerala State Lottery results for people who have already bought a ticket.",
          )}
        </p>
        <p className="legal-updated">{rich("**Last updated:** {updated}")}</p>
        <p>
          <strong>{t("Status:")}</strong> {status}
        </p>
      </header>

      <section aria-labelledby="xn-table-caption" className="lp-result">
        {view.awaiting && !view.postponed ? (
          <div className="status">
            <div className="status-body">
              <p className="status-text">{t("Time left until the draw")}</p>
            </div>
            <Countdown date={view.date} startMinutes={view.startMinutes} />
          </div>
        ) : null}
        <div className="sheet-scroll">
          <table className="lp-table">
            <caption id="xn-table-caption">{fill("Christmas New Year Bumper {code} winning numbers, {dots}")}</caption>
            <thead>
              <tr>
                <th scope="col">{t("Prize")}</th>
                <th scope="col">{t("Winning number")}</th>
                <th scope="col">{t("Prize amount")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ key, prize, tickets, amount: rowAmount }) => (
                <tr key={key} className={key === "1st" ? "lp-first" : undefined}>
                  <th scope="row">{t(prize)}</th>
                  <td>
                    <Numbers tickets={tickets} awaited={awaited} />
                  </td>
                  <td className="sheet-amount">{rowAmount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="prose">
          <p>
            {t(
              "The first prize, called the Christmas New Year bumper jackpot on this website, is ₹{figure} ({short}), before tax and agent commission. The numbers in the table are published only after the department releases the official list, so the table stays empty until the draw is over.",
              { figure: FIRST_PRIZE_FIGURE, short: "25 Crore" },
            )}
          </p>
          <p>
            {t(
              "The bumper is a special annual lottery, separate from the seven weekly Kerala lotteries. Its tickets have their own series letters, usually beginning with X, and its prize list is much longer than a weekly draw.",
            )}
          </p>
          <p>
            {t(
              "A ticket wins the first prize when the letters and all six digits match. Lower prizes are matched on the last four digits or on a full number, as the official list shows, so read every row before you decide that your ticket has not won.",
            )}
          </p>
        </div>
        {draw ? (
          <p>
            <Link className="btn btn-quiet" href={lotteryPath(lottery.code, view.date)}>
              {t("Open the full {code} result page", { code: view.code })}
            </Link>
          </p>
        ) : null}
      </section>

      <section className="prose" aria-labelledby="xn-earlier-heading">
        <h2 id="xn-earlier-heading">{t("Christmas New Year Jackpot Result of Earlier Years")}</h2>
        <p>
          {t(
            "The table shows the first-prize ticket of the last three Christmas New Year bumper draws. The draw date moved from year to year, so check the date of the edition you hold.",
          )}
        </p>
        <div className="sheet-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">{t("Draw date")}</th>
                <th scope="col">{t("Bumper")}</th>
                <th scope="col">{t("Winning ticket (1st prize)")}</th>
                <th scope="col">{t("1st prize")}</th>
              </tr>
            </thead>
            <tbody>
              {EARLIER_EDITIONS.map(({ date, code, ticket, prize }) => (
                <tr key={code}>
                  <th scope="row">{date}</th>
                  <td>{code}</td>
                  <td>{ticket}</td>
                  <td>{prize}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="prose" aria-labelledby="xn-details-heading">
        <h2 id="xn-details-heading">{t("Christmas New Year Bumper Lottery Details: Draw Date, Time and Ticket Price")}</h2>
        <p>{fill("Here are the main facts of the {season} draw in one list.")}</p>
        <ul>
          <li>{rich("**Lottery name:** Christmas New Year Bumper")}</li>
          <li>{rich("**Draw number:** {code}")}</li>
          <li>{rich("**Date of draw:** {dashed}")}</li>
          <li>{rich("**Day:** {weekday}")}</li>
          <li>{rich(`**Draw time:** ${time}`)}</li>
          <li>{rich(`**Venue:** ${DRAW_VENUE}`)}</li>
          <li>{rich("**Printed ticket price:** ₹450")}</li>
          <li>{rich(`**First prize (jackpot):** ₹${FIRST_PRIZE_FIGURE} (25 Crore, Twenty-Five Crore)`)}</li>
          <li>{rich("**Total number of prizes:** 7,66,992")}</li>
          <li>{rich(`**Conducted by:** ${CONDUCTED_BY}`)}</li>
        </ul>
        <p>
          {t(
            "The bumper is drawn once a year, and the draw is held in public. The result is published on the same day. This website is not the Kerala State Lotteries Department, and it does not sell Christmas New Year bumper tickets.",
          )}
        </p>
      </section>

      <section className="prose" aria-labelledby="xn-structure-heading">
        <h2 id="xn-structure-heading">{t("Christmas New Year Bumper Prize Structure")}</h2>
        <p>
          {fill(
            "The table shows the prizes announced for the {season} edition. The department can revise a prize or add a prize, so read the notification for the draw you are checking.",
          )}
        </p>
        <div className="sheet-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">{t("Prize")}</th>
                <th scope="col">{t("Amount")}</th>
                <th scope="col">{t("Number of prizes")}</th>
              </tr>
            </thead>
            <tbody>
              {STRUCTURE.map(([prize, prizeAmount, count]) => (
                <tr key={prize}>
                  <th scope="row">{t(prize)}</th>
                  <td className="sheet-amount">{t(prizeAmount)}</td>
                  <td>{t(count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="prose" aria-labelledby="xn-official-heading">
        <h2 id="xn-official-heading">{fill("Official Christmas New Year Bumper {code} Result ({dots})")}</h2>
        <p>
          {t(
            "The official result of this draw, as published by the Kerala State Lotteries Department, is added below. If it differs from the table above, the official result is the one that counts.",
          )}
        </p>
        <ul>
          <li>
            <strong>{t("Official source:")}</strong>{" "}
            <a href={OFFICIAL_RESULTS_URL} target="_blank" rel="noopener noreferrer">
              {t("Kerala State Lotteries Department result page")}
            </a>
          </li>
          <li>
            <strong>{t("PDF link:")}</strong>{" "}
            <a href={OFFICIAL_RESULTS_URL} target="_blank" rel="noopener noreferrer">
              {fill("Christmas New Year Bumper {code} result PDF on the department’s result page")}
            </a>
          </li>
          <li>
            <strong>{t("Published on:")}</strong>{" "}
            {draw && view.complete
              ? t("{date}, after the {time} draw", { date: values.dateLong, time })
              : t("after the {time} draw, usually within about an hour", { time })}
          </li>
          <li>
            <strong>{t("Draw:")}</strong> {fill("Christmas New Year Bumper {code}, {weekday}, {dateLong}")}
          </li>
        </ul>
      </section>

      <section className="prose" aria-labelledby="xn-check-heading">
        <h2 id="xn-check-heading">{t("How to Check Your Christmas New Year Bumper Ticket Against the Result")}</h2>
        <ol>
          <li>
            {fill(
              "Read the two series letters and six digits printed on your ticket. The draw is named by its number, such as {code}, and your ticket must belong to that draw.",
            )}
          </li>
          <li>{t("Compare the letters and the full number with the 1st prize line in the result table at the top of this page.")}</li>
          <li>{t("Check the full number against the 2nd, 3rd, 4th and 5th prize lines, which list complete ticket numbers.")}</li>
          <li>
            {t(
              "Check the consolation prize line, and then the lower prizes, where the last four digits or the last digits of the number are matched as the official list says.",
            )}
          </li>
          <li>{t("Confirm the result in the official list above, or in the Kerala Government Gazette, before you act.")}</li>
        </ol>
        <p>
          {rich(
            "On draw day, this page is updated only after the official result is published. For the results of the weekly lotteries, go to the home page of [Kerala Jackpot Result](/).",
          )}
        </p>
        <div className="panel">
          <h3>{t("Check your own ticket")}</h3>
          <TicketForm />
        </div>
      </section>

      <section className="prose" aria-labelledby="xn-claim-heading">
        <h2 id="xn-claim-heading">{t("How to Claim a Christmas New Year Bumper Jackpot Prize")}</h2>
        <p>{t("These are the usual steps for a bumper prize. Confirm them with the Kerala State Lotteries Department, because the rules can change.")}</p>
        <ul>
          <li>{rich("**Time limit:** a claim must be made within 30 days of the draw date. A late claim is not accepted.")}</li>
          <li>{rich("**Documents:** carry the original ticket and valid identity proof such as Aadhaar or PAN, with your bank account details.")}</li>
          <li>{rich("**Higher prizes:** the ticket is surrendered to the Director of State Lotteries, in person or by insured registered post.")}</li>
          <li>{rich("**Smaller prizes:** prizes up to the limit in the notification can be claimed at district lottery offices.")}</li>
          <li>{rich("**Deductions:** tax deducted at source and the agent’s commission reduce the amount that reaches the winner.")}</li>
          <li>{rich("**Safety:** sign the back of the ticket, keep a copy, and never give the original ticket to a stranger who contacts you.")}</li>
        </ul>
      </section>

      <section className="prose" aria-labelledby="xn-about-heading">
        <h2 id="xn-about-heading">{t("About the Christmas New Year Bumper Lottery")}</h2>
        <p>
          {rich(
            "The Christmas New Year Bumper is a special annual lottery of the Kerala State Lotteries Department, which was set up in 1967 and works under the Government of Kerala. It is one of six bumper lotteries of the state, along with the [Summer](lottery:SB), [Vishu](lottery:VB), [Monsoon](lottery:MB), [Thiruvonam](lottery:TH) and [Pooja](lottery:PB) bumpers. The draw is held in January or early February, and every edition is numbered, for example {code}. Many people write the name as Xmas New Year bumper, and it is the same lottery. The first prize of the {season} edition is ₹25 crore, which the department describes as the highest first prize ever offered in this bumper. The draws are public, supervised by officials and published in the Kerala Government Gazette. The history of the department and the weekly schedule are on the [Kerala Jackpot Result](/) home page.",
          )}
        </p>
      </section>

      <Faq heading={t("Frequently Asked Questions About the Christmas New Year Bumper Result")} items={faq} />

      <p className="lp-languages">
        <span>
          {t("Other languages:")}{" "}
          <span lang="mul">ക്രിസ്മസ് ന്യൂ ഇയർ ബമ്പർ റിസൾട്ട് · கிறிஸ்துமஸ் புத்தாண்டு பம்பர் முடிவு · ಕ್ರಿಸ್ಮಸ್ ನ್ಯೂ ಇಯರ್ ಬಂಪರ್ ಫಲಿತಾಂಶ · क्रिसमस न्यू ईयर बंपर रिज़ल्ट · ক্রিসমাস নিউ ইয়ার বাম্পার রেজাল্ট</span>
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

export default ChristmasBumperPage;
