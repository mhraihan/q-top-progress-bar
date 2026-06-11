import { useNavigation, useFetchers } from "react-router";
import { useEffect, useRef, useState } from "react";

export interface TopProgressBarProps {
  /**
   * Use a single solid color.
   */
  color?: string;
  /**
   * Use a gradient with two colors. Overrides `color` if provided.
   * Default: ["#008060", "#00c28a"]
   */
  gradient?: [string, string];
  /**
   * Custom CSS boxShadow.
   * Default: "0 1px 8px rgba(0, 128, 96, 0.5)"
   */
  boxShadow?: string;
  /**
   * Custom height.
   * Default: "3px"
   */
  height?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function TopProgressBar({
  color,
  gradient,
  boxShadow,
  height = "3px",
}: TopProgressBarProps) {
  const navigation = useNavigation();
  const fetchers = useFetchers();

  // Show progress if we are navigating OR if any fetcher is active
  const isNavigating =
    navigation.state !== "idle" || fetchers.some((f) => f.state !== "idle");

  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fadeRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isNavigating) {
      // Start the bar
      setProgress(10);
      setVisible(true);

      // Fake incremental progress: crawl toward 90%, never reaching it
      tickRef.current = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) return prev;
          // Slow down exponentially as we approach 90
          const remaining = 90 - prev;
          const step = Math.max(1, remaining * 0.08);
          return Math.min(90, prev + step);
        });
      }, 120);
    } else {
      // Navigation finished — complete the bar, then fade out
      if (tickRef.current) clearInterval(tickRef.current);
      setProgress(100);

      fadeRef.current = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 350);
    }

    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
      if (fadeRef.current) clearTimeout(fadeRef.current);
    };
  }, [isNavigating]);

  const activeGradient = !color && !gradient ? ["#008060", "#00c28a"] : gradient;
  const activeBoxShadow = boxShadow !== undefined ? boxShadow : (color ? "none" : "0 1px 8px rgba(0, 128, 96, 0.5)");

  let backgroundStr = "transparent";
  if (activeGradient && activeGradient.length === 2) {
    backgroundStr = `linear-gradient(90deg, ${activeGradient[0]}, ${activeGradient[1]})`;
  } else if (color) {
    backgroundStr = color;
  }

  const barStyles: React.CSSProperties = {
    position: "fixed",
    top: 0,
    left: 0,
    height,
    zIndex: 9999,
    background: backgroundStr,
    boxShadow: activeBoxShadow,
    transition: "width 200ms ease-out, opacity 300ms ease-out",
    pointerEvents: "none",
  };

  return (
    <div
      aria-hidden="true"
      role="progressbar"
      aria-valuenow={Math.round(progress)}
      style={{
        ...barStyles,
        width: `${progress}%`,
        opacity: visible ? 1 : 0,
      }}
    />
  );
}
