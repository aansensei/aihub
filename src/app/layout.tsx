import type { Metadata } from "next";
import { Providers } from "@/components/Providers";
import { Scene } from "@/components/Scene";
import { Shell } from "@/components/Shell";
import "./globals.css";
import { basePath } from "@/lib/browser-catalog";


export const metadata: Metadata = {
  title: "AI HUB: The Observatory",
  description: "Track AI papers, new models, emerging tech, and the problems Big Tech is solving.",
  applicationName: "AI HUB",
  manifest: basePath + "/site.webmanifest",
  icons: {
    icon: [
      { url: basePath + "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: basePath + "/favicon.svg", type: "image/svg+xml" },
      { url: basePath + "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: basePath + "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: basePath + "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: [{ url: basePath + "/apple-touch-icon.png", sizes: "180x180" }],
  },
  appleWebApp: { title: "AI HUB" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning lang="vi" data-sky="day">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("sky")==="night")document.documentElement.dataset.sky="night"}catch(e){}`,
          }}
        />
        {/* Safari pinned-tab icon from the provided favicon pack. */}
        <link rel="mask-icon" href={basePath + "/safari-pinned-tab.svg"} color="#0a6b85" />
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
