import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/server";
import HistoryView from "@/components/HistoryView";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("Ajalugu") };
}

export default function HistoryPage() {
  return <HistoryView />;
}
