/**
 * The long homepage text written for keralajackpotresult.net (SEO brief "Kerala Jackpot Result -
 * Home"), filled with today's draw. Content rule: "jackpot" only ever means the first prize of a
 * Kerala State Lottery draw, never the name of a lottery, so nothing here may read as if the
 * government ran a lottery called "Kerala Jackpot".
 */
import type { ReactNode } from "react";
import ArtSection, { type ArtName } from "./ArtSection";
import Link from "@/components/Link";
import { describePostponed } from "@/components/StatusBadge";
import { getDrawTitle, hasFirstPrize, type Draw } from "@/lib/draws";
import type { HomeData } from "@/lib/home";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/t";
import { WEEKLY_LOTTERIES, getWeeklyLotteryForDate, type Lottery } from "@/lib/lotteries";
import { formatAmount, getPrizeTiers, type PrizeTier } from "@/lib/prizes";
import { lotteryPath } from "@/lib/site";
import { DRAW_START_MINUTES, formatDrawTime, formatNumericDate } from "@/lib/time";

/** The department's result page, where every official result sheet is published. */
export const OFFICIAL_RESULTS_URL = "https://statelottery.kerala.gov.in/index.php/lottery-result-view";

const VENUE = "Gorky Bhavan, near Bakery Junction, Thiruvananthapuram";

const NUMBER_WORDS: Record<number, string> = {
  1: "One",
  2: "Two",
  5: "Five",
  10: "Ten",
  12: "Twelve",
  20: "Twenty",
  25: "Twenty-Five",
  30: "Thirty",
};

/** 10000000 → "1,00,00,000" (Indian grouping). */
const indianFigure = (value: number): string => new Intl.NumberFormat("en-IN").format(value);

/**
 * "₹1 Crore" → "₹1,00,00,000 (1 Crore, One Crore)", the three ways the first prize is searched.
 * Anything it cannot read is returned unchanged.
 */
export const describeJackpot = (jackpot: string): string => {
  const match = jackpot.match(/([\d.]+)\s*crore/i);
  if (!match) return jackpot;
  const crore = Number(match[1]);
  const words = NUMBER_WORDS[crore];
  const short = `${match[1]} Crore`;
  return `₹${indianFigure(Math.round(crore * 10_000_000))} (${words ? `${short}, ${words} Crore` : short})`;
};

/** Rupees in "₹1,00,00,000" or "₹1 Crore", or NaN. */
const rupees = (amount: string): number => {
  const crore = amount.match(/([\d.]+)\s*crore/i);
  if (crore) return Math.round(Number(crore[1]) * 10_000_000);
  const digits = amount.replace(/[^\d]/g, "");
  return digits ? Number(digits) : Number.NaN;
};

/**
 * The first prize as the brief writes it. The published amount wins; it is spelled out in crore
 * only when it is the catalog jackpot, so a revised amount is never mislabelled.
 */
const firstPrizeAmount = (published: string, jackpot: string): string =>
  !published || rupees(published) === rupees(jackpot) ? describeJackpot(jackpot) : published;

/** "19 December 2026, 10:42 AM IST": when this copy of the page was built. */
export const formatUpdated = (now: Date): string => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes): string => parts.find((entry) => entry.type === type)?.value ?? "";
  return `${part("day")} ${part("month")} ${part("year")}, ${part("hour")}:${part("minute")} ${part("dayPeriod").toUpperCase()} IST`;
};

const LOWER_KEYS = ["4th", "5th", "6th", "7th", "8th", "9th"] as const;

interface ResultRow {
  key: string;
  prize: string;
  amount: string;
  numbers: string;
}

/**
 * The five rows of the brief's result table, from today's draw (or "announced after the draw"
 * before it). Amounts not published yet are taken from `reference`, the last draw of the same
 * lottery, since a lottery's prize structure rarely changes from one week to the next.
 */
