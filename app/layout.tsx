import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Curtain } from "@/components/Curtain";
import "./globals.css";

const uncut = localFont({ src: "./fonts/UncutSans-Variable.woff2", variable: "--font-uncut", weight: "300 700" });
const nyght = localFont({ src: "./fonts/NyghtSerif-Light.woff2", variable: "--font-nyght", weight: "300" });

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
    <html lang="en" className={`${uncut.variable} ${nyght.variable}`}>
      <body>
        <Curtain>{children}</Curtain>
      </body>
    </html>
  );
}
