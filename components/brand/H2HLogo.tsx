import React from "react";

export const H2H_LOGO_URL =
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Hearts2Hearts_logo.svg/960px-Hearts2Hearts_logo.svg.png?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail";

interface H2HLogoProps {
  className?: string;
  alt?: string;
}

export function H2HLogo({
  className = "h-8 w-auto",
  alt = "Hearts2Hearts official logo",
}: H2HLogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={H2H_LOGO_URL}
      alt={alt}
      className={`object-contain select-none ${className}`}
    />
  );
}
