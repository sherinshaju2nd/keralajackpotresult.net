/** The site's two typefaces: one for headings and numbers, one for text. */
import { Figtree, Fraunces } from "next/font/google";

const display = Fraunces({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const fontClasses = `${display.variable} ${body.variable}`;
