"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import PageMessage from "@/components/PageMessage";

export default function UnauthorizedPage() {
  const handleSignOut = async () => {
    await signOut({ redirect: true, callbackUrl: "/authentication" });
  };

  return (
    <PageMessage
      title="Your account can't open this page"
      text="It needs an admin role. Sign in with an admin account, or ask the team for access."
    >
      <button onClick={handleSignOut} className="btn-primary">
        Sign out and switch account
      </button>
      <Link href="/" className="btn-quiet">
        Go home
      </Link>
      <Link href="/contact" className="link px-2 py-2">
        Contact support
      </Link>
    </PageMessage>
  );
}
