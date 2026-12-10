import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/server";
import StatusPage from "@/components/StatusPage";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("Lehte ei leitud") };
}

// Shown for an address the app does not have, e.g. a mistyped link.
export default function NotFound() {
  return <StatusPage title="Sellist lehte pole" text="Aadress võib olla valesti kirjutatud või leht on ära kolinud." />;
}
