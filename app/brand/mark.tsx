import styles from "./mark.module.css";

type MarkProps = {
  variant?: "empty" | "loading";
  className?: string;
};

export function Mark({ variant, className = "size-10" }: MarkProps) {
  return (
    <span
      aria-hidden="true"
      className={`${styles.frame} ${variant ? styles[variant] : ""} ${className}`}
    >
      <span className={styles.mark} />
    </span>
  );
}

export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-[0.32em] font-display font-bold tracking-tight">
      <Mark className="size-[1em]" />
      PORL
    </span>
  );
}
