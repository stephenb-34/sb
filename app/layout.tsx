import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Curtain } from "@/components/Curtain";
import { ORIGIN } from "@/lib/seo";
import { search } from "@/lib/work";
import "./globals.css";

const roc = localFont({ src: "./fonts/RocGrotesk-Medium.woff2", variable: "--font-roc", weight: "500" });

export const metadata: Metadata = {
  metadataBase: new URL(ORIGIN),
  title: search.title,
  description: search.description,
};

export const viewport: Viewport = { themeColor: "#0b0b0c", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={roc.variable}>
      <body>
        <Curtain>{children}</Curtain>
      </body>
    </html>
  );
}
