import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Faq from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import ScreenTabs from "@/components/ScreenTabs";
import Link from "@/components/Link";
import Countdown from "@/components/Countdown";
import ResultList from "@/components/ResultList";
import { getBumperSummaries, hasFirstPrize } from "@/lib/draws";
import { formatDate, formatWeekday } from "@/lib/i18n/format";
import { initLocale } from "@/lib/i18n/locale";
import { t } from "@/lib/i18n/t";
import { BUMPER_LOTTERIES } from "@/lib/lotteries";
import { getDayDraw, getUpcomingBumpers, type DatedDraw } from "@/lib/schedule";
import { fillTemplate, lotteryPath, pageMetadata, site, webPageSchema } from "@/lib/site";
import { BUMPER_START_MINUTES, formatDrawTime, getISTDate } from "@/lib/time";
import type { FaqItem } from "@/sites/config";
import { screenTab } from "@/lib/screenTabs";

export const revalidate = 86400;

const PATH = "/bumper";

interface PageProps {
  params: Promise<{ lang: string }>;
}

/** The year in the title follows the next announced bumper (a February draw is next year's). */
const titles = (nextDate?: string) => {
  const values = { year: (nextDate ?? getISTDate()).slice(0, 4) };
  return {
    title: fillTemplate(site.seo.bumperTitle, values),
    description: fillTemplate(site.seo.bumperDescription, values),
  };
};

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  await initLocale(params);
  const [next] = await getUpcomingBumpers(getISTDate());
  return pageMetadata({ ...titles(next?.date), path: PATH, absoluteTitle: true });
};

/** Tabs of this screen on phones. The first one holds every section the others do not name. */
const TABS = [
  screenTab("dates", t("Dates")),
  screenTab("results", t("Results"), ["results-heading"]),
  screenTab("questions", t("Questions"), ["faq-heading"]),
];

