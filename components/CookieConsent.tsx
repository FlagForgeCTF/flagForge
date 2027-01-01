"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

export default function CookieConsent() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Check if user has already made a choice
        const consent = localStorage.getItem("cookie-consent");
        if (!consent) {
            // Show banner after a small delay for better UX
            const timer = setTimeout(() => setIsVisible(true), 1000);
            return () => clearTimeout(timer);
        }
    }, []);

    const handleAccept = () => {
        localStorage.setItem("cookie-consent", "accepted");
        setIsVisible(false);
    };

    const handleDecline = () => {
        localStorage.setItem("cookie-consent", "declined");
        setIsVisible(false);
    };

    if (!isVisible) return null;

    return (
        <div role="region" aria-label="Cookie choices" className="fixed inset-x-3 bottom-3 z-50 rounded border-2 border-gray-500 bg-gray-950 sm:left-auto sm:w-96">
            <div className="flex flex-col gap-3 p-4">
                <p className="text-sm">
                    We use cookies to keep you signed in, measure traffic and show ads. See the{" "}
                    <Link href="/privacy-policy" className="underline underline-offset-4">
                        Privacy Policy
                    </Link>
                    .
                </p>
                <div className="flex shrink-0 gap-2">
                    <button onClick={handleDecline} className="btn-quiet flex-1">
                        Decline
                    </button>
                    <button onClick={handleAccept} className="btn-quiet flex-1 whitespace-nowrap">
                        Accept all
                    </button>
                </div>
            </div>
        </div>
    );
}
