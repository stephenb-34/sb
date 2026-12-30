import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Curtain } from "@/components/Curtain";
import { search } from "@/lib/work";
import "./globals.css";

const roc = localFont({ src: "./fonts/RocGrotesk-Medium.woff2", variable: "--font-roc", weight: "500" });

export const metadata: Metadata = {
  metadataBase: new URL("https://stephenbarrington.com"),
  title: search.title,
  description: search.description,
  openGraph: {
    title: "Stephen Barrington",
    description: search.description,
    type: "website",
    url: "/",
    images: [{ url: search.image, width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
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
