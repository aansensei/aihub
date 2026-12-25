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
