import BottomNav from "@/components/BottomNav";
import Logo from "@/components/Logo";
import IntakeErrorBanner from "@/components/IntakeErrorBanner";
import SettingsLink from "@/components/SettingsLink";
import SignOutButton from "@/components/SignOutButton";
import ThemeToggle from "@/components/ThemeToggle";
import styles from "./AppShell.module.css";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <span className={styles.brand}>
            <Logo size={28} />
            StimTracker
          </span>
          <div className={styles.actions}>
            <ThemeToggle />
            <SettingsLink />
            <SignOutButton />
          </div>
        </div>
      </header>
      <main className={styles.main}>
        <IntakeErrorBanner />
        {children}
      </main>
      <BottomNav />
    </>
  );
}
