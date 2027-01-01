import React from "react";
import Link from "next/link";
import PageMessage from "@/components/PageMessage";

const AuthError = () => (
  <PageMessage title="Sign in to see this page" text="It belongs to your account, so we need to know who you are first.">
    <Link href="/authentication" className="btn-primary">
      Sign in
    </Link>
  </PageMessage>
);

export default AuthError;
