import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Curtain } from "@/components/Curtain";
import "./globals.css";

const roc = localFont({ src: "./fonts/RocGrotesk-Medium.woff2", variable: "--font-roc", weight: "500" });

const description = "Stephen Barrington is a fashion stylist and art director.";

export const metadata: Metadata = {
  metadataBase: new URL("https://stephenbarrington.com"),
  title: "Stephen Barrington, fashion stylist and art director",
  description,
  openGraph: { title: "Stephen Barrington", description, type: "website", url: "/" },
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
