"use client";

import { useId } from "react";
import { motion } from "framer-motion";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  /** Accessible name of the group; shown above the control unless `hideLabel` is set */
  label: string;
  hideLabel?: boolean;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange?: (value: T) => void;
  /** Dims the control and blocks interaction (the selected option stays visible) */
  disabled?: boolean;
  variant?: "filter" | "tabs";
}

// Visual presets: "filter" (compact, full width — Descargas) and "tabs" (pill tabs — Créditos)
const VARIANTS = {
  filter: {
    group: "w-full bg-slate-900 p-1 rounded-xl border border-slate-800",
    option: "flex-1 py-1.5 rounded-lg",
    pill: "rounded-lg",
    damping: 30,
  },
  tabs: {
    group: "bg-slate-950/60 p-1 rounded-2xl border border-slate-800/60",
    option: "px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider",
    pill: "rounded-xl shadow-md",
    damping: 50,
  },
} as const;

/**
 * Row of mutually exclusive buttons with an animated amber "pill" behind the selected one.
 */
export default function SegmentedControl<T extends string>({
  label,
  hideLabel = false,
  options,
  value,
  onChange,
  disabled = false,
  variant = "filter",
}: SegmentedControlProps<T>) {
  const id = useId();
  const labelId = `${id}-label`;
  const styles = VARIANTS[variant];

  const group = (
    <div
      role="group"
      aria-labelledby={hideLabel ? undefined : labelId}
      aria-label={hideLabel ? label : undefined}
      className={`relative flex gap-1 transition-all duration-300 ${styles.group} ${disabled ? "opacity-40 pointer-events-none" : ""}`}
    >
      {options.map((option) => {
        const isSelected = option.value === value;
        // Selected text color: dark over the amber pill, amber over the dimmed static background
        const stateClass = isSelected
          ? disabled
            ? "bg-slate-800 text-amber-500 cursor-not-allowed"
            : "text-slate-950 font-extrabold"
          : "text-slate-400 hover:text-slate-200";

        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            aria-pressed={isSelected}
            onClick={() => onChange?.(option.value)}
            className={`relative z-0 transition-colors duration-200 ${styles.option} ${stateClass}`}
          >
            {option.label}
            {isSelected && !disabled && (
              <motion.div
                layoutId={`${id}-pill`}
                className={`absolute inset-0 -z-10 bg-amber-500 ${styles.pill}`}
                transition={{ type: "spring", stiffness: 380, damping: styles.damping }}
              />
            )}
          </button>
        );
      })}
    </div>
  );

  if (hideLabel) return group;

  return (
    <div className="space-y-2">
      <p id={labelId} className="text-amber-500 text-center">{label}</p>
      {group}
    </div>
  );
}
