import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import Link from "@/components/Link";
import BatchOutcome from "@/components/BatchOutcome";
import ScanButton from "@/components/ScanButton";
import TicketSearch from "@/components/TicketSearch";
import { getDrawTitle, getDrawsForDate, getLatestDraws, getRecentSummaries, hasFirstPrize } from "@/lib/draws";
import { formatDate } from "@/lib/i18n/format";
import { getLocale, initLocale } from "@/lib/i18n/locale";
import { localizePath } from "@/lib/i18n/paths";
import { t, tCount } from "@/lib/i18n/t";
import { findTicketMatches, parseTicketInput } from "@/lib/prizes";
import { lotteryPath, pageMetadata, site } from "@/lib/site";
import { parseTicketList } from "@/lib/ticketMatch";
import { FIRST_MONTH, formatNumericDate, getISTDate, isValidDate } from "@/lib/time";

/** How many recent draws the checker compares against (about five weeks). */
const DRAWS_CHECKED = 36;
/** Most numbers one batch check accepts. */
const BATCH_LIMIT = 20;
/** Recent draws offered as buttons. */
const DRAW_CHOICES = 10;

interface CheckPageProps {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ n?: string | string[]; d?: string | string[]; batch?: string | string[] }>;
}

const firstOf = (value: string | string[] | undefined): string => (Array.isArray(value) ? value[0] : value) ?? "";

export const generateMetadata = async ({ params }: CheckPageProps): Promise<Metadata> => {
  await initLocale(params);
  return pageMetadata({
    title: t("Check a Kerala lottery ticket number"),
    description: t("Enter a Kerala lottery ticket number on {site} to compare it with the winning numbers of recent draws.", {
      site: site.name,
    }),
    path: "/check-ticket",
  });
};

const CheckTicketPage = async ({ params, searchParams }: CheckPageProps) => {
  await initLocale(params);
  const { n, d, batch: batchParam } = await searchParams;
  const batch = firstOf(batchParam).slice(0, 600);
  const numbers = parseTicketList(batch, BATCH_LIMIT);
  const raw = batch ? "" : firstOf(n).slice(0, 20);
  const today = getISTDate();
  const firstDate = `${FIRST_MONTH}-01`;
  const askedDate = firstOf(d);
  const date = isValidDate(askedDate) && askedDate >= firstDate && askedDate <= today ? askedDate : "";
  const input = parseTicketInput(raw);
  const searching = numbers.length > 0 || (raw !== "" && input.valid);
  const [choices, draws] = await Promise.all([
    getRecentSummaries(DRAW_CHOICES),
    searching ? (date ? getDrawsForDate(date) : getLatestDraws(DRAWS_CHECKED)) : [],
  ]);
  const matches = findTicketMatches(input, draws);
  const number = raw.toUpperCase();

  return (
    <div className="wrap stack search-page">
      <Breadcrumbs items={[{ label: t(site.nav.check), path: "/check-ticket" }]} />
      <header className="page-head">
        <h1>{t("Check a ticket number")}</h1>
        <p className="lead">
          {t("We compare your number with the last {count} draws. Enter the series and six digits to include the top prizes.", {
            count: DRAWS_CHECKED,
          })}
        </p>
      </header>
      <TicketSearch
        // A new search starts from the values in its own address.
        key={`${raw}|${date}|${batch}`}
        action={localizePath(getLocale(), "/check-ticket")}
        draws={choices.filter(hasFirstPrize).map((draw) => ({
          date: draw.draw_date,
          dateLabel: formatNumericDate(draw.draw_date).replace(/\./g, "/"),
          name: t(getDrawTitle(draw)),
          code: draw.draw_code,
        }))}
        minDate={firstDate}
        maxDate={today}
        values={{ number: raw, date, batch }}
        batchLimit={BATCH_LIMIT}
        scan={<ScanButton className="ts-scan" label={t("Scan ticket with camera")} iconOnly />}
      />

      {batch && numbers.length === 0 && (
        <p className="alert" role="alert">
          {t("No ticket numbers were found in that text. Write each one as two letters and six digits, or its last four digits.")}
        </p>
      )}

      {date && searching && draws.length === 0 && (
        <p className="alert" role="alert">
          {t("There is no published result for {date}. Choose another date, or check all recent draws.", { date: formatDate(date) })}
        </p>
      )}

      {numbers.length > 0 && !date && draws.length === 0 && (
        <p className="alert" role="alert">
          {t("The results did not load, so your numbers were not checked. Please try again shortly.")}
        </p>
      )}

      {numbers.length > 0 && draws.length > 0 && <BatchOutcome numbers={numbers} draws={draws} />}

      {raw && !input.valid && (
        <p className="alert" role="alert">
          {t("That does not look like a ticket number. Use two letters and six digits (DN 814011), or the last four digits.")}
        </p>
      )}

      {raw && input.valid && !date && draws.length === 0 && (
        <p className="alert" role="alert">
          {t("Results could not be loaded, so the ticket was not checked. Please try again in a moment.")}
        </p>
      )}

      {raw && input.valid && draws.length > 0 && (
        <section className="outcome" aria-live="polite" aria-labelledby="outcome-heading">
          <h2 id="outcome-heading">
            {matches.length > 0
              ? t("{prizes} for {number}", {
                  prizes: tCount(matches.length, "{count} possible prize", "{count} possible prizes"),
                  number,
                })
              : t("No prize found for {number}", { number })}
          </h2>
          {matches.length === 0 ? (
            <p className="empty">
              {date
                ? t("This number is not among the winning numbers of {date}.", { date: formatDate(date) })
                : t("This number is not among the winning numbers of the last {count} draws.", { count: draws.length })}
              {input.hasSeries ? "" : ` ${t("Only the lower tiers were checked; add the series letters to check the top prizes.")}`}
            </p>
          ) : (
            <ul className="match-list">
              {matches.map(({ draw, tier, matchedTicket, seriesUnchecked }) => (
                <li key={`${draw.lottery_code}-${draw.draw_date}-${tier.key}-${matchedTicket}`}>
                  <p className="match-prize">
                    {t(tier.label)} {tier.amount}
                  </p>
                  <p>
                    <Link href={lotteryPath(draw.lottery_code, draw.draw_date)}>
                      {t(getDrawTitle(draw))} {draw.draw_code}, {formatDate(draw.draw_date)}
                    </Link>
                    {": "}
                    {t("winning number {ticket}", { ticket: matchedTicket })}
                  </p>
                  {seriesUnchecked && (
                    <p className="match-note">
                      {t("Only the digits were compared. This prize needs the series letters to match too.")}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
          <p className="match-note">
            {t("A match only counts if your ticket is for that lottery and that draw date. Confirm with the Gazette result before you claim.")}
          </p>
        </section>
      )}

      <section className="prose" aria-labelledby="how-heading">
        <h2 id="how-heading">{t("How the Kerala lottery ticket check works")}</h2>
        <p>
          {t(
            "A Kerala lottery ticket number has a two-letter series and six digits, for example DN 814011. The 1st, 2nd and 3rd prizes and the consolation prize are won only by the exact ticket, so enter the series and all six digits to check them.",
          )}
        </p>
        <p>
          {t(
            "From the 4th prize down, the result lists four-digit numbers. Any ticket of that lottery ending in those four digits wins, whatever its series. The checker compares your number with every prize tier of the last {count} draws and lists each possible prize with its draw date.",
            { count: DRAWS_CHECKED },
          )}
        </p>
      </section>
    </div>
  );
};

export default CheckTicketPage;
