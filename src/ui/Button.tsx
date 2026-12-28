import type { ComponentProps } from "react";
import styles from "./Button.module.css";

type Kind = "bar" | "danger" | "restart" | "quiet" | "link" | "restore";

interface ButtonProps extends Omit<ComponentProps<"button">, "className" | "type"> {
  kind?: Kind;
}

export function Button({ kind, ...rest }: ButtonProps) {
  const look = kind ? `${styles.button} ${styles[kind]}` : styles.button;
  return <button type="button" className={look} {...rest} />;
}
