import Link from "next/link";
import Logo from "@/components/Logo";
import styles from "./StatusPage.module.css";

// A full page for when the requested page cannot be shown: an unknown
// address, or a page that crashed. Says what happened and how to go on.
export default function StatusPage({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  // Extra actions, e.g. "Proovi uuesti". The link to the Today page is always there.
  children?: React.ReactNode;
}) {
  return (
    <main className={styles.page}>
      <Logo size={56} className={styles.logo} />
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.text}>{text}</p>
      <div className={styles.actions}>
        {children}
        <Link className={styles.home} href="/">
          Ava Täna leht
        </Link>
      </div>
    </main>
  );
}
