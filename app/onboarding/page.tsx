import type { Metadata } from "next";
import { GenreOnboardingScreen } from "@/components/streaming/OnboardingScreens";

export const metadata: Metadata = {
  title: "Choose your favourite genres — Flurzi Cinema",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <GenreOnboardingScreen />;
}
