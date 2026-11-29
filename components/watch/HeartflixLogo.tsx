import React from "react";

export function HeartflixLogo({
  className = "h-6 w-auto",
}: {
  className?: string;
}) {
  return (
    <img
      src="/images/heartflix-logo.png"
      alt="HEARTFLIX"
      className={`select-none object-contain ${className}`}
      draggable={false}
    />
  );
}
