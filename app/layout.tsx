import type { Metadata, Viewport } from "next";
import {
  Plus_Jakarta_Sans,
  Bricolage_Grotesque,
  Fraunces,
} from "next/font/google";
import "./globals.css";
import { ThemeWatcher } from "@/components/ThemeWatcher";

// Body / UI — clean, modern geometric sans with a wide weight range
const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
});

// Display / headings — bold, unique, characterful grotesque
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

// Accent — expressive optical serif for taglines & flourishes
const serif = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Saffron & Smoke · POS",
  description: "Modern offline-first Restaurant Management System",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#0d0e11",
};

// Avoids a flash of the wrong theme before React hydrates.
const noFlash = `(function(){try{var s=localStorage.getItem('gourmet-pos-session');var t='light';if(s){t=(JSON.parse(s).state||{}).theme||'light';}if(t==='dark')document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${sans.variable} ${display.variable} ${serif.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: noFlash }} />
      </head>
      <body>
        <ThemeWatcher />
        {children}
      </body>
    </html>
  );
}
