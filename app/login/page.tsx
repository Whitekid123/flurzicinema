import type {Metadata} from "next";
import {CredentialsScreen} from "@/components/streaming/AuthScreens";
import {AccountEntry} from "@/components/streaming/AccountEntry";
export const metadata: Metadata = { title: "Sign in — Flurzi Cinema", robots: { index: false, follow: false } };

export default function Page(){return <AccountEntry surface="signIn"><CredentialsScreen/></AccountEntry>;}
