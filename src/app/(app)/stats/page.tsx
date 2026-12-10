import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/server";
import StatsView from "@/components/StatsView";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("Nädal") };
}

export default function StatsPage() {
  return <StatsView />;
}
