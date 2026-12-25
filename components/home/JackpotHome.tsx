import { FirstPrize, PrizeTiers } from "@/components/DrawResult";
import NextBumper from "@/components/NextBumper";
import ResultList from "@/components/ResultList";
import ScreenTabs from "@/components/ScreenTabs";
import type { HomeData } from "@/lib/home";
import { formatWeekday } from "@/lib/i18n/format";
import { t } from "@/lib/i18n/t";
import { addDays, formatNumericDate } from "@/lib/time";
import { DrawLine, FullResultLink, HomeFaq, NoResults, TodayDrawCard, TodayStatus } from "./blocks";
import JackpotGuide, { JackpotDisclaimer, JackpotIntro } from "./JackpotGuide";
import { screenTab } from "@/lib/screenTabs";

/**
 * "Kerala Jackpot Result Today 19-12-2026 (Saturday): Karunya KR-780 Lottery Jackpot Result".
 * The date and the draw code are kept on one line each so they never break at their hyphen.
 */
const HomeHeading = ({ data: { today, todayLottery, todayCode } }: { data: HomeData }) => (
  <h1>
    {t("Kerala Jackpot Result Today")} <span className="nowrap">{formatNumericDate(today).replace(/\./g, "-")}</span> (
    {formatWeekday(today)}): {t(todayLottery.name)} <span className="nowrap">{todayCode}</span>{" "}
    {t("Lottery Jackpot Result")}
  </h1>
);

/** Tabs of this screen on phones. The first one holds every section the others do not name. */
const TABS = [
  screenTab("result", t("Result")),
  screenTab("draw", t("Details"), ["today-result-heading", "official-heading", "live-heading", "structure-heading", "tv-heading"], ["[aria-label=\"About this page\"]"]),
  screenTab("recent", t("Recent"), ["recent-heading", "archive-heading"]),
  screenTab("guide", t("Guide"), ["won-heading", "how-check-heading", "claim-heading", "online-heading", "weekly-heading", "bumper-heading", "history-heading", "draw-works-heading", "about-us-heading", "faq-heading", "disclaimer-heading"]),
];

/**
 * Jackpot site. The banner is always about today:
 * - before today's first prize is out: today's draw with a large timer (or the live / awaited /
 *   postponed notice), then yesterday's result as a ticket stub, clearly labelled;
 * - once it is out: today's first prize ticket and the live / complete status.
 * The other prizes of the ticket in the banner follow straight after it, then the guide.
 */
const JackpotHome = ({ data }: { data: HomeData }) => {
  const { today, todayDraw } = data;
  // Before the start time the last result is "featured"; from the start time it is "previous".
  const last = todayDraw ? null : (data.featured ?? data.previous);
  const shown = todayDraw ?? last;
  const lastLabel = last?.draw_date === addDays(today, -1) ? "Yesterday's result" : "Last result";
  return (
    <ScreenTabs label={t("Parts of this page")} tabs={TABS}>
    <>
      <section className="hero">
        <div className="wrap">
          <HomeHeading data={data} />
          {todayDraw ? (
            <>
              <DrawLine draw={todayDraw} />
              <FirstPrize draw={todayDraw} />
              <TodayStatus data={data} />
            </>
          ) : (
            <>
              <TodayDrawCard data={data} />
              {last ? (
                <div className="last-result">
                  <p className="last-label">
                    <span>{t(lastLabel)}</span>
                  </p>
                  <DrawLine draw={last} />
                  <FirstPrize draw={last} />
                </div>
              ) : data.awaiting ? null : (
                <NoResults data={data} />
              )}
            </>
          )}
          <NextBumper bumper={data.nextBumper} />
        </div>
      </section>
      <div className="wrap stack">
        {/* The lower prizes of the ticket in the banner come straight after it. */}
        {shown ? (
          <section aria-labelledby="tiers-heading">
            <h2 id="tiers-heading">
              {todayDraw
                ? t("Other prizes in today's draw")
                : t(last?.draw_date === addDays(today, -1) ? "Other prizes in yesterday's draw" : "Other prizes in the last draw")}
            </h2>
            <PrizeTiers draw={shown} />
            <p>
              <FullResultLink draw={shown} />
            </p>
          </section>
        ) : null}
        <JackpotIntro data={data} />
        <JackpotGuide data={data} />
        <section aria-labelledby="recent-heading">
          <h2 id="recent-heading">{t("Recent jackpot numbers")}</h2>
          <ResultList draws={data.recent.slice(0, 10)} />
        </section>
        <HomeFaq data={data} />
        <JackpotDisclaimer />
      </div>
    </>
    </ScreenTabs>
  );
};

export default JackpotHome;
