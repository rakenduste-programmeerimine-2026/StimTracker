import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/server";
import AccountActions from "@/components/AccountActions";
import DataExport from "@/components/DataExport";
import PasswordForm from "@/components/PasswordForm";
import SettingsView from "@/components/SettingsView";

export async function generateMetadata(): Promise<Metadata> {
  return { title: await pageTitle("Seaded") };
}

export default function SettingsPage() {
  return (
    <>
      <SettingsView />
      <PasswordForm />
      <DataExport />
      <AccountActions />
    </>
  );
}
