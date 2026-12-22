import type {Metadata} from "next";
import {VerificationScreen} from "@/components/streaming/AuthScreens";
import {AccountEntry} from "@/components/streaming/AccountEntry";
export const metadata: Metadata = { title: "Verify email — Flurzi Cinema", robots: { index: false, follow: false } };

export default function Page(){return <AccountEntry><VerificationScreen/></AccountEntry>;}
