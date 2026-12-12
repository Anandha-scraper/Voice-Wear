import styles from "./FeatureNotice.module.css";
export function FeatureNotice({ title, description }: { title: string; description: string }) {
  return (
    <section className={styles.panel}>
      <p className={styles.label}>Voice Wear · Project scaffold</p>
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-4 max-w-2xl text-base leading-7">{description}</p>
      <p className="mt-6 text-sm text-[var(--color-muted)]">This feature is planned. Store operations are not enabled yet.</p>
    </section>
  );
}
