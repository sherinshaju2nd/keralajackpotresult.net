import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { initLocale } from "@/lib/i18n/locale";
import { m, t } from "@/lib/i18n/t";
import { LEGAL_UPDATED, pageMetadata } from "@/lib/site";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";

interface PageProps {
  params: Promise<{ lang: string }>;
}

const PATH = "/terms-and-conditions";

/** City whose courts hear disputes under these Terms. */
const JURISDICTION_CITY = "Thiruvananthapuram";

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return pageMetadata({
    title: t("Terms and Conditions"),
    description: t("Terms and Conditions for using Kerala Jackpot Result, an independent website that publishes Kerala State Lottery results for information only."),
    path: PATH,
  });
};

const TermsPage = async ({ params }: PageProps) => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return (
    <InfoPage
      title={m("Terms and Conditions")}
      path={PATH}
      updated={LEGAL_UPDATED}
      numbered
      vars={{ city: JURISDICTION_CITY }}
      sections={[
        {
          paragraphs: [
            m("Welcome to Kerala Jackpot Result (keralajackpotresult.net). By using this website you agree to these Terms and Conditions. If any part of these terms is not acceptable to you, please stop using the website."),
          ],
        },
        {
          heading: m("Who We Are"),
          paragraphs: [
            m("Kerala Jackpot Result is an independent website that publishes the results of the Kerala State Lotteries for information only. We are not the Kerala State Lotteries Department, we are not a government website, and we are not affiliated with, endorsed by or connected to the Government of Kerala. You can read more on our [About Us](/about-us) page."),
          ],
        },
        {
          heading: m("Information Only"),
          paragraphs: [
            m("Everything on this website is published for general information. It is not an official notification, a legal document or advice of any kind. The official result is the one published by the Kerala State Lotteries Department and the Kerala Government Gazette, and it is the final authority in every case."),
          ],
        },
        {
          heading: m("Accuracy and Verification"),
          paragraphs: [
            m("We take care to publish accurate numbers and we compare each result with the official draw. Even so, errors can occur, and we do not promise that every page is complete, correct or up to date at every moment."),
          ],
          list: [
            m("Always verify your numbers with the official Kerala lottery result of the Kerala State Lotteries Department or the Kerala Government Gazette before you take any step with a ticket."),
            m("If the result on this website differs from the official result, the official result is the one that counts."),
            m("If you find a mistake, please tell us at {contact-email}, with the draw code and the page address, and we will check it and correct a confirmed mistake as soon as we can."),
          ],
        },
        {
          heading: m("No Tickets, No Lottery, No Predictions"),
          list: [
            m("We do not sell lottery tickets, take payments for lottery tickets, or run any lottery or game of our own."),
            m("We do not promote or encourage the purchase of tickets."),
            m("We do not predict winning numbers, and we do not offer tips, lucky numbers or guaranteed results."),
            m("We cannot tell you whether a ticket is genuine, and we cannot process or support a prize claim. For a claim, contact the Kerala State Lotteries Department."),
            m("On this website, the word “jackpot” means only the first prize of a Kerala State Lottery draw."),
          ],
        },
        {
          heading: m("Eligibility and Responsible Use"),
          paragraphs: [
            m("Lottery participation is for adults only and may be restricted or prohibited by law in some places. You are responsible for following the laws that apply where you live. Please keep any spending on lottery tickets within what you can afford."),
          ],
        },
        {
          heading: m("Advertising and Third-Party Links"),
          paragraphs: [
            m("This website shows advertisements served by Google AdSense. Advertisements are placed by Google, do not change the results, and are not endorsed by us. We receive no payment from any lottery agency or ticket seller. Our [Privacy Policy](/privacy-policy) explains how Google AdSense and cookies work on this website."),
            m("The website may link to other websites, such as the official website of the Kerala State Lotteries Department. We do not control other websites and are not responsible for their content, accuracy or privacy practices."),
          ],
        },
        {
          heading: m("Acceptable Use"),
          paragraphs: [m("You agree not to:")],
          list: [
            m("use the website for any unlawful purpose;"),
            m("copy or scrape the website in bulk, or republish our pages as your own;"),
            m("try to damage, overload or gain unauthorised access to the website or its servers;"),
            m("click advertisements on the website in order to inflate their numbers, or ask others to do so;"),
            m("present this website as an official source or as the Kerala State Lotteries Department."),
          ],
        },
        {
          heading: m("Intellectual Property"),
          paragraphs: [
            m("The design, layout, original text and arrangement of this website belong to Kerala Jackpot Result. Lottery names, the names of the Government of Kerala and its Department, and similar marks belong to their respective owners, and we use them only to identify the draws we report. You may share a link to any page and may quote a short part of it with a clear link back to the page. You may not copy the website as a whole."),
          ],
        },
        {
          heading: m("No Warranty"),
          paragraphs: [
            m("The website and its content are provided “as is” and “as available”, without any promise, express or implied, about accuracy, completeness, timing or fitness for a particular purpose. We do not promise that the website will be available at all times or free of errors or interruptions."),
          ],
        },
        {
          heading: m("Limitation of Liability"),
          paragraphs: [
            m("To the fullest extent permitted by law, Kerala Jackpot Result and the people who run it are not liable for any loss or damage that arises from your use of the website or from relying on its content, including a missed prize, a wrong number, or a decision about a ticket. This does not limit any liability that cannot be limited by law."),
          ],
        },
        {
          heading: m("Privacy"),
          paragraphs: [
            m("How we handle information, cookies and advertising is described in our [Privacy Policy](/privacy-policy). By using the website you also accept that policy."),
          ],
        },
        {
          heading: m("Changes to the Website and to These Terms"),
          paragraphs: [
            m("We may change, suspend or remove any part of the website at any time. We may update these Terms from time to time, and the “Last updated” date above shows the latest change. If you keep using the website after a change, you accept the updated Terms."),
          ],
        },
        {
          heading: m("Governing Law"),
          paragraphs: [
            m("These Terms are governed by the laws of India. Any dispute that arises from them is subject to the courts of {city}, Kerala, India."),
          ],
        },
        {
          heading: m("Contact Us"),
          paragraphs: [m("For questions about these Terms or to report a mistake, write to us.")],
          list: [m("**Email:** {contact-email}"), m("**Contact page:** [Contact Us](/contact-us)")],
        },
      ]}
    />
  );
};

export default TermsPage;