const BumperPage = async ({ params }: PageProps) => {
  await initLocale(params);
  const today = getISTDate();
  const [later, results, todayDraw] = await Promise.all([getUpcomingBumpers(today), getBumperSummaries(), getDayDraw(today)]);
  // On a bumper's draw day that bumper stays the featured one all day (countdown, then live).
  const upcoming: DatedDraw[] = todayDraw.isBumper ? [{ date: today, ...todayDraw }, ...later] : later;
  const next = upcoming[0] ?? null;
  const { title, description } = titles(next?.date);
  const biggest = BUMPER_LOTTERIES.find(({ code }) => code === "TH") ?? BUMPER_LOTTERIES[0];
  const startTime = formatDrawTime(BUMPER_START_MINUTES);

  const faq: FaqItem[] = [
    {
      q: t("When is the next Kerala bumper lottery draw?"),
      a: next
        ? t(
            "The next announced bumper is the {lottery}, drawn on {date} at {time}. First prize {jackpot}, ticket price {price}.",
            {
              lottery: next.lottery.name,
              date: formatDate(next.date),
              time: formatDrawTime(next.startMinutes),
              jackpot: next.lottery.jackpot,
              price: next.lottery.ticketPrice,
            },
          )
        : t("No bumper draw date is announced at the moment. The date is added here as soon as the department publishes it."),
    },
    {
      q: t("How many bumper lotteries does Kerala have in a year?"),
      a: t("There are six bumpers each year: {list}.", { list: BUMPER_LOTTERIES.map(({ name }) => t(name)).join(", ") }),
    },
    {
      q: t("What is the ticket price of Kerala bumper lotteries?"),
      a: t("{list}. Prices can change with each year's edition.", {
        list: BUMPER_LOTTERIES.map(({ name, ticketPrice }) => `${t(name)} ${ticketPrice}`).join(", "),
      }),
    },
    {
      q: t("Which Kerala bumper lottery has the biggest first prize?"),
      a: t("The {lottery}, with a first prize of {jackpot}.", { lottery: biggest.name, jackpot: biggest.jackpot }),
    },
    {
      q: t("What time are Kerala bumper lottery results announced?"),
      a: t(
        "Bumper draws start at {time} Indian time at Gorky Bhavan, Thiruvananthapuram. On a bumper day the bumper is drawn in place of that day's weekly lottery.",
        { time: startTime },
      ),
    },
  ];

  return (
    <ScreenTabs label={t("Parts of this page")} tabs={TABS}>
    <>
      <section className="bumper-hero" aria-labelledby="bumper-title">
        <div className="wrap">
          <Breadcrumbs items={[{ label: t("Bumper lotteries"), path: PATH }]} />
          <p className="bh-eyebrow">{t("Kerala State bumper lotteries")}</p>
          <h1 id="bumper-title">{title.split(/ – |: /)[0]}</h1>
          <p className="bh-lead">
            {t(
              "Kerala runs six bumper lotteries a year. This page lists the next draw date, first prize and ticket price of each one, with every bumper result published here.",
            )}
          </p>

          {next ? (
            <article className="bh-feature" aria-labelledby="next-bumper-name">
              <div className="bh-main">
                <span className="bh-tag">{t("Next bumper draw")}</span>
                <h2 id="next-bumper-name">{t(next.lottery.name)}</h2>
                <p className="bh-prize-label">{t("First prize")}</p>
                <p className="bh-prize">{t(next.lottery.jackpot)}</p>
                <dl className="bh-facts">
                  <div>
                    <dt>{t("Draw date")}</dt>
                    <dd>
                      <time dateTime={next.date}>
                        {formatWeekday(next.date)}, {formatDate(next.date)}
                      </time>
                    </dd>
                  </div>
                  <div>
                    <dt>{t("Draw time")}</dt>
                    <dd>{formatDrawTime(next.startMinutes)} IST</dd>
                  </div>
                  <div>
                    <dt>{t("Ticket price")}</dt>
                    <dd>{next.lottery.ticketPrice}</dd>
                  </div>
                </dl>
              </div>
              <div className="bh-clock">
                <p className="bh-clock-label">{t("Draw starts in")}</p>
                <Countdown date={next.date} startMinutes={next.startMinutes} />
                <Link className="bh-cta" href={lotteryPath(next.lottery.code, next.date)}>
                  {t("{lottery} draw details", { lottery: next.lottery.name })}
                </Link>
              </div>
            </article>
          ) : (
            <p className="bh-none">{t("No bumper draw date is announced at the moment. The date is added here as soon as the department publishes it.")}</p>
          )}
        </div>
      </section>

      <div className="wrap stack">
        <section aria-labelledby="list-heading">
          <h2 id="list-heading">{t("Kerala bumper lottery dates and ticket price list")}</h2>
          <p className="lead">{t("All six bumpers of the year, with the first prize, the ticket price, the next draw date once it is announced and the last winning ticket.")}</p>
          <ul className="bumper-grid">
            {BUMPER_LOTTERIES.map(({ code, name, day, jackpot, ticketPrice }) => {
              const announced = upcoming.find(({ lottery }) => lottery.code === code);
              const last = results.find((draw) => draw.lottery_code === code && hasFirstPrize(draw));
              const isNext = next?.lottery.code === code;
              return (
                <li key={code} className={isNext ? "bumper-card is-next" : "bumper-card"}>
                  {isNext ? <span className="bc-ribbon">{t("Next bumper")}</span> : null}
                  <p className="bc-season">{t(day)}</p>
                  <h3 className="bc-name">
                    <Link href={lotteryPath(code)}>{t(name)}</Link>
                  </h3>
                  <p className="bc-prize">
                    <span>{t("First prize")}</span>
                    {t(jackpot)}
                  </p>
                  <dl className="bc-facts">
                    <div>
                      <dt>{t("Ticket price")}</dt>
                      <dd>{ticketPrice}</dd>
                    </div>
                    <div>
                      <dt>{t("Next draw")}</dt>
                      <dd>
                        {announced ? (
                          <Link href={lotteryPath(code, announced.date)}>{formatDate(announced.date)}</Link>
                        ) : (
                          t("Not announced yet")
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt>{t("Last result")}</dt>
                      <dd>
                        {last ? (
                          <Link href={lotteryPath(code, last.draw_date)}>
                            {last.draw_code}: {last.first.ticket}
                          </Link>
                        ) : (
                          "–"
                        )}
                      </dd>
                    </div>
                  </dl>
                </li>
              );
            })}
          </ul>
        </section>

      <section aria-labelledby="results-heading">
        <h2 id="results-heading">{t("Kerala bumper lottery result chart")}</h2>
        <ResultList draws={results} emptyText={t("No bumper result has been published here yet.")} />
      </section>

      <Faq heading={t("Kerala bumper lottery questions")} items={faq} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            webPageSchema({ path: PATH, title, description, date: today })["@graph"][0],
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
    </>
    </ScreenTabs>
  );
};

export default BumperPage;
