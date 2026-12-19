import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import Link from "@/components/Link";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { WEEKLY_LOTTERIES, getWeeklyLotteryForDate } from "@/lib/lotteries";
import { getPreDraws, type DatedDraw } from "@/lib/schedule";
import { lotteryPath, pageMetadata, site, webPageSchema } from "@/lib/site";
import { DRAW_START_MINUTES, formatDrawTime, getISTDate } from "@/lib/time";
import type { FaqItem } from "@/sites/config";

const PATH = "/lotteries";

const titles = () => ({
  title: t("Kerala weekly lotteries: draw days, first prize and results"),
  description: t(
    "The seven weekly Kerala lotteries, each with its draw day, first prize, ticket price and a link to its latest result. Today's and tomorrow's draws are marked.",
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
      q: t("How long do I have to claim a weekly lottery prize?"),
      a: t("Usually 30 days from the draw date. Confirm the current rules with the Kerala State Lotteries Department before you claim."),
    },
  ];
};

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ lang: string }>;
}

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  await initLocale(params);
  return pageMetadata({ ...titles(), path: PATH });
};

/** A weekly lottery drawn today or tomorrow: when, and which page has its countdown. */
interface DrawMark {
  label: string;
  date: string;
  startMinutes: number;
}

/**
 * The seven weekly lotteries only (bumpers have their own page, /bumper). The lotteries drawn
 * today and tomorrow are highlighted and link straight to that draw's page.
 */
const LotteriesPage = async ({ params }: PageProps) => {
  await initLocale(params);
  const today = getISTDate();
  // On a bumper day the weekly lottery is not drawn, so it is not marked.
  const days = await getPreDraws(today);
  const faq = buildFaq(days, today);
  const marks: Record<string, DrawMark> = Object.fromEntries(
    days
      .filter(({ isBumper }) => !isBumper)
      .map(({ lottery, date, startMinutes }) => [
        lottery.code,
        { label: date === today ? "Today" : "Tomorrow", date, startMinutes },
      ]),
  );
  return (
    <div className="wrap stack">
      <Breadcrumbs items={[{ label: t(site.nav.lotteries), path: PATH }]} />
      <header className="page-head">
        <h1>{t("Kerala weekly lotteries")}</h1>
        <p className="lead">
          {t("Choose a lottery to see its latest result and earlier draws. Bumper lotteries are on the")}{" "}
          <Link href="/bumper">{t("bumper page")}</Link>.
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
      <ul className="lottery-cards">
        {WEEKLY_LOTTERIES.map(({ code, name, nameMl, day, jackpot, ticketPrice }) => {
          const mark = marks[code];
          return (
            <li key={code} className={mark ? "is-next" : undefined}>
              <Link href={mark ? lotteryPath(code, mark.date) : lotteryPath(code)}>
                {mark ? <span className="lc-tag">{t(mark.label)}</span> : null}
                <span className="lc-name">{t(name)}</span>
                {/* The Malayalam name under the English one. */}
                <span className="lc-ml" lang="ml">
                  {nameMl}
                </span>
                <span className="lc-meta">
                  {t("{day}, first prize {jackpot}, ticket {price}", { day, jackpot, price: ticketPrice })}
                </span>
                {mark ? (
                  <span className="lc-next">
                    {t("{label}, {date} at {time}", {
                      label: t(mark.label),
                      date: formatDate(mark.date),
                      time: formatDrawTime(mark.startMinutes),
                    })}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
      <Faq heading={t("Kerala weekly lottery questions")} items={faq} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            webPageSchema({ path: PATH, ...titles(), date: today })["@graph"][0],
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
  );
};

export default LotteriesPage;
