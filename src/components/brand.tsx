import Link from "next/link";

export function BrandMark({ className = "h-20 w-20" }: { className?: string }) {
  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-[10px] ${className}`}
    >
      <img
        src="/brand.png"
        alt="Thrifted & Branded logo"
        className="h-[90%] w-[90%] object-contain"
        loading="eager"
        decoding="sync"
      />
    </span>
  );
}

export function Brand({
  href = "/dashboard",
  compact = false,
}: {
  href?: string;
  compact?: boolean;
}) {
  return (
    <Link href={href} className="flex items-center gap-3">
      <BrandMark className={compact ? "h-16 w-16" : "h-20 w-20"} />
      <span className="min-w-0">
        <span
          className={`block font-display leading-tight text-ink ${
            compact ? "text-[14.5px]" : "text-[15.5px]"
          }`}
        >
          Thrifted &amp; Branded
          <br />
          Surplus Clothing
        </span>
        <span
          className={`mt-1 block whitespace-nowrap font-medium uppercase text-muted ${
            compact
              ? "text-[7.5px] tracking-[0.14em]"
              : "text-[8.5px] tracking-[0.22em]"
          }`}
        >
          Inventory Management System
        </span>
      </span>
    </Link>
  );
}
