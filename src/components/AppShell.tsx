import BottomNav from "@/components/BottomNav";
import LanguageToggle from "@/components/LanguageToggle";
import Logo from "@/components/Logo";
import IntakeErrorBanner from "@/components/IntakeErrorBanner";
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
            <LanguageToggle />
            <ThemeToggle />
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
