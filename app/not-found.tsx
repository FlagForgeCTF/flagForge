import Link from "next/link";
import PageMessage from "@/components/PageMessage";

export default function NotFound() {
  return (
    <PageMessage title="No flag here. This page doesn't exist." text="The link may be old, or the address has a typo.">
      <Link href="/problems" className="btn-primary">
        See all challenges
      </Link>
      <Link href="/" className="btn-quiet">
        Go home
      </Link>
      <Link href="/contact" className="link px-2 py-2">
        Contact support
      </Link>
    </PageMessage>
  );
}
