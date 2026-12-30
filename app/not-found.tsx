import type { Metadata, Viewport } from "next";
import { Lost } from "@/components/Lost";
import { NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: `Page not found, ${NAME}`,
  description: "This page has moved or never existed.",
};

export const viewport: Viewport = { themeColor: "#0b0b0c", viewportFit: "cover" };

export default function NotFound() {
  return <Lost />;
}
