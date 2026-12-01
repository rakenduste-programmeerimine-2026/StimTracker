import type { Metadata } from "next";
import PasswordForm from "@/components/PasswordForm";
import SettingsView from "@/components/SettingsView";

export const metadata: Metadata = { title: "Seaded · StimTracker" };

export default function SettingsPage() {
  return (
    <>
      <SettingsView />
      <PasswordForm />
    </>
  );
}
