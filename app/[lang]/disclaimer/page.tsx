import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { initLocale } from "@/lib/i18n/locale";
import { m, t } from "@/lib/i18n/t";
import { LEGAL_UPDATED, pageMetadata } from "@/lib/site";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";

interface PageProps {
  params: Promise<{ lang: string }>;
}

const PATH = "/disclaimer";

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return pageMetadata({
    title: t("Disclaimer"),
    description: t(
      "Kerala Jackpot Result is an independent website, not the Kerala State Lotteries Department. Read our disclaimer and always verify results with the official source.",
    ),
    path: PATH,
  });
};

const DisclaimerPage = async ({ params }: PageProps) => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return (
    <InfoPage
      title={m("Disclaimer")}
      path={PATH}
      updated={LEGAL_UPDATED}
      sections={[
        { paragraphs: [m("Please read this disclaimer before you use Kerala Jackpot Result (keralajackpotresult.net).")] },
        {
          heading: m("An Independent Website"),
          paragraphs: [
            m("Kerala Jackpot Result is an independent information website. We are **not** the Kerala State Lotteries Department, we are not a government website, and we are not affiliated with, endorsed by or connected to the Government of Kerala or the Department. The official website of the Department is [statelottery.kerala.gov.in](https://statelottery.kerala.gov.in/)."),
          ],
        },
        {
          heading: m("Always Verify with the Official Result"),
          paragraphs: [
            m("We publish Kerala State Lottery results for information only, and we compare each result with the official draw. Even so, errors can occur, and we do not promise that a page is complete, correct or up to date at every moment."),
          ],
          list: [
            m("Always verify your numbers with the official Kerala lottery result of the Kerala State Lotteries Department or the Kerala Government Gazette before you take any step with a ticket."),
            m("If a result on this website differs from the official result, the official result is the one that counts."),
            m("If you find a mistake, please tell us at {contact-email}, with the draw code and the page address, and we will check it and correct a confirmed mistake as soon as we can."),
          ],
        },
        {
          heading: m("No Tickets, No Lottery, No Predictions"),
          list: [
            m("We do not sell lottery tickets, take payments for tickets, or run any lottery or game of our own."),
            m("We do not promote or encourage the purchase of tickets."),
            m("We do not predict winning numbers, and we do not offer tips, lucky numbers or guaranteed results."),
            m("We cannot tell you whether a ticket is genuine, and we cannot process or support a prize claim. To claim a prize, follow the steps of the Kerala State Lotteries Department."),
            m("On this website, the word “jackpot” means only the first prize of a Kerala State Lottery draw."),
          ],
        },
        {
          heading: m("No Professional Advice"),
          paragraphs: [
            m("The content of this website is general information. It is not legal, tax or financial advice. Prize amounts shown are before tax and agent commission, and the rules for claims, tax deduction and time limits can change, so please confirm them with the Department or a qualified adviser."),
          ],
        },
        {
          heading: m("Adults Only"),
          paragraphs: [
            m("Lottery participation is for adults only and may be restricted or prohibited by law in some places. Please follow the laws where you live and keep any spending on lottery tickets within what you can afford."),
          ],
        },
        {
          heading: m("Advertisements and External Links"),
          paragraphs: [
            m("This website shows advertisements through Google AdSense. Advertisements are marked as advertisements, are not endorsed by us, and do not change the results we publish. We are not responsible for the content of advertisements or of other websites that we link to. Our [Privacy Policy](/privacy-policy) explains how advertising and cookies work."),
          ],
        },
        {
          heading: m("Limitation of Liability"),
          paragraphs: [
            m("To the fullest extent permitted by law, we are not liable for any loss or damage that arises from your use of this website or from relying on its content. Please read our [Terms and Conditions](/terms-and-conditions) as well."),
          ],
        },
        {
          heading: m("Contact Us"),
          paragraphs: [m("For questions about this disclaimer or to report a mistake, write to {contact-email} or use our [Contact page](/contact-us).")],
        },
      ]}
    />
  );
};

export default DisclaimerPage;
