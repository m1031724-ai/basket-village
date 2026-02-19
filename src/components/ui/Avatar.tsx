"use client";

import Image from "next/image";

interface AvatarProps {
  src: string | null;
  alt: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const sizeMap = {
  sm: 32,
  md: 40,
  lg: 64,
  xl: 96,
};

const sizeClasses = {
  sm: "w-8 h-8",
  md: "w-10 h-10",
  lg: "w-16 h-16",
  xl: "w-24 h-24",
};

export function Avatar({ src, alt, size = "md", className = "" }: AvatarProps) {
  if (!src) {
    return (
      <div
        className={`${sizeClasses[size]} rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold ${className}`}
      >
        {alt.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={sizeMap[size]}
      height={sizeMap[size]}
      className={`${sizeClasses[size]} rounded-full object-cover ${className}`}
    />
  );
}
