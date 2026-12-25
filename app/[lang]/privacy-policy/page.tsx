import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { initLocale } from "@/lib/i18n/locale";
import { m, t } from "@/lib/i18n/t";
import { pageMetadata } from "@/lib/site";
import { CACHE_FLOOR, setCacheFloor } from "@/lib/cacheScope";

interface PageProps {
  params: Promise<{ lang: string }>;
}

const PATH = "/privacy-policy";

export const generateMetadata = async ({ params }: PageProps): Promise<Metadata> => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return pageMetadata({
    title: t("Privacy Policy"),
    description: t("How Kerala Jackpot Result handles information, cookies and Google AdSense advertising, and the choices you have."),
    path: PATH,
  });
};

const PrivacyPage = async ({ params }: PageProps) => {
  setCacheFloor(CACHE_FLOOR.content);
  await initLocale(params);
  return (
    <InfoPage
      title={m("Privacy Policy")}
      path={PATH}
      updated="2026-12-24"
      numbered
      sections={[
        {
          paragraphs: [
            m("This Privacy Policy explains what information Kerala Jackpot Result (keralajackpotresult.net) collects when you visit the website, how it is used, and the choices you have. By using the website you agree to this policy."),
          ],
        },
        {
          heading: m("Who We Are"),
          paragraphs: [
            m("Kerala Jackpot Result is an independent website that publishes Kerala State Lottery results for information only. We are not the Kerala State Lotteries Department and we are not a government website. We sell no tickets and do not ask you to create an account. See our [About Us](/about-us) page."),
          ],
        },
        {
          heading: m("Information We Collect"),
          list: [
            m("**Information you send us.** If you write to us at {contact-email} or through our [Contact page](/contact-us), we receive your email address and the message you send. We use it only to answer you and to check a reported mistake."),
            m("**Information collected automatically.** Like most websites, our server and our partners may record technical data when you visit, such as your IP address, browser type, device type, the pages you open, the date and time of the visit and the page that referred you. We measure visits with Google Analytics, which is loaded through Google Tag Manager."),
            m("**Camera ticket check.** If you choose to, you can check a ticket with your camera or a photo. The picture is read inside your browser and is never uploaded to us or stored. Only the number you confirm is sent to our server."),
            m("**Cookies and similar technologies.** See section 4."),
          ],
          after: [
            m("We do not ask for your name, address, phone number, bank details or ticket details, and you should not send them to us."),
          ],
        },
        {
          heading: m("How We Use Information"),
          list: [
            m("to run, secure and improve the website;"),
            m("to understand which pages are used, so that we can keep results easy to find;"),
            m("to show advertisements through Google AdSense;"),
            m("to answer your messages and correct mistakes;"),
            m("to follow the law."),
          ],
          after: [m("Your personal information is never sold to anyone.")],
        },
        {
          heading: m("Cookies"),
          paragraphs: [
            m("Cookies are small files that a website stores in your browser. This website and its advertising partners use cookies and similar technologies to keep the website working, to measure use and to show advertisements. Your browser settings let you block cookies or clear the ones already stored. Some parts of the website may work less well if you block them."),
          ],
        },
        {
          heading: m("Advertising: Google AdSense"),
          paragraphs: [m("Ads on this website are served by Google AdSense. Here is what that means for you.")],
          list: [
            m("Third-party vendors, including Google, use cookies to serve ads based on a user’s previous visits to this website or to other websites."),
            m("Advertising cookies let Google and its partners choose the ads you see based on your visits to this website and to other websites."),
            m("You can opt out of personalised advertising by visiting Google’s [Ads Settings](https://adssettings.google.com). You can also opt out of the use of some third-party vendors’ cookies for personalised advertising at [www.aboutads.info](https://www.aboutads.info)."),
            m("To learn how Google uses information from sites that use its services, read [How Google uses information from sites or apps that use our services](https://policies.google.com/technologies/partner-sites)."),
            m("Advertisements are marked as advertisements. They do not change the results we publish, and no advertiser can pay us to publish, change or move a result."),
          ],
          after: [
            m("If you visit from the European Economic Area, the United Kingdom or Switzerland, you will see a message that asks for your choice about cookies and personalised ads. You can change your choice at any time using the privacy settings link in the footer of the website."),
          ],
        },
        {
          heading: m("Third-Party Websites"),
          paragraphs: [
            m("The website may link to other websites, such as the official website of the Kerala State Lotteries Department. We do not control them, and their privacy practices are their own. Please read their policies."),
          ],
        },
        {
          heading: m("Data Retention and Security"),
          paragraphs: [
            m("We keep emails you send us only as long as needed to answer you and to deal with the matter, and we then delete them unless the law requires us to keep them. We use reasonable measures to protect the information we hold, but no method of transmission or storage on the internet is completely secure."),
          ],
        },
        {
          heading: m("Your Rights and Choices"),
          paragraphs: [
            m("You may ask us to tell you what personal information we hold about you, to correct it or to delete it, and you may withdraw a consent you have given. Write to us at {contact-email} and we will reply within a reasonable time. We follow the laws that apply to us, including the Digital Personal Data Protection Act, 2023 of India, and, for visitors from other regions, the privacy laws that apply to them. You can also control cookies and personalised ads as described in sections 4 and 5."),
          ],
        },
        {
          heading: m("Children"),
          paragraphs: [
            m("This website is meant for adults. Lottery participation is for adults only, and we do not knowingly collect personal information from anyone under 18. If you believe a child has sent us personal information, write to us and we will delete it."),
          ],
        },
        {
          heading: m("Changes to This Policy"),
          paragraphs: [
            m("This policy can change when our practices or the law change. The “Last updated” date above shows the latest change. Please check this page now and then."),
          ],
        },
        {
          heading: m("Contact Us"),
          paragraphs: [m("For questions about this policy or a request about your information, write to us.")],
          list: [m("**Email:** {contact-email}"), m("**Contact page:** [Contact Us](/contact-us)")],
          after: [m("See also our [Terms and Conditions](/terms-and-conditions).")],
        },
      ]}
    />
  );
};

export default PrivacyPage;
