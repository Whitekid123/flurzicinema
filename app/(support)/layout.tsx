import { SupportFrame } from "@/components/public/SupportFrame";
import "@/styles/public.css";

export default function SupportLayout({ children }: { children: React.ReactNode }) {
  return <SupportFrame>{children}</SupportFrame>;
}