const buildResultRows = (draw: Draw | null, reference: Draw | null, lottery: Lottery, time: string): ResultRow[] => {
  const tiers = draw ? getPrizeTiers(draw) : [];
  const tier = (key: PrizeTier["key"]) => tiers.find((entry) => entry.key === key);
  const amountOf = (key: string): string =>
    formatAmount(draw?.prizes?.amounts?.[key] || reference?.prizes?.amounts?.[key]) || "–";
  const lowerAmounts = LOWER_KEYS.map(amountOf).filter((amount) => amount !== "–");
  const lowerCount = tiers
    .filter(({ key }) => (LOWER_KEYS as readonly string[]).includes(key))
    .reduce((sum, { tickets }) => sum + tickets.length, 0);
  const awaited = t("Announced after the {time} draw", { time });
  const numbers = (entry: PrizeTier | undefined): string => (entry ? entry.tickets.join(", ") : awaited);
  const first = tier("1st");
  const lowest = lowerAmounts[lowerAmounts.length - 1];
  return [
    {
      key: "1st",
      prize: t("1st prize (jackpot)"),
      amount: firstPrizeAmount(formatAmount(draw?.prizes?.amounts?.["1st"]), lottery.jackpot),
      numbers: first && draw && hasFirstPrize(draw) ? first.tickets[0] : awaited,
    },
    { key: "consolation", prize: t("Consolation prize"), amount: amountOf("consolation"), numbers: numbers(tier("consolation")) },
    { key: "2nd", prize: t("2nd prize"), amount: amountOf("2nd"), numbers: numbers(tier("2nd")) },
    { key: "3rd", prize: t("3rd prize"), amount: amountOf("3rd"), numbers: numbers(tier("3rd")) },
    {
      key: "lower",
      prize: t("4th prize onwards"),
      amount:
        lowerAmounts.length === 0
          ? "–"
          : lowerAmounts[0] === lowest
            ? lowerAmounts[0]
            : t("{first} to {last}", { first: lowerAmounts[0], last: lowest }),
      numbers: lowerCount > 0 ? t("{count} four-digit numbers, listed in full above", { count: lowerCount }) : awaited,
    },
  ];
};

const BUMPERS: ReadonlyArray<{ name: string; season: string; period: string; latest: string }> = [
  {
    name: "Christmas-New Year Bumper",
    season: "Christmas and New Year",
    period: "January to February",
    latest: "2026-27 edition (BR-113): ₹25 crore first prize, draw on 1 February 2027",
  },
  { name: "Summer Bumper", season: "Summer holidays", period: "March", latest: "See the department's notification for the current edition" },
  {
    name: "Vishu Bumper",
    season: "Vishu, the Malayalam new year",
    period: "April to May",
    latest: "2026 edition (BR-109): ₹12 crore first prize, drawn on 23 May 2026",
  },
  { name: "Monsoon Bumper", season: "Monsoon season", period: "June to July", latest: "2026 edition (BR-110): ₹10 crore first prize" },
  {
    name: "Thiruvonam (Onam) Bumper",
    season: "Onam harvest festival",
    period: "September to early October",
    latest: "2026 edition: ₹30 crore first prize, drawn on 26 September 2026",
  },
  {
    name: "Pooja Bumper",
    season: "Pooja and Navaratri season",
    period: "October to December",
    latest: "2026 edition (BR-112): ₹12 crore first prize, drawn on 28 November 2026",
  },
];

/** Section with a linked h2, the pattern every block of the brief uses. */
/** Sections with a picture beside the text, in page order; the picture changes side each time. */
const SECTION_ART: Record<string, ArtName> = {
  "won-heading": "check",
  "claim-heading": "claim",
  "online-heading": "safety",
  "bumper-heading": "bumper",
  "history-heading": "history",
  "draw-works-heading": "draw",
};
const ART_ORDER = Object.keys(SECTION_ART);

const Section = ({ id, heading, children, className = "prose" }: { id: string; heading: string; children: ReactNode; className?: string }) => {
  const art = SECTION_ART[id];
  const content = (
    <>
      <h2 id={id}>{heading}</h2>
      {children}
    </>
  );
  return art ? (
    <ArtSection art={art} flip={ART_ORDER.indexOf(id) % 2 === 0} className={className} aria-labelledby={id}>
      {content}
    </ArtSection>
  ) : (
    <section className={className} aria-labelledby={id}>
      {content}
    </section>
  );
};

