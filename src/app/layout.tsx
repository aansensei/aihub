import type { Metadata } from "next";
import { Inter, Playfair_Display_SC, Source_Serif_4 } from "next/font/google";
import { Providers } from "@/components/Providers";
import { Scene } from "@/components/Scene";
import { Shell } from "@/components/Shell";
import "./globals.css";

const playfair = Playfair_Display_SC({ subsets: ["latin", "latin-ext"], weight: ["400", "700"], variable: "--font-title" });
const inter = Inter({ subsets: ["latin", "vietnamese"], variable: "--font-ui" });
const serif = Source_Serif_4({ subsets: ["latin", "vietnamese"], variable: "--font-read" });

export const metadata: Metadata = {
  title: "AI HUB: The Observatory",
  description: "Track AI papers, new models, emerging tech, and the problems Big Tech is solving.",
  applicationName: "AI HUB",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: { title: "AI HUB" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" data-sky="day" className={`${playfair.variable} ${inter.variable} ${serif.variable}`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("sky")==="night")document.documentElement.dataset.sky="night"}catch(e){}`,
          }}
        />
        {/* Safari pinned-tab icon from the provided favicon pack. */}
        <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#0a6b85" />
        <meta name="theme-color" content="#083345" />
      </head>
      <body>
        <Providers>
          <Scene />
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
