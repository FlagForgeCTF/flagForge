import React from "react";
import Link from "next/link";
import GlowName from "@/components/GlowName";
import { siteLinks, socialLinks } from "@/utils/data";

const linkClass = "inline-flex min-h-11 items-center transition-colors hover:text-white";
const external = { target: "_blank", rel: "noopener noreferrer" };

export default function Footer() {
  return (
    <footer className="relative overflow-x-clip border-t border-gray-700 bg-background text-gray-300">
      <div className="wrap grid grid-cols-2 gap-x-8 gap-y-10 pt-16 lg:grid-cols-[2.2fr_1fr_1fr_1fr]">
        <div className="col-span-2 leading-7 lg:col-span-1">
          <p className="max-w-sm text-lg text-white">Free capture the flag challenges, built in Nepal.</p>
          <p className="mt-4">
            <a href="mailto:info@flagforgectf.com" className={linkClass}>
              info@flagforgectf.com
            </a>
          </p>
          <ul className="flex flex-wrap gap-x-6">
            {socialLinks.map(({ name, href }) => (
              <li key={name}>
                <a href={href} {...external} className={linkClass}>
                  {name}
                </a>
              </li>
            ))}
          </ul>
          <Link href="/problems" className="btn-pill btn-pill-quiet mt-6 h-[3.25rem] px-[1.6rem]">
            Browse challenges
          </Link>
        </div>
        {siteLinks.map((group) => (
          <nav key={group.title} aria-label={group.title} className="first-of-type:max-lg:row-span-2">
            <p className="font-semibold text-white">{group.title}</p>
            <ul className="mt-2">
              {group.links.map(({ name, href }) => (
                <li key={name}>
                  <Link href={href} className={linkClass}>
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="wrap">
        <GlowName />
      </div>

      <div className="border-t border-gray-700">
        <p className="wrap py-6 text-sm">
          © {new Date().getFullYear()} FlagForge. Maintained by{" "}
          <a href="https://www.linkedin.com/company/shyenasec/" {...external} className="link">
            Shyena
          </a>
          .
        </p>
      </div>
    </footer>
  );
}