/** The opening paragraphs, right under the hero. */
export const JackpotIntro = ({ data }: { data: HomeData }) => {
  const { today, todayLottery, todayCode } = data;
  const name = `${t(todayLottery.name)} ${todayCode}`.trim();
  return (
    <ArtSection art="ticket" className="prose" aria-label={t("About this page")}>
      <p>
        {t("Welcome to Kerala Jackpot Result, an independent website that publishes the")}{" "}
        <strong>{t("Kerala jackpot result today")}</strong>{" "}
        {t("for every Kerala State Lottery draw. Today's draw is")} <strong>{name}</strong>
        {", "}
        {t("held on")}{" "}
        <strong>
          {formatWeekday(today)}, {formatDate(today)} ({formatNumericDate(today)})
        </strong>
        .{" "}
        {t(
          "Find the Kerala jackpot, jackpot Kerala and jackpot KL results here: this page gives you the latest",
        )}{" "}
        <strong>{t("Kerala jackpot today")}</strong>{" "}
        {t("result in one clear table, as soon as the official result is published.")}
      </p>
      <p className="legal-updated">
        {t("Last updated: {time}", { time: formatUpdated(new Date()) })}
      </p>
      <p>
        {t(
          "Bought a Kerala State Lottery ticket today? Keep it in front of you, scroll to the result table below, and match your series letters and full number with the winning numbers. Then open the official result under the table to confirm. It takes less than a minute.",
        )}
      </p>
      <p>
        {t(
          "At Kerala Jackpot Result, every number we show is copied from the official result of the Kerala State Lotteries Department. We are not a government body, we do not run or sell lottery tickets, and we do not take bets or payments. We only publish and explain results, so you can find your",
        )}{" "}
        <strong>{t("KL jackpot result")}</strong> {t("quickly.")}
      </p>
    </ArtSection>
  );
};

