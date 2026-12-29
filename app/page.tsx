import type { Metadata } from "next";
import "./review/review.css";
import ReviewExperience from "./review/ReviewExperience";

export const metadata: Metadata = {
  title: "Dariva.co | Mental Wellness for Namibia & Africa",
  description: "Practical mental wellness, community counselling, workplace wellbeing, learning programmes and opportunities across Namibia and Africa.",
  alternates: { canonical: "https://dariva.co/" },
};

export default function HomePage() {
  return <ReviewExperience />;
}
