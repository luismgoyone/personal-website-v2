import Link from "next/link";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { getPosts } from "@/lib/posts";
import { personalInfo } from "@/lib/data";
import { cn } from "@/lib/utils";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function SiteHeader({ current }: { current?: "writing" | "archive" }) {
  const hasPosts = getPosts().length > 0;
  const navClass = (page: string) =>
    cn("transition-colors hover:text-foreground", current === page ? "text-foreground" : "text-muted");

  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <Link href="/" className="flex items-center gap-2.5 text-[17px] font-semibold tracking-[-0.01em]">
        {/* The site icon: "lg" set in Schibsted Grotesk on a square of the accent. */}
        <svg aria-hidden="true" viewBox="0 0 512 512" className="size-[26px] text-accent">
          <rect width="512" height="512" fill="currentColor" />
          <path fill="var(--background)" d="M170.1 345.6Q146.3 345.6 134.6 334.9Q122.9 324.2 122.9 303V97.3H180.9V295Q180.9 300.6 182.5 302.4Q184.1 304.2 189.2 304.2H201.5V345.6ZM292.9 414.7Q248.2 414.7 226.4 403.2Q204.5 391.6 204.5 367.5Q204.5 352.3 212.4 343.7Q220.2 335 231.7 331.4Q225.6 326.8 222.2 320.2Q218.8 313.7 218.8 306Q218.8 295.6 225.3 287.9Q231.8 280.2 244 276.6Q230.9 268.3 223.6 255.4Q216.3 242.5 216.3 226.2Q216.3 207.1 226.2 192.7Q236.2 178.3 254 170.3Q271.7 162.3 295.1 162.3Q318.6 162.3 336.3 170.3Q354 178.3 364 192.7Q374 207.1 374 226.3Q374 245.2 364.1 259.5Q354.2 273.9 336.3 281.8Q318.5 289.8 294.9 289.8H284.3Q269.8 289.8 269.8 297.3Q269.8 304.4 284.7 304.4H321Q338.3 304.4 351 308.6Q363.8 312.8 372.3 320.4Q380.8 327.9 384.9 338Q389.1 348.1 389.1 359.8Q389.1 387.5 366.5 401.1Q344 414.7 297.7 414.7ZM294.4 379.4H298.7Q330.5 379.4 330.5 360.3Q330.5 353.1 325 348.2Q319.5 343.3 304.2 343.3H283.8Q275.9 343.3 268.8 347.5Q261.7 351.6 261.7 361.4Q261.7 370.5 269.7 375Q277.6 379.4 294.4 379.4ZM295.1 254.4Q306.9 254.4 313.4 247Q320 239.5 320 226.3Q320 213 313.4 205.5Q306.9 197.9 295.1 197.9Q283.5 197.9 276.9 205.5Q270.3 213 270.3 226.3Q270.3 239.5 276.9 247Q283.5 254.4 295.1 254.4ZM320.5 190.9V172.7Q320.5 151.5 332.2 140.8Q343.9 130 367.8 130H383.2V171.4H362.3Q357.2 171.4 355.6 173.2Q354.1 175.1 354.1 180.7V190.9Z" />
        </svg>
        {personalInfo.shortName}
      </Link>
      <nav aria-label="Primary" className="flex items-center gap-5 text-[15px]">
        {hasPosts && (
          <Link href="/writing" className={navClass("writing")} aria-current={current === "writing" ? "page" : undefined}>
            Writing
          </Link>
        )}
        <Link href="/archive" className={navClass("archive")} aria-current={current === "archive" ? "page" : undefined}>
          Archive
        </Link>
        <a href={`${basePath}/Luis_Goyone_Resume.pdf`} target="_blank" rel="noopener noreferrer" className={navClass("")}>
          Resume
        </a>
        <ThemeToggle />
      </nav>
    </header>
  );
}
