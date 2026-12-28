import type { Metadata, Viewport } from "next";
import { Motion } from "@/components/Motion";
import { Profile } from "@/components/Profile";
import { currentYear } from "@/lib/year";

const title = "About, Stephen Barrington";
const description = "Stephen Barrington is a Jamaican American stylist and art director, born and raised in Los Angeles and based in Paris.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "profile", url: "/about", images: ["/images/shoots/gallery-3-1080.webp"] },
};

export const viewport: Viewport = { themeColor: "#ffffff", viewportFit: "cover" };

export default function About() {
  return (
    <>
      <Motion free />
      <Profile year={currentYear()} />
    </>
  );
}
