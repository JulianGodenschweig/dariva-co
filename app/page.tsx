import type { Metadata } from "next";
import "./review/review.css";
import ReviewExperience from "./review/ReviewExperience";

export const metadata: Metadata = {
  title: "Dariva.co | Purpose, People, Planet",
  description: "Practical mental wellness, learning and pathways to opportunity across Namibia.",
  alternates: { canonical: "https://www.dariva.co/" },
  openGraph: {
    title: "Dariva.co | Purpose, People, Planet",
    description: "Healthier people. Stronger communities. A future with more opportunity.",
    url: "https://www.dariva.co/",
    siteName: "Dariva.co",
    images: [{ url: "/images/hero-plains.jpg", width: 1200, height: 630, alt: "Dariva.co in Namibia" }],
    locale: "en_NA",
    type: "website",
  },
};

export default function HomePage() {
  return <ReviewExperience />;
}
