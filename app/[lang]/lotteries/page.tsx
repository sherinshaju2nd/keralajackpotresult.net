import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import ScreenTabs from "@/components/ScreenTabs";
import Link from "@/components/Link";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { getBumperSummaries, getRecentSummaries, hasFirstPrize } from "@/lib/draws";
import { BUMPER_LOTTERIES, WEEKLY_LOTTERIES, getWeeklyLotteryForDate } from "@/lib/lotteries";
import { WEEKLY_PAGES } from "@/lib/lotteryPages";
import { getPreDraws, getUpcomingBumpers, type DatedDraw } from "@/lib/schedule";
import { absoluteUrl, lotteryPath, pageMetadata, site, webPageSchema } from "@/lib/site";
import { DRAW_START_MINUTES, formatDrawTime, formatNumericDate, getISTDate } from "@/lib/time";
import type { FaqItem } from "@/sites/config";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";
import { screenTab } from "@/lib/screenTabs";

const PATH = "/lotteries";

const titles = () => ({
  title: t("Kerala lotteries: weekly and bumper draws with latest results"),
  description: t(
    "All Kerala State lotteries: the seven weekly draws and six bumpers, each with its draw day, latest first prize ticket, main prizes, ticket price and a link to its full result.",
  ),
});

/** "Karunya is drawn today, Saturday 19 December 2026, at 3:00 PM." or the bumper drawn in its place. */
const describeDay = ({ lottery, date, startMinutes, isBumper }: DatedDraw, when: string): string =>
  t(
    isBumper
      ? "{when} ({weekday}, {date}) the {lottery} is drawn at {time}, in place of the weekly lottery. First prize {jackpot}."
      : "{when} ({weekday}, {date}) the {lottery} lottery is drawn at {time}. First prize {jackpot}, ticket {price}.",
    {
      when,
      weekday: formatWeekday(date),
      date: formatDate(date),
      lottery: lottery.name,
      time: formatDrawTime(startMinutes),
      jackpot: lottery.jackpot,
      price: lottery.ticketPrice,
    },
  );

/**
 * Questions people ask about the weekly lotteries, answered from the catalog and today's schedule.
 * "Jackpot" only ever means a draw's first prize here, never the name of a lottery.
 */
const buildFaq = (days: DatedDraw[], today: string): FaqItem[] => {
  const todayDraw = days.find(({ date }) => date === today);
  const tomorrowDraw = days.find(({ date }) => date > today);
  const time = formatDrawTime(DRAW_START_MINUTES);
  return [
    ...(todayDraw ? [{ q: t("Which Kerala lottery is drawn today?"), a: describeDay(todayDraw, t("Today")) }] : []),
    ...(tomorrowDraw ? [{ q: t("Which Kerala lottery is drawn tomorrow?"), a: describeDay(tomorrowDraw, t("Tomorrow")) }] : []),
    {
      q: t("How many weekly lotteries does Kerala have?"),
      a: t("Seven, one for each day: {list}.", {
        list: WEEKLY_LOTTERIES.map(({ name, day, code }) => `${t(day)} ${t(name)} (${code})`).join(", "),
      }),
    },
    {
      q: t("What time is the Kerala weekly lottery draw?"),
      a: t(
        "Every weekly draw starts at {time} Indian time at Gorky Bhavan, Thiruvananthapuram. The first prize (the jackpot) is announced first, and the complete result is normally out within about an hour.",
        { time },
      ),
    },
    {
      q: t("How much is the first prize of a Kerala weekly lottery?"),
      a: t(
        "Each of the seven weekly lotteries has a first prize of ₹1 crore. Tickets with the same six digits in another series win the consolation prize, and the lower prizes go down to four-digit numbers that apply to every series.",
      ),
    },
    {
      q: t("What is the ticket price of Kerala weekly lotteries?"),
      a: t("{price} for every weekly lottery. Prices are set by the Kerala State Lotteries Department and can change.", {
        price: WEEKLY_LOTTERIES[0]?.ticketPrice ?? "₹50",
      }),
    },
    {
      q: t("Can I buy Kerala lottery tickets online?"),
      a: t(
        "No. The Kerala State Lotteries Department does not sell tickets online, and neither does this website. Real tickets are sold only through authorised agents and sellers in Kerala.",
      ),
    },
    {
      q: t("What is the deadline to claim a weekly lottery prize?"),
      a: t("Usually 30 days from the draw date. Confirm the current rules with the Kerala State Lotteries Department before you claim."),
    },
  ];
};

export const revalidate = 86400;

interface PageProps {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.listing);
  await initLocale(params);
  return pageMetadata({ ...titles(), path: PATH });
};

/** A weekly lottery drawn today or tomorrow: when, and which page has its countdown. */
interface DrawMark {
  label: string;
  date: string;
  startMinutes: number;
}

