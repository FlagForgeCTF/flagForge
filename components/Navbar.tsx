"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import logo from "@/public/flagforge-logo.png";
import { CgMenuRightAlt } from "react-icons/cg";
import { NavbarData } from "@/utils/data";
import { NavbarItems } from "@/interfaces";
import { useSession } from "next-auth/react";
import { signOut } from "@/utils/auth";
import { cn } from "@/lib/utils";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ShieldCheck } from "lucide-react";

const menuItemClass = "flex min-h-10 cursor-pointer items-center gap-2 rounded-md px-3 text-sm font-semibold";

const Navbar: React.FC = () => {
  const [open, setOpen] = useState(false);
  const session = useSession();
  const [standing, setStanding] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = usePathname();
  const pendingCloseRef = React.useRef(false);
  const closeTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMobileItemClick = () => {
    pendingCloseRef.current = true;
  };

  const handleMobileSignOut = async () => {
    handleMobileItemClick();
    await signOut();
  };

  const handleSheetOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      pendingCloseRef.current = false;
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
        closeTimeoutRef.current = null;
      }
    }
  };

  React.useEffect(() => {
    if (!pendingCloseRef.current) return;
    pendingCloseRef.current = false;
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }
    closeTimeoutRef.current = setTimeout(() => setOpen(false), 200);
  }, [pathname]);

  React.useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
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

  const links = NavbarData.filter((item) => session.status === "authenticated" || item.tags !== "Home");

  const renderLink = ({ href, tags }: NavbarItems, className: string) => {
    const isExternal = href.startsWith("http");
    const isCurrent = pathname === href || pathname.startsWith(`${href}/`) || (href === "/paths" && pathname.startsWith("/learn-grc"));
    return (
      <li key={href}>
        <Link
          href={href}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
          aria-current={isCurrent ? "page" : undefined}
          className={cn(
            "flex items-center font-semibold transition-colors hover:text-amber-400",
            isCurrent && "text-amber-400",
            className
          )}
        >
          {tags}
        </Link>
      </li>
    );
  };

  return (
    <header className="sticky top-0 z-50 bg-background">
      <nav className="wrap flex h-16 items-center justify-between gap-4" aria-label="Main">
        <Link href="/" className="flex items-center gap-2.5 rounded-md">
          <Image src={logo} alt="" height={36} width={36} className="h-9 w-9 object-contain" />
          <span className="text-xl font-extrabold tracking-tight">FlagForge</span>
        </Link>

        <div className="hidden items-center gap-2 lg:flex">
          <ul className="flex items-center gap-5">{links.map((item) => renderLink(item, "min-h-10 px-1 text-[0.95rem]"))}</ul>

          {session.status === "authenticated" ? (
            <DropdownMenu>
              <DropdownMenuTrigger className="flex min-h-9 items-center gap-2.5 rounded px-2 text-left transition-colors hover:bg-gray-800">
                <Image
                  src={session.data?.user?.image ?? logo}
                  alt=""
                  height={32}
                  width={32}
                  className="h-8 w-8 rounded-full object-cover"
                />
                <span className="leading-tight">
                  <span className="block max-w-36 truncate text-sm font-semibold">{session.data?.user?.name ?? "Account"}</span>
                  <span className="block text-xs">{standing}</span>
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="mt-1 w-52 p-1" align="end">
                <DropdownMenuItem asChild>
                  <Link href="/profile" className={menuItemClass}>
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/home" className={menuItemClass}>
                    Home
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link href="/roles/developers/admins" className={menuItemClass}>
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      Admin dashboard
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={async () => await signOut()} className={menuItemClass}>
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/authentication" className="btn-primary ml-3 min-h-10 px-4">
              Sign in
            </Link>
          )}
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <Sheet open={open} onOpenChange={handleSheetOpenChange}>
            <SheetTrigger asChild>
              <button
                aria-label="Open navigation menu"
                className="flex h-11 w-11 items-center justify-center rounded transition-colors hover:bg-gray-800"
              >
                <CgMenuRightAlt className="text-2xl" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] overflow-y-auto border-none bg-background p-0 sm:w-[400px]">
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              <SheetDescription className="sr-only">
                Access site navigation links, user profile, and session controls.
              </SheetDescription>
              <div className="flex min-h-full flex-col p-4 pt-14">
                <nav className="flex-1" aria-label="Mobile">
                  <ul className="space-y-1" onClick={handleMobileItemClick}>{links.map((item) => renderLink(item, "min-h-12 px-1 text-2xl font-extrabold"))}</ul>
                </nav>

                {session.status === "unauthenticated" && (
                  <Link href="/authentication" onClick={handleMobileItemClick} className="btn-primary mt-6 w-full">
                    Sign in
                  </Link>
                )}

                {session.status === "authenticated" && (
                  <div className="mt-8">
                    <div className="flex items-center gap-3 px-3">
                      <Image
                        src={session.data?.user?.image ?? logo}
                        alt=""
                        height={44}
                        width={44}
                        className="h-11 w-11 rounded-full object-cover"
                      />
                      <div className="min-w-0 text-sm">
                        <p className="truncate font-semibold">{session.data?.user?.name}</p>
                        <p className="truncate">{session.data?.user?.email}</p>
                        <p>{standing}</p>
                      </div>
                    </div>
                    <div className="mt-4 space-y-2">
                      <Link href="/profile" onClick={handleMobileItemClick} className="btn-quiet w-full">
                        Profile
                      </Link>
                      {isAdmin && (
                        <Link href="/roles/developers/admins" onClick={handleMobileItemClick} className="btn-quiet w-full">
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                          Admin dashboard
                        </Link>
                      )}
                      <button onClick={handleMobileSignOut} className="btn w-full hover:bg-gray-800">
                        Sign out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
