// Reconstructed from the production build (module 343075).
import { useEffect, useRef } from "react";
export function AnimateIn({ children, className = "", stagger = false, as: Tag = "div" }) {
  const s = useRef(null);
  useEffect(() => {
    const e = s.current;
    if (!e) {
      return;
    }
    if (stagger) {
      Array.from(e.children).forEach((e) => {
        e.classList.add("animate-in-hidden");
      });
    } else {
      e.classList.add("animate-in-hidden");
    }
    const a = new IntersectionObserver(
      (t) => {
        t.forEach((t) => {
          if (t.isIntersecting) {
            if (stagger) {
              Array.from(e.children).forEach((e) => {
                e.classList.add("is-visible");
              });
            } else {
              e.classList.add("is-visible");
            }
            a.unobserve(t.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" },
    );
    a.observe(e);
    return () => a.disconnect();
  }, [stagger]);
  return (
    <Tag ref={s} className={className}>
      {children}
    </Tag>
  );
}
