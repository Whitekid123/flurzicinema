import type {Metadata} from "next";
import {CinemaOperations} from "@/components/streaming/CinemaOperations";

export const metadata: Metadata = {
  title: "Cinema Operations — Flurzi Cinema",
  robots: {index: false, follow: false},
};

export default function Page() {
  return <CinemaOperations/>;
}
