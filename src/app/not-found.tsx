import type { Metadata } from "next";
import StatusPage from "@/components/StatusPage";

export const metadata: Metadata = { title: "Lehte ei leitud · StimTracker" };

// Shown for an address the app does not have, e.g. a mistyped link.
export default function NotFound() {
  return <StatusPage title="Sellist lehte pole" text="Aadress võib olla valesti kirjutatud või leht on ära kolinud." />;
}
