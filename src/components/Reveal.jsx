import { useInView } from "react-intersection-observer";

// Aparece una sola vez al entrar en pantalla. El CSS la deja estática con prefers-reduced-motion.
export default function Reveal({ as: Tag = "div", delay = 0, className = "", children, ...rest }) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.15 });
  return (
    <Tag
      ref={ref}
      className={`reveal ${inView ? "is-in" : ""} ${className}`}
      style={{ "--delay": `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
