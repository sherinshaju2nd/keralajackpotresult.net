import Icon from "@/components/Icon";
import Link from "@/components/Link";
import ResultList from "@/components/ResultList";
import type { Draw } from "@/lib/draws";
import { t } from "@/lib/i18n/t";

/** The latest draws as cards on the homepage, without their numbers, and a way to all of them. */
const RecentDraws = ({ draws, heading }: { draws: Draw[]; heading: string }) => (
  <section className="recent-draws" aria-labelledby="recent-heading">
    <div className="sec-head">
      <h2 id="recent-heading">{heading}</h2>
      <Link className="sec-more" href="/results">
        {t("See all")} <Icon name="arrow" />
      </Link>
    </div>
    <ResultList draws={draws} markNewest showTicket={false} />
  </section>
);

export default RecentDraws;
