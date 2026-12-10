import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/server";
import AddIntakeView from "@/components/AddIntakeView";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("Lisa") };
}

export default function AddPage() {
  return <AddIntakeView />;
}
