import type { ReactNode } from "react";
import { t } from "@/lib/i18n/t";

/** Pictures in /public/art: kerala-lottery-<name>-<width>.webp, 3:2, drawn in this site's colours. */
const ART = {
  ticket: "Two sample Kerala lottery tickets by the backwaters",
  check: "Sample lottery ticket under a magnifying glass with a green tick",
  claim: "Checklist of papers for a lottery prize claim beside a sample ticket",
  draw: "Lottery draw machine showing six digits",
  safety: "Phone with a fake prize message next to a safety shield",
  bumper: "Calendar of the six Kerala bumper lotteries",
  history: "Badge reading: since 1967, Kerala lotteries",
} as const;

export type ArtName = keyof typeof ART;

/**
 * A text section that fills the full width: its text on one side, a picture on the other. Phones
 * show the text only and never download the picture. `flip` puts the picture on the left.
 */
const ArtSection = ({
  art,
  flip = false,
  className = "",
  children,
  ...aria
}: {
  art: ArtName;
  flip?: boolean;
  className?: string;
  children: ReactNode;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}) => (
  <section className={`${className} art-section${flip ? " is-flipped" : ""}`.trim()} {...aria}>
    <div className="art-text">{children}</div>
    {/* eslint-disable-next-line @next/next/no-img-element -- ready-made sizes, no optimiser needed */}
    <img
      className="art-picture wide-only"
      src={`/art/kerala-lottery-${art}-480.webp`}
      srcSet={`/art/kerala-lottery-${art}-480.webp 480w, /art/kerala-lottery-${art}-960.webp 960w`}
      sizes="40vw"
      width={960}
      height={640}
      alt={t(ART[art])}
      loading="lazy"
      decoding="async"
    />
  </section>
);

export default ArtSection;
