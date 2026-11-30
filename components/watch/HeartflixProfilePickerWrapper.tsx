"use client";

/**
 * HeartflixProfilePickerWrapper
 * Client-side wrapper that integrates HeartflixProfilePicker with WatchContext.
 * Rendered inside WatchProvider in the layout.
 */

import { useCallback } from "react";
import { useWatch } from "@/components/watch/WatchContext";
import { HeartflixProfilePicker } from "@/components/watch/HeartflixProfilePicker";

export function HeartflixProfilePickerWrapper() {
  const { showProfilePicker, setShowProfilePicker } = useWatch();

  const handleDismiss = useCallback(() => {
    setShowProfilePicker(false);
  }, [setShowProfilePicker]);

  return (
    <HeartflixProfilePicker
      forceOpen={showProfilePicker}
      onDismiss={handleDismiss}
    />
  );
}
