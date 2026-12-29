import type { PointerEvent as ReactPointerEvent } from "react";
import { PointerSensor } from "@dnd-kit/core";

/**
 * PointerSensor restricted to mouse so TouchSensor exclusively governs touch
 * gestures with a 180ms activation delay — scrolling on mobile never locks.
 */
export class MouseOnlyPointerSensor extends PointerSensor {
  static activators = [
    {
      eventName: "onPointerDown" as const,
      handler: ({ nativeEvent: event }: ReactPointerEvent) =>
        event.isPrimary && event.button === 0 && event.pointerType === "mouse",
    },
  ];
}

export const TOUCH_ACTIVATION = { delay: 180, tolerance: 6 } as const;
