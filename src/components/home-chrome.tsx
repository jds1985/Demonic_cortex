import Link from "next/link";
import type { ReactNode } from "react";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/chapters", label: "Chapters" },
  { href: "/characters", label: "Characters" },
  { href: "/journal", label: "Journal" },
  { href: "/store", label: "Store" },
] as const;

export function HomeChrome({
  current,
  title = "Demonic Cortex",
  children,
}: {
  current: (typeof LINKS)[number]["href"];
  title?: string;
  children?: ReactNode;
}) {
  return (
    <div className="home-stage">
      <picture className="home-hero">
        <source
          media="(min-width: 44rem)"
          srcSet="/art/home/hero-desktop-1280.webp 1280w, /art/home/hero-desktop.webp 1920w"
          sizes="100vw"
        />
        <img
          src="/art/home/hero-phone.webp"
          srcSet="/art/home/hero-phone-720.webp 720w, /art/home/hero-phone.webp 1080w"
          sizes="100vw"
          alt="Rayne stands among a murder of crows under a crimson sky."
          width={1080}
          height={1920}
        />
      </picture>

      <h1 className="home-brand">
        <img src="/art/home/logo.webp" width={1396} height={378} alt={title} />
      </h1>

      {children}

      <div className="home-bottom">
        <nav className="home-nav" aria-label="Primary">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={link.href === current ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
