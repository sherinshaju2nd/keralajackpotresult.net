/** The site's typeface: Poppins, regular for text, bold for headings, names and winning numbers. */
import { Poppins } from "next/font/google";

const poppins = Poppins({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-body", display: "swap" });

export const fontClasses = poppins.variable;