/** "₹25,00,000" → "₹25 lakh", "₹1,00,00,000 (1 Crore)" → "₹1 crore". Anything else is returned as it is. */
const shortAmount = (amount: string): string => {
  const crore = amount.match(/([\d.]+)\s*crore/i);
  const rupees = crore ? Number(crore[1]) * 10_000_000 : Number(amount.replace(/\(.*\)/, "").replace(/[^\d]/g, ""));
  if (!Number.isFinite(rupees) || rupees <= 0) return amount;
  if (rupees >= 10_000_000) return `₹${rupees / 10_000_000} crore`;
  if (rupees >= 100_000) return `₹${rupees / 100_000} lakh`;
  return `₹${new Intl.NumberFormat("en-IN").format(rupees)}`;
};

/** Amount of a prize in a lottery's page brief ("2nd prize" → "₹25,00,000"). */
const briefAmount = (code: string, prize: string): string =>
  WEEKLY_PAGES[code]?.structure.find(([label]) => label.startsWith(prize))?.[1] ?? "";

const dashed = (date: string): string => formatNumericDate(date).replace(/\./g, "-");

/** Tabs of this screen on phones. The first one holds every section the others do not name. */
const TABS = [
  screenTab("weekly", t("Weekly")),
  screenTab("bumper", t("Bumper"), ["bumper-list-heading"]),
  screenTab("questions", t("Questions"), ["faq-heading"]),
];

/**
 * Every Kerala lottery in one place: the seven weekly lotteries, starting with today's, then the
 * six bumpers. Each card is a summary that sends the reader to the lottery's own page, which
 * holds the full prize table, claim steps and FAQ.
 */
