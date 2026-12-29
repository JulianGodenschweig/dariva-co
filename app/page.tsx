import ReviewExperience from "./review/ReviewExperience";

export const metadata = {
  title: "Dariva.co — Purpose, People, Planet",
  description: "Dariva.co mental wellness coaching, community programmes and digital learning platform.",
  alternates: { canonical: "https://dariva.co/" },
};

export default function HomePage() {
  return <ReviewExperience />;
}
