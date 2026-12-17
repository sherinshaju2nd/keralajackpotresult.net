import { FirstPrize, PrizeTiers } from "@/components/DrawResult";
import NextBumper from "@/components/NextBumper";
import ResultList from "@/components/ResultList";
import TicketForm from "@/components/TicketForm";
import type { HomeData } from "@/lib/home";
import { t } from "@/lib/i18n/t";
import { site } from "@/lib/site";
import { AboutBlock, DrawLine, HomeFaq, NoResults, TodayStatus, PreviousResult } from "./blocks";

/** Jackpot site: the first prize ticket is the hero, printed like a ticket stub. */
const JackpotHome = ({ data }: { data: HomeData }) => (
  <>
    <section className="hero">
      <div className="wrap">
        <h1>{t(site.home.heading)}</h1>
        {data.featured ? (
          <>
            <DrawLine draw={data.featured} />
            <FirstPrize draw={data.featured} />
          </>
        ) : (
          <NoResults data={data} />
        )}
        <TodayStatus data={data} />
        <NextBumper bumper={data.nextBumper} />
      </div>
    </section>
    <div className="wrap stack">
      <p className="lead">{t(site.home.lead)}</p>
      {data.featured && (
        <section aria-labelledby="tiers-heading">
          <h2 id="tiers-heading">{t("Other prizes in this draw")}</h2>
          <PrizeTiers draw={data.featured} />
        </section>
      )}
      <section aria-labelledby="recent-heading">
        <h2 id="recent-heading">{t("Recent jackpot numbers")}</h2>
        <ResultList draws={data.recent.slice(0, 10)} />
      </section>
      <section className="panel" aria-labelledby="check-heading">
        <h2 id="check-heading">{t("Check your own ticket")}</h2>
        <TicketForm />
      </section>
      <PreviousResult data={data} />
      <AboutBlock />
      <HomeFaq />
    </div>
  </>
);

export default JackpotHome;
