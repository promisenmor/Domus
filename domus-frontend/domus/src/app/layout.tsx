import type { Metadata } from "next";
import { DM_Sans, DM_Serif_Display } from "next/font/google";
import { headers } from "next/headers";
import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { SiteLocaleProvider } from "@/components/layout/SiteLocaleProvider";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const dmSerif = DM_Serif_Display({
  variable: "--font-dm-serif",
  subsets: ["latin"],
  weight: "400",
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await headers()).get("x-domus-locale") === "fr" ? "fr" : "en";
  return locale === "fr"
    ? {
        title: "Domus | Trouvez votre chez-vous",
        description: "Découvrez des biens d’exception à acheter ou à louer avec Domus.",
      }
    : {
        title: "Domus | Find a place to call home",
        description: "Discover exceptional homes to buy or rent with Domus, your trusted real estate partner.",
      };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const locale = (await headers()).get("x-domus-locale") === "fr" ? "fr" : "en";
  return (
    <html
      lang={locale}
      className={`${dmSans.variable} ${dmSerif.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try { if (localStorage.getItem("domus-theme") === "dark") document.documentElement.dataset.theme = "dark"; } catch (_) {}`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <SiteLocaleProvider locale={locale}>
          <ThemeProvider>{children}</ThemeProvider>
        </SiteLocaleProvider>
      </body>
    </html>
  );
}
