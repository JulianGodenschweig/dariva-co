import type { Metadata } from "next";
import "./review.css";
import ReviewExperience from "./ReviewExperience";

export const metadata: Metadata = {
  title: "Dariva.co — Purpose, People, Planet",
  description: "Dariva.co mental wellness coaching, community programmes and digital learning platform preview.",
  alternates: { canonical: "https://dariva.co/review" },
  robots: { index: false, follow: false },
};

export default function ReviewPage() {
  return <ReviewExperience />;
}
