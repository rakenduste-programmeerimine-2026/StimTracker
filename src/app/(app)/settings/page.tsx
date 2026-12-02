import type { Metadata } from "next";
import AccountActions from "@/components/AccountActions";
import DataExport from "@/components/DataExport";
import PasswordForm from "@/components/PasswordForm";
import SettingsView from "@/components/SettingsView";

export const metadata: Metadata = { title: "Seaded · StimTracker" };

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
