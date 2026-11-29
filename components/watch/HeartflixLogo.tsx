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
      width={120}
      height={27}
      className={`inline-block shrink-0 select-none object-contain ${className}`}
      draggable={false}
    />
  );
}
