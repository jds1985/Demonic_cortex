import Link from "next/link";
import type { ReactNode } from "react";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/chapters", label: "Chapters" },
  { href: "/characters", label: "Characters" },
  { href: "/journal", label: "Journal" },
  { href: "/store", label: "Store" },
] as const;

const SOCIALS = [
  { name: "X", icon: IconX },
  { name: "Instagram", icon: IconInstagram },
  { name: "YouTube", icon: IconYouTube },
  { name: "Facebook", icon: IconFacebook },
  { name: "TikTok", icon: IconTikTok },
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
        <ul className="home-socials" aria-label="Social accounts, coming soon">
          {SOCIALS.map(({ name, icon: Icon }) => (
            <li key={name}>
              <span className="home-social-mark" role="img" aria-label={`${name}, coming soon`}>
                <Icon />
              </span>
            </li>
          ))}
        </ul>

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

function IconX() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M14.7 10.3 22 2h-2.2l-6.4 7.2L8.3 2H2l7.8 11.1L2 22h2.2l7-7.9L15.7 22H22l-7.3-11.7zm-1.2 1.4-.8-1.2L5.1 3.5h2.7l5.2 7.4.8 1.2 6.9 9.9h-2.7l-5.5-7.9z" />
    </svg>
  );
}

function IconInstagram() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3H8zm9.2 1.3a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4zM12 8.2A3.8 3.8 0 1 1 8.2 12 3.8 3.8 0 0 1 12 8.2zm0 2a1.8 1.8 0 1 0 1.8 1.8A1.8 1.8 0 0 0 12 10.2z" />
    </svg>
  );
}

function IconYouTube() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M23 12.2s0-3.2-.4-4.6a3 3 0 0 0-2.1-2.1C18.6 5 12 5 12 5s-6.6 0-8.5.5A3 3 0 0 0 1.4 7.6C1 9 1 12.2 1 12.2s0 3.2.4 4.6a3 3 0 0 0 2.1 2.1c1.9.5 8.5.5 8.5.5s6.6 0 8.5-.5a3 3 0 0 0 2.1-2.1c.4-1.4.4-4.6.4-4.6zM9.8 15.6V8.8l6.4 3.4-6.4 3.4z" />
    </svg>
  );
}

function IconFacebook() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M14.5 8.5V6.6c0-.8.5-1 1-1h1.7V3h-2.4C11.8 3 11 5.1 11 6.8v1.7H8.8V11H11v10h3.5V11h2.3l.4-2.5h-2.7z" />
    </svg>
  );
}

function IconTikTok() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M19.57 6.69A4.83 4.83 0 0 1 15.8 2.44V2h-3.45v13.67a2.89 2.89 0 1 1-2.1-2.78V9.4a6.34 6.34 0 1 0 5.55 6.27V8.73a8.19 8.19 0 0 0 4.76 1.52V6.85a4.86 4.86 0 0 1-1-.16z" />
    </svg>
  );
}
