import type { Metadata, Viewport } from "next";
import { Motion } from "@/components/Motion";
import { Profile } from "@/components/Profile";
import { about } from "@/lib/work";
import { currentYear } from "@/lib/year";

const title = "About, Stephen Barrington";
const [description] = about.biography;

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "profile", url: "/about", images: [`/images/${about.image}-1080.webp`] },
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
