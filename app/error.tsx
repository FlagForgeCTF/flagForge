"use client";
import { useEffect } from "react";
import Link from "next/link";
import PageMessage from "@/components/PageMessage";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageMessage title="This page failed to load" text="The problem is on our side. Try again, and tell us if it keeps happening.">
      <button onClick={reset} className="btn-primary">
        Try again
      </button>
      <Link href="/contact" className="btn-quiet">
        Contact support
      </Link>
    </PageMessage>
  );
}
