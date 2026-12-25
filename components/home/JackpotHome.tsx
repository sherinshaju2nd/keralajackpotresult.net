import { PrizeTiers } from "@/components/DrawResult";
import NextBumper from "@/components/NextBumper";
import { latestDraws, type HomeData } from "@/lib/home";
import { t } from "@/lib/i18n/t";
import { FullResultLink, HomeFaq, NoResults } from "./blocks";
import JackpotGuide, { JackpotDisclaimer, JackpotIntro } from "./JackpotGuide";
import HomeBanner from "./HomeBanner";
import RecentDraws from "./RecentDraws";
import TodayPanel from "./TodayPanel";

/**
 * Jackpot site: only today's draw. Before its first prize is out, today's draw with a timer (or the live /
 * awaited / postponed notice); after it, today's result. Earlier draws are cards without numbers.
 * Phones show only the draw cards (the "wide-only" parts are hidden); a card opens its result page.
 */
const JackpotHome = ({ data }: { data: HomeData }) => {
  const { todayDraw } = data;
  return (
    <>
      <HomeBanner data={data}>
        <h1>{t("Kerala Jackpot Result Today")}</h1>
      </HomeBanner>
      <div className="screens">
      <div className="wrap stack">
        <TodayPanel data={data} />
        {data.recent.length === 0 ? <NoResults data={data} /> : null}
        <NextBumper bumper={data.nextBumper} />
        {/* The lower prizes of today's ticket come straight after it. */}
        {todayDraw ? (
          <section className="wide-only" aria-labelledby="tiers-heading">
            <h2 id="tiers-heading">{t("Other prizes in today's draw")}</h2>
            <PrizeTiers draw={todayDraw} tools={false} />
            <p>
              <FullResultLink draw={todayDraw} />
            </p>
          </section>
        ) : null}
        <RecentDraws draws={latestDraws(data).slice(0, 8)} heading={t("Recent draws")} />
        <JackpotIntro data={data} />
        <JackpotGuide data={data} />
        <HomeFaq data={data} />
        <JackpotDisclaimer />
      </div>
      </div>
    </>
  );
};

export default JackpotHome;
