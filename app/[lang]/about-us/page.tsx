import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import JsonLd from "@/components/JsonLd";
import { LOGO } from "@/lib/brand";
import { initLocale } from "@/lib/i18n/locale";
import { m, t } from "@/lib/i18n/t";
import { CONTACT_EMAIL, SITE_URL, absoluteUrl, pageMetadata, site } from "@/lib/site";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";

interface PageProps {
  params: Promise<{ lang: string }>;
}

const PATH = "/about-us";

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return pageMetadata({
    title: t("About Us"),
    description: t(
      "Kerala Jackpot Result is an independent website that publishes Kerala State Lottery results and compares them with the official draw. Always verify with the official result.",
    ),
    path: PATH,
  });
};

const AboutPage = async ({ params }: PageProps) => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return (
    <InfoPage
      title={m("About Kerala Jackpot Result")}
      path={PATH}
      sections={[
        {
          paragraphs: [
            m("Kerala Jackpot Result (keralajackpotresult.net) is an independent website that publishes the results of the Kerala State Lotteries in one place. It is made for people who have already bought a ticket and want to check the result of a draw."),
          ],
        },
        {
          heading: m("What We Publish"),
          list: [
            m("**Weekly lottery results:** the winning numbers of the seven weekly Kerala lotteries ([Bhagyathara](lottery:BT), [Sthree Sakthi](lottery:SS), [Dhanalekshmi](lottery:DL), [Karunya Plus](lottery:KN), [Suvarna Keralam](lottery:SK), [Karunya](lottery:KR) and [Samrudhi](lottery:SM)), with the prize list and the earlier draws."),
            m("**Bumper lottery results:** the winning numbers of the yearly bumper draws, such as the [Christmas New Year Bumper](lottery:XN), with the prize structure and the draw date."),
            m("**Plain information:** the draw day and time, the prize amounts, how to check a ticket against the result, and the usual steps to claim a prize."),
          ],
          after: [
            m("Every result page names the draw by its series code and date, so you can be sure that you are reading the draw your ticket belongs to."),
          ],
        },
        {
          heading: m("Where Our Results Come From"),
          paragraphs: [
            m("Kerala State Lottery draws are held in public and shown live from Gorky Bhavan, Thiruvananthapuram. We follow the live draw and add the numbers to the page as they are announced. These numbers are provisional. While the draw is going on, we compare them with several sources, so that the page is as accurate as we can make it."),
            m("When the Kerala State Lotteries Department publishes its official result list, we verify every prize again against it and correct the page if anything differs. Each page shows the time it was last updated. The official list and the Kerala Government Gazette are the final authority, and we advise every reader to confirm a winning number there before claiming a prize."),
          ],
        },
        {
          heading: m("What We Are Not"),
          list: [
            m("We are **not** the Kerala State Lotteries Department, and we are not a government website. The Government of Kerala does not run, approve or sponsor this website."),
            m("We **do not sell** lottery tickets, take payments for lottery tickets, or run any lottery or game of our own, and we do not promote the sale of tickets."),
            m("We **do not predict** winning numbers, and we do not offer tips, lucky numbers or guaranteed results."),
            m("We **cover only the Kerala State Lotteries.** We do not publish the results of any other state’s lottery or of any other game."),
            m("We do not claim to be the official source. The official website of the department is [statelottery.kerala.gov.in](https://statelottery.kerala.gov.in/)."),
          ],
          after: [
            m("On this website, the word “jackpot” means only the first prize of a Kerala State Lottery draw. It is part of our name and is used for the top prize."),
          ],
        },
        {
          heading: m("Accuracy and Corrections"),
          paragraphs: [
            m("We take care with every number, and we compare each result with the official draw. Even so, a long list can hide a mistake. If you notice a wrong number, a wrong date or a missing prize, please tell us at {contact-email} with the draw code and the page address, and we will check it and correct a confirmed mistake as soon as we can. Please always verify your numbers with the official Kerala lottery result of the Kerala State Lotteries Department or the Kerala Government Gazette before you take any step with a ticket."),
          ],
        },
        {
          heading: m("Advertising"),
          paragraphs: [
            m("This website is free to read. It earns money from advertisements that Google AdSense shows on its pages. Advertisements are placed by Google, are marked as advertisements, and do not change the results or the way we publish them. We do not receive payment from any lottery agency, ticket seller or other business, and no one can pay us to publish, change or move a result. Read our [Privacy Policy](/privacy-policy) to learn how Google AdSense and cookies work on this website."),
          ],
        },
        {
          heading: m("Responsible Use"),
          paragraphs: [
            m("Lottery participation is for adults only and may be restricted or prohibited by law in some places. Please follow the laws where you live and keep any spending on lottery tickets within what you can afford. If lottery spending is causing you or someone you know distress, please speak to a person you trust or to a qualified counsellor."),
          ],
        },
        {
          heading: m("Contact Us"),
          paragraphs: [m("For corrections, questions about this website or a request about your data, write to us.")],
          list: [m("**Email:** {contact-email}"), m("**Contact page:** [Contact Us](/contact-us)")],
          after: [
            m("We read every message, but we cannot tell you whether a ticket is genuine or process a prize claim. For a claim, contact the Kerala State Lotteries Department."),
          ],
        },
      ]}
    >
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          url: absoluteUrl(PATH),
          name: t("About Kerala Jackpot Result"),
          mainEntity: {
            "@type": "Organization",
            "@id": `${SITE_URL}/#organization`,
            name: site.name,
            url: SITE_URL,
            logo: `${SITE_URL}${LOGO.png}`,
            email: CONTACT_EMAIL,
            description: t(site.tagline),
          },
        }}
      />
    </InfoPage>
  );
};

export default AboutPage;
