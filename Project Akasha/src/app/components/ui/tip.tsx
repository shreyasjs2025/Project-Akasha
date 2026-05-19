import * as React from "react";
import { Tooltip, TooltipTrigger, TooltipContent } from "./tooltip";

/**
 * Wraps children in a forwardRef that strips Figma inspector props (_fgT, _fgS, _fgB, etc.)
 * before they reach DOM elements via Radix's asChild Slot mechanism.
 * 
 * IMPORTANT: Composes event handlers (on*) from both Radix (parent) and the child element
 * so that e.g. Radix's tooltip onClick doesn't replace the button's onClick.
 */
const SafeTriggerChild = React.forwardRef<
  HTMLElement,
  React.PropsWithChildren<Record<string, unknown>>
>(function SafeTriggerChild(props, ref) {
  const safe: Record<string, unknown> = {};
  for (const key in props) {
    if (key !== "children" && !key.startsWith("_fg")) {
      safe[key] = (props as Record<string, unknown>)[key];
    }
  }
  const child = (props as { children?: React.ReactNode }).children;
  if (React.isValidElement(child)) {
    const childProps = (child as React.ReactElement<Record<string, unknown>>).props;
    // Compose event handlers: call BOTH the child's handler and Radix's handler
    const merged: Record<string, unknown> = { ...safe, ref };
    for (const key in merged) {
      if (
        key.startsWith("on") &&
        typeof merged[key] === "function" &&
        typeof childProps[key] === "function"
      ) {
        const radixHandler = merged[key] as (...args: unknown[]) => void;
        const childHandler = childProps[key] as (...args: unknown[]) => void;
        merged[key] = (...args: unknown[]) => {
          childHandler(...args);
          radixHandler(...args);
        };
      }
    }
    return React.cloneElement(child as React.ReactElement<Record<string, unknown>>, merged);
  }
  return <span ref={ref as React.Ref<HTMLSpanElement>} {...safe}>{child}</span>;
});

/**
 * Lightweight anchored-tooltip wrapper for icon buttons.
 * Wraps a single child (the trigger) and shows `label` after
 * the standard 400 ms delay defined in TooltipProvider.
 *
 * Usage:
 *   <Tip label="Settings" side="bottom">
 *     <button>...</button>
 *   </Tip>
 */
export function Tip({
  children,
  label,
  side = "top",
  sideOffset = 6,
  align = "center",
  ...rest
}: {
  children: React.ReactNode;
  label: string;
  side?: "top" | "bottom" | "left" | "right";
  sideOffset?: number;
  align?: "start" | "center" | "end";
  [key: string]: unknown;
}) {
  // Consume and discard any Figma inspector props from rest
  void rest;
  if (!label) return <>{children}</>;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <SafeTriggerChild>{children}</SafeTriggerChild>
      </TooltipTrigger>
      <TooltipContent side={side} sideOffset={sideOffset} align={align}>
        {label}
      </TooltipContent>
    </Tooltip>
  );
}