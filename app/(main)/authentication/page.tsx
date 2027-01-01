"use client";
import React, { useEffect, useState } from "react";
import { signIn, useSession } from "next-auth/react";
import { FcGoogle } from "react-icons/fc";
import { useRouter, useSearchParams } from "next/navigation";
import CatBox from "@/components/CatBox";
import Link from "next/link";

const AuthPage = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams?.get("error");
  const callbackUrl = searchParams?.get("callbackUrl") || "/home";
  const [errorStatus, setErrorStatus] = useState<string | null>(errorParam);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const { data: session, status: sessionStatus } = useSession();

  // If the user backs out of Google OAuth, the page may be restored from the
  // back/forward cache with the button still stuck on "Signing In..."
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) setIsSigningIn(false);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  const getErrorMessage = (errorType: string) => {
    switch (errorType) {
      case "OAuthSignin":
      case "OAuthCallback":
      case "OAuthCreateAccount":
      case "EmailCreateAccount":
      case "Callback":
        return "Google sign-in didn't finish. Try again.";
      case "OAuthAccountNotLinked":
        return "This email is already linked to another sign-in. Use the account you signed up with.";
      case "EmailSignin":
        return "The e-mail link is invalid or has expired.";
      case "CredentialsSignin":
        return "Those details didn't match an account. Check them and try again.";
      case "SessionRequired":
        return "Sign in to see that page.";
      default:
        return "Sign-in failed. Try again, and contact us if it keeps happening.";
    }
  };

  useEffect(() => {
    setErrorStatus(errorParam);
  }, [errorParam]);

  useEffect(() => {
    if (sessionStatus === "authenticated" && !errorStatus) {
      router.replace(callbackUrl);
    }
  }, [sessionStatus, router, errorStatus, callbackUrl]);

  if (sessionStatus === "authenticated" && !errorStatus) {
    return null;
  }

  return (
    <div className="grid lg:min-h-[calc(100svh-5rem)] lg:grid-cols-2">
      <CatBox className="cat-side h-72 lg:h-auto" />
      <div className="mx-auto w-full max-w-md self-center px-4 py-12">
        <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-5xl">Sign in to FlagForge</h1>
        <p className="mt-3 text-gray-600 dark:text-gray-300">
          You need an account to submit flags and score points. Reading challenges is open to everyone.
        </p>

        {errorStatus && (
          <div role="alert" className="mt-6 rounded-md bg-red-100 p-4 text-red-950 dark:bg-red-950 dark:text-red-50">
            <p>{getErrorMessage(errorStatus)}</p>
            <button onClick={() => setErrorStatus(null)} className="mt-1 py-1 text-sm font-semibold underline underline-offset-4">
              Dismiss
            </button>
          </div>
        )}

        <button
          onClick={() => {
            setIsSigningIn(true);
            signIn("google");
          }}
          disabled={isSigningIn}
          className="btn mt-8 min-h-14 w-full bg-white text-lg text-gray-950 hover:bg-amber-400"
        >
          <span className="p-1">
            <FcGoogle className="text-lg" aria-hidden="true" />
          </span>
          {isSigningIn ? "Opening Google" : "Sign in with Google"}
        </button>
        <Link
          href="/home"
          onClick={(e) => {
            if (isSigningIn) {
              e.preventDefault();
            }
          }}
          aria-disabled={isSigningIn}
          tabIndex={isSigningIn ? -1 : 0}
          className="btn mt-2 w-full hover:bg-gray-200 aria-disabled:opacity-60 dark:hover:bg-gray-800"
        >
          Return to home
        </Link>

        <p className="mt-6 text-sm text-gray-600 dark:text-gray-300">
          By signing in you agree to the{" "}
          <Link href="/terms-of-service" className="link" target="_blank" rel="noopener noreferrer">
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link href="/privacy-policy" className="link" target="_blank" rel="noopener noreferrer">
            Privacy Policy
          </Link>
          . Both open in a new tab.
        </p>
      </div>
    </div>
  );
};

export default AuthPage;