const LotteriesPage = async ({ params }: PageProps) => {
  setCacheFloor(CACHE_FLOOR.listing);
  await initLocale(params);
  const today = getISTDate();
  // On a bumper day the weekly lottery is not drawn, so it is not marked.
  const [days, recent, bumperDraws, upcomingBumpers] = await Promise.all([
    getPreDraws(today),
    getRecentSummaries(21),
    getBumperSummaries(),
    getUpcomingBumpers(today),
  ]);
  const faq = buildFaq(days, today);
  const marks: Record<string, DrawMark> = Object.fromEntries(
    days
      .filter(({ isBumper }) => !isBumper)
      .map(({ lottery, date, startMinutes }) => [
        lottery.code,
        { label: date === today ? "Today" : "Tomorrow", date, startMinutes },
      ]),
  );
  // The week starts with today's lottery, so the next draws come first.
  const startIndex = WEEKLY_LOTTERIES.findIndex(({ code }) => code === getWeeklyLotteryForDate(today).code);
  const weekly = [...WEEKLY_LOTTERIES.slice(startIndex), ...WEEKLY_LOTTERIES.slice(0, startIndex)];
  const latestOf = (code: string) => recent.find((draw) => draw.lottery_code === code && hasFirstPrize(draw));
  const lastBumper = (code: string) => bumperDraws.find((draw) => draw.lottery_code === code);
  const nextBumper = (code: string) => upcomingBumpers.find(({ lottery }) => lottery.code === code);
  const time = formatDrawTime(DRAW_START_MINUTES);

  return (
    <ScreenTabs label={t("Parts of this page")} tabs={TABS}>
    <div className="wrap stack lotteries-page">
      <Breadcrumbs items={[{ label: t(site.nav.lotteries), path: PATH }]} />
      <header className="page-head">
        <h1>{t("Kerala lotteries: every draw and its latest result")}</h1>
        <p className="lead">
          {t(
            "Seven weekly lotteries, one for each day at {time}, and six bumper lotteries a year. Each card shows the latest first prize ticket and the main prizes. Open a lottery for its full result, earlier draws and claim steps.",
            { time },
          )}
        </p>
      </header>

      {days
        .filter(({ isBumper }) => isBumper)
        .map(({ lottery, date, startMinutes }) => (
          <p key={date} className="alert">
            {t("{when}, {date}, is a bumper day: the {lottery} is drawn at {time} and the weekly {weekly} lottery has no draw.", {
              when: date === today ? t("Today") : t("Tomorrow"),
              date: formatDate(date),
              lottery: lottery.name,
              time: formatDrawTime(startMinutes),
              weekly: getWeeklyLotteryForDate(date).name,
            })}{" "}
            <Link href={lotteryPath(lottery.code, date)}>{t("{lottery} draw details", { lottery: lottery.name })}</Link>
          </p>
        ))}

      <section aria-labelledby="weekly-heading">
        <h2 id="weekly-heading">{t("Weekly lotteries")}</h2>
        <ul className="lot-grid">
          {weekly.map(({ code, name, nameMl, day, jackpot, ticketPrice }) => {
            const mark = marks[code];
            const latest = latestOf(code);
            return (
              <li key={code} className={`lot-card${mark ? " is-next" : ""}`}>
                <div className="lot-top">
                  <span className="lot-code" title={t("Series code")}>
                    {code}
                  </span>
                  {mark ? <span className="lc-tag">{t(mark.label)}</span> : null}
                </div>
                <h3 className="lot-name">
                  <Link href={lotteryPath(code)}>{t(name)}</Link>
                </h3>
                <p className="lot-ml" lang="ml">
                  {nameMl}
                </p>
                <p className="lot-when">
                  {mark
                    ? t("{label}, {date} at {time}", { label: t(mark.label), date: formatDate(mark.date), time: formatDrawTime(mark.startMinutes) })
                    : t("Every {day} at {time}", { day, time })}
                </p>
                <div className="lot-latest">
                  {latest ? (
                    <>
                      <span className="lot-latest-label">
                        {t("Last first prize: {code}, {date}", { code: latest.draw_code, date: dashed(latest.draw_date) })}
                      </span>
                      <span className="lot-ticket">{latest.first.ticket}</span>
                    </>
                  ) : (
                    <span className="lot-latest-label">{t("No result published here yet.")}</span>
                  )}
                </div>
                <dl className="lot-prizes">
                  <div>
                    <dt>{t("1st prize")}</dt>
                    <dd>{shortAmount(jackpot)}</dd>
                  </div>
                  <div>
                    <dt>{t("2nd prize")}</dt>
                    <dd>{shortAmount(briefAmount(code, "2nd"))}</dd>
                  </div>
                  <div>
                    <dt>{t("3rd prize")}</dt>
                    <dd>{shortAmount(briefAmount(code, "3rd"))}</dd>
                  </div>
                  <div>
                    <dt>{t("Ticket")}</dt>
                    <dd>{ticketPrice}</dd>
                  </div>
                </dl>
                <p className="lot-actions">
                  <Link className="lot-primary" href={lotteryPath(code)}>
                    {t("View {lottery} result", { lottery: name })}
                  </Link>
                  {mark ? (
                    <Link className="lot-secondary" href={lotteryPath(code, mark.date)}>
                      {t("Draw details and countdown")}
                    </Link>
                  ) : null}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="bumper-list-heading">
        <h2 id="bumper-list-heading">{t("Bumper lotteries")}</h2>
        <p>
          {t("Six bumpers a year, each tied to a festival or season, with a much larger first prize than a weekly draw.")}{" "}
          <Link href="/bumper">{t("Bumper dates and results")}</Link>
        </p>
        <ul className="lot-grid lot-grid-bumper">
          {BUMPER_LOTTERIES.map(({ code, name, nameMl, day, jackpot, ticketPrice }) => {
            const next = nextBumper(code);
            const last = lastBumper(code);
            return (
              <li key={code} className={`lot-card lot-bumper${next ? " is-next" : ""}`}>
                <div className="lot-top">
                  <span className="lot-code">{t("Bumper")}</span>
                  {next ? <span className="lc-tag">{t("Next draw")}</span> : null}
                </div>
                <h3 className="lot-name">
                  <Link href={lotteryPath(code)}>{t(name)}</Link>
                </h3>
                <p className="lot-ml" lang="ml">
                  {nameMl}
                </p>
                <p className="lot-when">
                  {next
                    ? t("{date} at {time}", { date: formatDate(next.date), time: formatDrawTime(next.startMinutes) })
                    : t("Usually drawn in {month}", { month: day })}
                </p>
                <div className="lot-latest">
                  {last ? (
                    <>
                      <span className="lot-latest-label">
                        {t("Last first prize: {code}, {date}", { code: last.draw_code, date: dashed(last.draw_date) })}
                      </span>
                      <span className="lot-ticket">{hasFirstPrize(last) ? last.first.ticket : "–"}</span>
                    </>
                  ) : (
                    <span className="lot-latest-label">{t("No result published here yet.")}</span>
                  )}
                </div>
                <dl className="lot-prizes">
                  <div>
                    <dt>{t("1st prize")}</dt>
                    <dd>{shortAmount(jackpot)}</dd>
                  </div>
                  <div>
                    <dt>{t("Ticket")}</dt>
                    <dd>{ticketPrice}</dd>
                  </div>
                </dl>
                <p className="lot-actions">
                  <Link className="lot-primary" href={lotteryPath(code)}>
                    {t("View {lottery} result", { lottery: name })}
                  </Link>
                </p>
              </li>
            );
          })}
        </ul>
        <p className="legal-note">
          {t(
            "Prize amounts are the ones listed in recent draws and the latest bumper editions, before tax and agent commission. The department can revise them, so check the notification of the draw you hold.",
          )}
        </p>
      </section>

      <Faq heading={t("Kerala weekly lottery questions")} items={faq} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            webPageSchema({ path: PATH, ...titles(), date: today })["@graph"][0],
            {
              "@type": "ItemList",
              name: t("Kerala State lotteries"),
              itemListElement: [...weekly, ...BUMPER_LOTTERIES].map(({ code, name }, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: t(name),
                url: absoluteUrl(lotteryPath(code)),
              })),
            },
            {
              "@type": "FAQPage",
              mainEntity: faq.map(({ q, a }) => ({
                "@type": "Question",
                name: q,
                acceptedAnswer: { "@type": "Answer", text: a },
              })),
            },
          ],
        }}
      />
    </div>
    </ScreenTabs>
  );
};

export default LotteriesPage;
