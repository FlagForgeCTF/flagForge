import React from "react";
import Link from "next/link";
import Image from "next/image";
import logo from "@/public/flagforge-logo.png";

const groups = [
  {
    title: "Practice",
    links: [
      { name: "Challenges", href: "/problems" },
      { name: "Learning paths", href: "/paths" },
      { name: "Learn GRC", href: "/learn-grc" },
      { name: "Archives", href: "/archives" },
    ],
  },
  {
    title: "FlagForge",
    links: [
      { name: "About", href: "/about" },
      { name: "Resources", href: "/resources" },
      { name: "Contact", href: "/contact" },
      { name: "Privacy Policy", href: "/privacy-policy" },
      { name: "Licensing", href: "/licensing" },
    ],
  },
  {
    title: "Follow",
    links: [
      { name: "LinkedIn", href: "https://www.linkedin.com/company/flagforge/" },
      { name: "GitHub", href: "https://github.com/FlagForgeCTF/" },
      { name: "Instagram", href: "https://www.instagram.com/flag.forge/" },
    ],
  },
];

const external = { target: "_blank", rel: "noopener noreferrer" };

export default function Footer() {
  return (
    <footer className="border-t border-gray-700 text-gray-300">
      <div className="wrap grid gap-10 py-12 sm:grid-cols-3 lg:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="sm:col-span-3 lg:col-span-1">
          <Link href="/" className="inline-flex items-center gap-2.5 text-white">
            <Image src={logo} alt="" height={40} width={40} className="h-10 w-10 object-contain" />
            <span className="text-xl font-extrabold tracking-tight">FlagForge</span>
          </Link>
          <p className="mt-4 max-w-xs">Free capture the flag challenges, built in Nepal.</p>
          <p className="mt-4 text-sm">
            © {new Date().getFullYear()} FlagForge. Maintained by{" "}
            <Link href="https://www.linkedin.com/company/shyenasec/" {...external} className="link">
              Shyena
            </Link>
            .
          </p>
        </div>
        {groups.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="font-semibold tracking-normal text-white">{group.title}</h2>
            <ul className="mt-2">
              {group.links.map((link) => (
                <li key={link.name}>
                  <Link href={link.href} {...(link.href.startsWith("http") ? external : {})} className="inline-block py-1.5 hover:text-white hover:underline hover:underline-offset-4">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
