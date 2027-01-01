"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import Loading from "@/components/loading";

const ADMIN = "/roles/developers/admins";
const MENU = [
  [{ name: "Overview", href: ADMIN }],
  [
    { name: "Challenges", href: `${ADMIN}/manage-challenges` },
    { name: "New challenge", href: `${ADMIN}/uploads` },
    { name: "Courses", href: `${ADMIN}/paths` },
    { name: "Labs", href: `${ADMIN}/labs` },
    { name: "Add a resource", href: "/resources/upload" },
  ],
  [
    { name: "Event results", href: `${ADMIN}/event-scoreboards` },
    { name: "Past challenges", href: `${ADMIN}/archives` },
  ],
  [
    { name: "Give badges", href: `${ADMIN}/badges` },
    { name: "Badge designs", href: `${ADMIN}/badge-templates` },
  ],
];

/** The frame of every admin page: checks the role once, then shows the menu beside the page. */
const AdminShell = ({ children }: { children: React.ReactNode }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { status } = useSession();
  const [allowed, setAllowed] = useState(false);
  const menu = useRef<HTMLElement>(null);

  // Once let in, a page stays open even if the session ends, so nothing half-written disappears. The API checks every request.
  useEffect(() => {
    if (allowed || status === "loading") return;
    if (status === "unauthenticated") return router.push("/authentication");
    fetch("/api/auth/check-admin", { cache: "no-store" })
      .then((res) => res.json().then((data) => res.ok && data.isAdmin))
      .catch(() => false)
      .then((isAdmin) => (isAdmin ? setAllowed(true) : router.push("/unauthorized")));
  }, [allowed, status, router]);

  // On a phone the menu is a sideways row: bring the open page's tab into it
  useEffect(() => {
    const row = menu.current;
    const open = row?.querySelector<HTMLElement>("[aria-current]");
    if (row && open) row.scrollLeft = open.offsetLeft - 16;
  }, [pathname, allowed]);

  if (!allowed) return <Loading />;

  const leave = async () => {
    await signOut({ redirect: false });
    setAllowed(false); // the check above then opens the sign-in page
  };

  const item = "flex min-h-11 shrink-0 items-center whitespace-nowrap rounded px-3 font-semibold";
  return (
    <div className="wrap lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10 xl:gap-16">
      <nav
        ref={menu}
        aria-label="Admin"
        className="tab-row relative -mx-4 px-4 pt-2 lg:sticky lg:top-20 lg:mx-0 lg:max-h-[calc(100svh-5rem)] lg:flex-col lg:self-start lg:overflow-y-auto lg:px-0.5 lg:pb-6 lg:pt-10"
      >
        {MENU.map((group) => (
          <ul key={group[0].name} className="flex gap-1 lg:mb-5 lg:flex-col">
            {group.map(({ name, href }) => (
              <li key={href}>
                <Link href={href} aria-current={pathname === href ? "page" : undefined} className={`${item} ${pathname === href ? "bg-amber-400 text-gray-950" : "text-gray-300 hover:text-amber-400"}`}>
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        ))}
        <button type="button" data-leave onClick={leave} className={`${item} text-gray-300 hover:text-amber-400`}>
          Sign out
        </button>
      </nav>
      <div className="min-w-0 pb-20">{children}</div>
    </div>
  );
};

export default AdminShell;