/** Everything from the result table down to the disclaimer. */
const JackpotGuide = ({ data }: { data: HomeData }) => {
  const { today, todayLottery, todayCode, todayDraw, lastOfTodayLottery, startMinutes, postponed, recent } = data;
  const lotteryName = t(todayLottery.name);
  const name = `${lotteryName} ${todayCode}`.trim();
  const weekday = formatWeekday(today);
  const longDate = formatDate(today);
  const numeric = formatNumericDate(today);
  const time = formatDrawTime(startMinutes);
  const rows = buildResultRows(todayDraw, lastOfTodayLottery, todayLottery, time);
  const jackpot = describeJackpot(todayLottery.jackpot);
  const archive = recent.filter(({ draw_date }) => draw_date < today).slice(0, 6);

  return (
    <>
      <Section id="today-result-heading" heading={t("Kerala Jackpot Today Result: {name} Winning Numbers ({date})", { name, date: numeric.replace(/\./g, "-") })} className="stack">
        <p>
          {t("The table below shows the")} <strong>{t("Kerala lottery jackpot result today")}</strong>{" "}
          {t("for the {name} draw on {weekday}, {date}. It is filled in after the official result is out, so refresh the page once the draw is over. This is the", {
            name,
            weekday,
            date: longDate,
          })}{" "}
          <strong>{t("today Kerala jackpot result")}</strong> {t("most visitors come for.")}
        </p>
        {postponed && !todayDraw ? (
          <p className="empty">{describePostponed(postponed, todayLottery.name)}</p>
        ) : (
          <div className="sheet-scroll">
            <table>
              <caption>
                {t("Kerala Jackpot Today Result: {lottery} {code} | {numeric} | {weekday} | {time}", {
                  lottery: lotteryName,
                  code: todayCode.replace("-", "."),
                  numeric,
                  weekday,
                  time,
                })}
              </caption>
              <thead>
                <tr>
                  <th scope="col">{t("Prize")}</th>
                  <th scope="col">{t("Prize amount")}</th>
                  <th scope="col">{t("Winning ticket number")}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ key, prize, amount, numbers }) => (
                  <tr key={key}>
                    <th scope="row">{prize}</th>
                    <td>{amount}</td>
                    <td>{numbers}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="legal-note">
          {t(
            "Always compare your ticket with the official Kerala State Lotteries Department result or the Kerala Government Gazette before you make any claim. This website is for information only.",
          )}
        </p>
      </Section>

      <Section id="official-heading" heading={t("Official {name} Result ({date}): Kerala State Lotteries Department", { name, date: numeric })}>
        <p>
          {t(
            "Below is the official result of this draw as published by the Kerala State Lotteries Department. Match your ticket with the table above first, then confirm it here. If the two ever differ, the official result is the one that counts.",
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
            <strong>{t("Published on:")}</strong>{" "}
            {todayDraw
              ? t("the official result sheet usually follows about an hour after the {time} draw.", { time })
              : t("after the {time} draw, usually within about an hour.", { time })}
          </li>
          <li>
            <strong>{t("Draw:")}</strong> {name}, {weekday}, {longDate}
          </li>
        </ul>
      </Section>

      <Section id="won-heading" heading={t("Did Your Kerala Lottery Ticket Win? What to Check Next")} className="panel">
        <ul className="prose">
          <li>{t("Match the series letters and the full ticket number for the first, second and third prizes.")}</li>
          <li>
            {t(
              "For lower prizes, check the last digits shown in the official result, because many of them are decided by the last four digits of the ticket number.",
            )}
          </li>
          <li>{t("If your number is on the consolation list, look at the series letters too.")}</li>
          <li>{t("If your ticket matches any prize, do not hand it to anyone, and read the claim steps further down this page.")}</li>
          <li>{t("If nothing matches, the ticket is not a winner for this draw. Check the next draw's result on this page.")}</li>
        </ul>
      </Section>

      <Section id="live-heading" heading={t("Kerala Jackpot Live: {name} Draw Details for {weekday}, {date}", { name, weekday, date: longDate })}>
        <p>
          {t("Here is everything about today's draw in one place, so you do not have to search for the")}{" "}
          <strong>{t("Kerala jackpot live")}</strong> {t("update elsewhere.")}
        </p>
        <dl className="facts">
          <div>
            <dt>{t("Lottery name")}</dt>
            <dd>{lotteryName}</dd>
          </div>
          {todayCode ? (
            <div>
              <dt>{t("Series and code")}</dt>
              <dd>
                {todayCode} ({t("also written {code}", { code: todayCode.replace("-", ".") })})
              </dd>
            </div>
          ) : null}
          <div>
            <dt>{t("Date")}</dt>
            <dd>
              <time dateTime={today}>
                {numeric.replace(/\./g, "-")}, {numeric}, {longDate}
              </time>
            </dd>
          </div>
          <div>
            <dt>{t("Day")}</dt>
            <dd>{weekday}</dd>
          </div>
          <div>
            <dt>{t("Draw time")}</dt>
            <dd>{time} IST</dd>
          </div>
          <div>
            <dt>{t("Venue")}</dt>
            <dd>{t(VENUE)}</dd>
          </div>
          <div>
            <dt>{t("Ticket price")}</dt>
            <dd>{todayLottery.ticketPrice}</dd>
          </div>
          <div>
            <dt>{t("First prize (jackpot)")}</dt>
            <dd>{jackpot}</dd>
          </div>
          <div>
            <dt>{t("Conducted by")}</dt>
            <dd>{t("Kerala State Lotteries Department, Government of Kerala")}</dd>
          </div>
        </dl>
        <p>{t("The draw is held in public and is open to observers. This page is updated after the official result is published.")}</p>
      </Section>

      <Section id="structure-heading" heading={t("Kerala Lottery Jackpot Number and Prize Structure for {name}", { name })}>
        <p>
          {t("The")} <strong>{t("Kerala jackpot number")}</strong>{" "}
          {t(
            "is the winning ticket number of the first prize in a Kerala State Lottery draw. Each ticket has a series letter code followed by a number. For {lottery} the code is {series}, and your own ticket number follows it. The",
            { lottery: lotteryName, series: todayCode || todayLottery.code },
          )}{" "}
          <strong>{t("Kerala lottery jackpot number")}</strong>{" "}
          {t("is picked by a random draw, and the same draw also decides the consolation, second, third and lower prizes shown in the table above.")}
        </p>
        <p>
          {t(
            "The consolation prize usually goes to tickets that match the first prize number but carry a different series letter. Prize amounts differ between lotteries and can be revised, so read the official notification for the draw you are checking.",
          )}
        </p>
      </Section>

      <Section id="tv-heading" heading={t("Kerala Lottery Jackpot Result Today Live: TV Telecast on Malayalam Channels and Online")}>
        <p>
          {t(
            "Kerala draws are held in public, and over the years the department has made them available through TV and online channels. Which Malayalam TV channel or official online channel carries a draw can change, so confirm the current arrangement with the Kerala State Lotteries Department. Kerala Jackpot Result does not host or re-broadcast any live stream. We publish the",
          )}{" "}
          <strong>{t("Kerala jackpot live")}</strong>{" "}
          {t("result in text and table form once the official result is out, so you can use this page alongside the department's announcements.")}
        </p>
      </Section>

      <Section id="how-check-heading" heading={t("How to Check Kerala Jackpot Result Today")}>
        <ol>
          <li>{t("Note your ticket's lottery name, series code and full number, such as {name}.", { name })}</li>
          <li>
            {t("Open the result for the matching date on this page, or in the")} <Link href="/results">{t("archive")}</Link>.
          </li>
          <li>{t("Compare your number with the first prize, the consolation prize and every lower prize.")}</li>
          <li>{t("Confirm with the official Kerala State Lotteries Department result or the Government Gazette.")}</li>
          <li>{t("Keep the ticket safe and undamaged if you have won anything.")}</li>
        </ol>
        <p>
          {t("Use the archive to find any earlier")} <strong>{t("jackpot result Kerala")}</strong> {t("page by date. The")}{" "}
          <strong>{t("KL jackpot result today")}</strong> {t("is always at the top of this home page, and older draws are listed below it.")}
        </p>
      </Section>

      <Section id="claim-heading" heading={t("How to Claim a Kerala Lottery Jackpot Prize")}>
        <p>
          {t(
            "The rules below are the usual ones for Kerala State Lotteries. Check them with the department before you act, because they can change. They apply to any Kerala State Lottery prize, large or small, including the jackpot first prize.",
          )}
        </p>
        <ul>
          <li>
            <strong>{t("Claim window:")}</strong>{" "}
            {t("Prizes must be claimed within the period set by the department, usually 30 days from the draw date. Late claims are not accepted.")}
          </li>
          <li>
            <strong>{t("Smaller prizes:")}</strong> {t("Lower prizes can usually be claimed at an authorised lottery agent or shop in Kerala.")}
          </li>
          <li>
            <strong>{t("Larger prizes:")}</strong>{" "}
            {t(
              "Submit the original ticket with a claim form and identity proof such as Aadhaar, PAN and bank account details, at a bank or at the Kerala State Lotteries Department office.",
            )}
          </li>
          <li>
            <strong>{t("Deductions:")}</strong> {t("Income tax (TDS) and the agent's commission are deducted from the prize, as per current rules.")}
          </li>
          <li>
            <strong>{t("Keep your ticket safe:")}</strong> {t("Sign the back of the ticket, make copies, and never hand the original to a stranger.")}
          </li>
        </ul>
      </Section>

      <Section id="online-heading" heading={t("Kerala Jackpot Online Purchase: Is It Possible?")}>
        <p>
          {t("Many visitors search for")} <strong>{t("Kerala jackpot online purchase")}</strong>
          {". "}
          {t(
            "The honest answer is that the Kerala State Lotteries Department does not sell tickets online, and neither do we. Real Kerala lottery tickets are sold only through authorised agents and sellers in Kerala. Any website, app or social media account that offers to sell Kerala tickets online, promises \"sure win\" numbers, or asks you to pay to receive a prize is not official and may be a scam. Never share your bank details, OTPs or ticket photos with such sources.",
          )}
        </p>
      </Section>

      <Section id="weekly-heading" heading={t("Kerala Jackpot Lottery Weekly Schedule: Which Draw Is Today?")} className="sched">
        <p>
          {t("The")} <strong>{t("Kerala lottery jackpot today")}</strong>{" "}
          {t("depends on the weekday. Each day has one lottery with its own series code, and every draw has its own first prize, the jackpot.")}
        </p>
        <div className="sheet-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">{t("Day")}</th>
                <th scope="col">{t("Lottery name")}</th>
                <th scope="col">{t("Series code")}</th>
                <th scope="col">{t("Draw time")}</th>
              </tr>
            </thead>
            <tbody>
              {WEEKLY_LOTTERIES.map((lottery) => (
                <tr key={lottery.code} className={lottery.day === weekday && !todayLottery.isBumper ? "is-today" : undefined}>
                  <th scope="row">{t(lottery.day)}</th>
                  <td>
                    <Link href={lotteryPath(lottery.code)}>{t(lottery.name)}</Link>
                  </td>
                  <td>{lottery.code}</td>
                  <td>{formatDrawTime(DRAW_START_MINUTES)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          {t(
            "On festive occasions such as Onam, Vishu, Pooja and Christmas-New Year, Kerala also holds bumper lotteries with a much larger top prize.",
          )}{" "}
          <Link href="/schedule">{t("Full draw schedule")}</Link>
          {todayLottery.isBumper ? (
            <>
              {" "}
              {t("Today is a bumper day: the {lottery} is drawn at {time} and the weekly {weekly} lottery has no draw.", {
                lottery: lotteryName,
                time,
                weekly: t(getWeeklyLotteryForDate(today).name),
              })}
            </>
          ) : null}
        </p>
      </Section>

      <Section id="bumper-heading" heading={t("Kerala State Bumper Lotteries Seasonal Calendar")}>
        <p>
          {t(
            "Besides the seven weekly draws, the Kerala State Lotteries Department conducts six bumper lotteries every year, each linked to a festival or season. A bumper carries a much bigger first prize than a weekly lottery, a higher ticket price and its own series codes. The department announces each draw date through an official notification, and a bumper draw is sometimes postponed, so confirm the date before you check your ticket.",
          )}
        </p>
        <div className="sheet-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">{t("Bumper lottery")}</th>
                <th scope="col">{t("Season or festival")}</th>
                <th scope="col">{t("Usual draw period")}</th>
                <th scope="col">{t("Latest edition")}</th>
              </tr>
            </thead>
            <tbody>
              {BUMPERS.map(({ name: bumper, season, period, latest }) => (
                <tr key={bumper}>
                  <th scope="row">{t(bumper)}</th>
                  <td>{t(season)}</td>
                  <td>{t(period)}</td>
                  <td>{t(latest)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="legal-note">
          {t(
            "Prize amounts, ticket prices, series codes and draw dates change with every edition. Always read the department's notification for the bumper you hold.",
          )}{" "}
          <Link href="/bumper">{t("Bumper dates and results")}</Link>
        </p>
      </Section>

      <Section id="history-heading" heading={t("About the Kerala State Lottery: History, Establishment and Purpose")}>
        <p>
          {t(
            "The Kerala State Lotteries Department was set up on 1 September 1967 and sold its first ticket on 1 November 1967, the day of Kerala Piravi. It was the first lottery department established under a state government in India. The idea came from the then Finance Minister of Kerala, P. K. Kunju Sahib, in the E. M. S. Namboodiripad ministry. He saw lottery revenue as a source of non-tax income for the state and a steady livelihood for small sellers and agents. That first ticket cost ₹1 and carried a first prize of ₹50,000, and P. K. Seydu Mohammed was the founder director.",
          )}
        </p>
        <ul>
          <li>
            <strong>{t("Established:")}</strong> {t("1 September 1967, with the first ticket sold on 1 November 1967")}
          </li>
          <li>
            <strong>{t("Idea and founder:")}</strong> {t("Finance Minister P. K. Kunju Sahib")}
          </li>
          <li>
            <strong>{t("Headquarters:")}</strong> {t("Directorate of State Lotteries, Thiruvananthapuram")}
          </li>
          <li>
            <strong>{t("Administered by:")}</strong> {t("the Taxes Department, Government of Kerala (earlier under the Finance Department)")}
          </li>
          <li>
            <strong>{t("Governing rules:")}</strong> {t("the Kerala Paper Lotteries (Regulation) Rules, 2005")}
          </li>
          <li>
            <strong>{t("Draw schedule:")}</strong>{" "}
            {t("seven weekly lotteries and six bumper lotteries a year, drawn in public at Gorky Bhavan, Thiruvananthapuram")}
          </li>
          <li>
            <strong>{t("Welfare link:")}</strong>{" "}
            {t(
              "the net proceeds of the Karunya and Karunya Plus lotteries go to the Karunya Benevolent Fund, which helps patients who cannot afford treatment such as dialysis and cancer care",
            )}
          </li>
        </ul>
      </Section>

      <Section id="draw-works-heading" heading={t("How the Kerala State Lottery Draw Works")}>
        <p>
          {t(
            "The Kerala State Lotteries Department is run by the Government of Kerala and has operated lotteries for many years, with the proceeds going to state welfare schemes. Each draw has one top prize, the jackpot, and every Kerala State Lottery draw is listed on this site, from the weekly lotteries to the bumpers. Draws are public, supervised by officials, and results are published in the Kerala Government Gazette.",
          )}
        </p>
        <p>
          {t(
            "The first prize jackpot is decided by a random draw, so no method, \"lucky\" number, app or prediction can improve your chances. A lottery ticket is entertainment, not income. Spend only what you can afford, and tickets are for adults only.",
          )}
        </p>
      </Section>

      <Section id="about-us-heading" heading={t("About Kerala Jackpot Result: How We Publish Kerala Lottery Results")}>
        <p>
          {t(
            "Kerala Jackpot Result is an independent results website for people who have bought a Kerala State Lottery ticket and want to check it online. After every draw we copy the winning numbers from the official result of the Kerala State Lotteries Department and publish them in one table with the draw date, lottery name and series code. We also keep an archive of earlier draws and explain how to check a ticket and how to claim a prize. If you notice a mistake on any page, tell us through the",
          )}{" "}
          <Link href="/contact-us">{t("Contact page")}</Link> {t("and we will review it and correct it.")}
        </p>
      </Section>

      {archive.length > 0 ? (
        <Section id="archive-heading" heading={t("Kerala Jackpot Result Archive: Previous Results")}>
          <p>
            {t("Use the list below to find an earlier")} <strong>{t("Kerala lottery jackpot result")}</strong> {t("or")}{" "}
            <strong>{t("Kerala jackpot result")}</strong> {t("by date. Each line links to the")}{" "}
            <strong>{t("jackpot Kerala lottery result")}</strong> {t("of a past draw, with its date, day, lottery name and series code.")}
          </p>
          <ul>
            {archive.map((draw) => (
              <li key={`${draw.lottery_code}-${draw.draw_date}`}>
                <Link href={lotteryPath(draw.lottery_code, draw.draw_date)}>
                  {t("{date}, {weekday}: {lottery} {code} result", {
                    date: formatNumericDate(draw.draw_date).replace(/\./g, "-"),
                    weekday: formatWeekday(draw.draw_date),
                    lottery: t(getDrawTitle(draw)),
                    code: draw.draw_code,
                  })}
                </Link>
              </li>
            ))}
          </ul>
          <p>
            <Link href="/results">{t("All past jackpot results")}</Link>
          </p>
        </Section>
      ) : null}
    </>
  );
};

/** The closing disclaimer of the homepage. */
export const JackpotDisclaimer = () => (
  <Section id="disclaimer-heading" heading={t("Disclaimer")}>
    <p className="legal-note">
      {t(
        "KeralaJackpotResult.net is an independent information website. No government body, including the Kerala State Lotteries Department, runs, approves or sponsors this website. We do not sell lottery tickets, accept payments for lottery, or run any lottery or game. On this website, \"jackpot\" means only the first prize of a Kerala State Lottery draw. Results are published for information only and, although we try to be accurate, errors can occur. Always verify your numbers with the official Kerala Government Gazette or the department before claiming. Lottery participation is for adults only and may be restricted or prohibited by law in some places, and you should follow the laws where you live. Please use this information responsibly, and keep any spending on lottery tickets within what you can afford.",
      )}
    </p>
  </Section>
);

export default JackpotGuide;
