"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import logo from "@/public/flagforge-logo.png";
import { NavbarData, siteLinks, socialLinks } from "@/utils/data";
import { useSession } from "next-auth/react";
import { signOut } from "@/utils/auth";
import { cn } from "@/lib/utils";

const groupLinkClass =
  "flex min-h-11 items-center text-left text-lg text-gray-300 transition-colors hover:text-white aria-[current=page]:text-white";

// The four squares on the menu button; they draw together while the menu is open
const dots = [
  "left-0 top-0 bg-amber-400 group-aria-expanded:translate-x-px group-aria-expanded:translate-y-px",
  "right-0 top-0 bg-red-400 group-aria-expanded:-translate-x-px group-aria-expanded:translate-y-px",
  "bottom-0 right-0 bg-white group-aria-expanded:-translate-x-px group-aria-expanded:-translate-y-px",
  "bottom-0 left-0 bg-white group-aria-expanded:translate-x-px group-aria-expanded:-translate-y-px",
];

const Navbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const session = useSession();
  const [standing, setStanding] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = usePathname();
  const menuButton = useRef<HTMLButtonElement>(null);
  const signedIn = session.status === "authenticated";

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (session.status !== "authenticated") {
      setStanding("");
      setIsAdmin(false);
      return;
    }

    let active = true;
    const loadUserData = async () => {
      try {
        // Load user profile data
        const profileResponse = await fetch("/api/profile");
        if (profileResponse.ok) {
          const data = await profileResponse.json();
          const rankValue = typeof data?.rank === "number" ? data.rank : null;
          const level = typeof data?.level === "string" ? data.level : "";
          const match = level.match(/\[[^\]]+\]\[([^\]]+)\]/);
          const label = match?.[1] || level || "";
          const nextStanding = rankValue ? `Rank #${rankValue}` : label;
          if (active) setStanding(nextStanding);
        }

        // Load user role data
        const roleResponse = await fetch("/api/user/role");
        if (roleResponse.ok) {
          const roleData = await roleResponse.json();
          if (active) setIsAdmin(roleData.isAdmin || false);
        }
      } catch (error) {
        if (active) {
          setStanding("");
          setIsAdmin(false);
        }
      }
    };

    loadUserData();
    return () => {
      active = false;
    };
  }, [session.status]);

  const renderLink = (href: string, name: string, className: string) => {
    const isCurrent =
      pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)) || (name === "Learn" && pathname.startsWith("/learn-grc"));
    return (
      <Link
        href={href}
        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        aria-current={isCurrent ? "page" : undefined}
        className={className}
      >
        {name}
      </Link>
    );
  };

  const menuLinks = [
    ...NavbarData.map(({ href, tags }) => ({ href: href === "/home" && !signedIn ? "/" : href, name: tags })),
    signedIn ? { href: "/profile", name: "Profile" } : { href: "/authentication", name: "Sign in" },
  ];

  return (
    <header
      className="sticky top-0 z-50 h-20"
      onClick={(e) => {
        // Also covers a link to the page already open, where the path does not change
        if ((e.target as Element).closest("a")) setOpen(false);
      }}
      onBlur={(e) => {
        // Tabbing past the last link would land on the page hidden behind the menu
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-background from-60% to-transparent" />

      <div className="wrap relative z-10 flex h-20 items-center gap-2">
        <Link href="/" className="mr-auto flex h-11 items-center gap-2.5">
          <Image src={logo} alt="" height={36} width={36} className="h-9 w-9 object-contain" />
          <span className="text-xl font-extrabold tracking-tight">FlagForge</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center lg:flex">
          <ul className="flex">
            {NavbarData.filter(({ tags }) => tags !== "Home" && tags !== "Blog").map(({ href, tags }) => (
              <li key={href}>
                {renderLink(href, tags, "flex h-11 items-center px-4 font-semibold text-gray-300 transition-colors hover:text-white aria-[current=page]:text-white")}
              </li>
            ))}
          </ul>
        </nav>

        {signedIn ? (
          <Link href="/profile" className="mx-2 flex min-h-11 items-center gap-2.5 max-[359px]:hidden" aria-label="Your profile">
            <Image src={session.data?.user?.image ?? logo} alt="" height={36} width={36} className="h-9 w-9 rounded-full object-cover" />
            <span className="leading-tight max-sm:hidden">
              <span className="block max-w-36 truncate text-sm font-semibold">{session.data?.user?.name ?? "Account"}</span>
              <span className="block text-xs text-gray-300">{standing}</span>
            </span>
          </Link>
        ) : (
          <Link href="/authentication" className="btn-pill mx-2 h-11 bg-white px-5 text-gray-950 hover:bg-amber-400 max-sm:hidden">
            Sign in
          </Link>
        )}

        <button
          ref={menuButton}
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(!open)}
          className="btn-pill btn-pill-quiet group h-11 px-4"
        >
          <span aria-hidden="true" className="relative h-4 w-4">
            {dots.map((dot) => (
              <span key={dot} className={cn("absolute h-[7px] w-[7px] rounded-[2.5px] transition-transform duration-300", dot)} />
            ))}
          </span>
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <div id="site-menu" hidden={!open} className="fixed inset-0 overflow-y-auto overscroll-contain bg-background/90 backdrop-blur-xl">
        <nav
          aria-label="All pages"
          className="wrap grid gap-12 pb-14 pt-28 lg:grid-cols-[1fr_2.2fr] lg:gap-20 lg:pt-36"
        >
          <ul className="space-y-1">
            {menuLinks.map(({ href, name }) => (
              <li key={href}>
                {renderLink(
                  href,
                  name,
                  "inline-flex min-h-[3.25rem] items-center text-3xl font-bold tracking-[-0.02em] transition-colors hover:text-amber-400 aria-[current=page]:text-amber-400 sm:text-4xl"
                )}
              </li>
            ))}
          </ul>

          <div className="grid gap-x-10 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
            {[...siteLinks, { title: "Follow", links: socialLinks }].map((group) => (
              <div key={group.title}>
                <h2 className="font-semibold tracking-normal text-amber-400">{group.title}</h2>
                <ul className="mt-2">
                  {group.links.map(({ href, name }) => (
                    <li key={href}>{renderLink(href, name, groupLinkClass)}</li>
                  ))}
                </ul>
              </div>
            ))}

            {signedIn && (
              <div>
                <h2 className="font-semibold tracking-normal text-amber-400">Account</h2>
                <p className="mt-2 truncate text-gray-300">{session.data?.user?.email}</p>
                <ul>
                  {isAdmin && <li>{renderLink("/roles/developers/admins", "Admin dashboard", groupLinkClass)}</li>}
                  <li>
                    <button type="button" onClick={() => signOut()} className={groupLinkClass}>
                      Sign out
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
