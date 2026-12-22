import type {Metadata} from "next";
import {RecoveryScreen} from "@/components/streaming/AuthScreens";
import {AccountEntry} from "@/components/streaming/AccountEntry";
export const metadata: Metadata = { title: "Set new password — Flurzi Cinema", robots: { index: false, follow: false } };

export default function Page(){return <AccountEntry><RecoveryScreen reset/></AccountEntry>;}
