import Link from "./Link";
import { getDrawTitle, type Draw } from "@/lib/draws";
import { formatDate } from "@/lib/i18n/format";
import { t, tCount } from "@/lib/i18n/t";
import { findTicketMatches, parseTicketInput } from "@/lib/prizes";
import { lotteryPath } from "@/lib/site";

/** Result of a batch check: one row for each number, winners first. */
const BatchOutcome = ({ numbers, draws }: { numbers: string[]; draws: Draw[] }) => {
  const rows = numbers
    .map((number) => ({ number, matches: findTicketMatches(parseTicketInput(number), draws) }))
    .sort((a, b) => Number(b.matches.length > 0) - Number(a.matches.length > 0));
  const winners = rows.filter(({ matches }) => matches.length > 0).length;
  return (
    <section className="outcome" aria-labelledby="outcome-heading">
      <h2 id="outcome-heading">
        {t("{won} of {total} with a possible prize", {
          won: winners,
          total: tCount(numbers.length, "{count} number", "{count} numbers"),
        })}
      </h2>
      <ul className="batch-list">
        {rows.map(({ number, matches }) => (
          <li key={number} data-won={matches.length > 0}>
            <span className="batch-number">{number}</span>
            {matches.length === 0 ? (
              <span className="batch-none">{t("No prize")}</span>
            ) : (
              <ul>
                {matches.map(({ draw, tier, matchedTicket, seriesUnchecked }) => (
                  <li key={`${draw.lottery_code}-${draw.draw_date}-${tier.key}-${matchedTicket}`}>
                    <strong>
                      {t(tier.label)} {tier.amount}
                    </strong>{" "}
                    <Link href={lotteryPath(draw.lottery_code, draw.draw_date)}>
                      {t(getDrawTitle(draw))} {draw.draw_code}, {formatDate(draw.draw_date)}
                    </Link>
                    {seriesUnchecked ? ` ${t("(check the series letters too)")}` : null}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default BatchOutcome;
