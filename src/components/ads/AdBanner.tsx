"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { useMyActiveSubscription } from "@/features/plans/hooks/useSubscription";
import { cn } from "@/lib/utils";

const ADS_ENABLED = process.env.NEXT_PUBLIC_ADS_ENABLED !== "false";

/** Auto-rotation interval in milliseconds */
const AD_ROTATION_INTERVAL = 5000;

interface Ad {
    src: string;
    alt: string;
    href: string;
    label: string;
}

const ADS: Ad[] = [
    {
        src: "/ads/riders.jpg",
        alt: "Riders – Community bike rides in Cairo & Giza",
        href: "https://riders.techno-labs.org",
        label: "Explore Riders",
    },
    {
        src: "/ads/cardmate.jpg",
        alt: "CardMate – Chess with a wild card",
        href: "https://cardmate.techno-labs.org",
        label: "Play CardMate",
    },
];

interface AdBannerProps {
    orientation?: "horizontal" | "vertical";
    className?: string;
    /** Override auto-rotation interval in ms (0 to disable) */
    interval?: number;
}

export function AdBanner({
    orientation = "horizontal",
    className,
    interval = AD_ROTATION_INTERVAL,
}: AdBannerProps) {
    const {
        data: subscription,
        isLoading,
        isError: isSubscriptionError,
    } = useMyActiveSubscription();
    const [isPwa, setIsPwa] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    useEffect(() => {
        const isStandalone =
            window.matchMedia("(display-mode: standalone)").matches ||
            (window.navigator as any).standalone === true;
        setIsPwa(isStandalone);
    }, []);

    // Auto-rotate ads
    useEffect(() => {
        if (isPaused || interval === 0 || ADS.length <= 1) return;
        const timer = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % ADS.length);
        }, interval);
        return () => clearInterval(timer);
    }, [isPaused, interval]);

    const goTo = useCallback((index: number) => {
        setActiveIndex(index);
    }, []);

    // 1. Feature flag check
    if (!ADS_ENABLED) return null;

    // 2. Loading state
    if (isLoading) return null;

    // Fail-safe: do not show ads when subscription lookup fails
    if (isSubscriptionError) return null;

    // 3. PWA check
    if (isPwa) return null;

    // 4. Subscription check
    const subscriptionStatus = subscription?.status?.toString().toUpperCase();
    const planName = subscription?.planName?.toString().trim().toLowerCase();
    const isPaidPlan =
        subscriptionStatus === "ACTIVE" &&
        !!planName &&
        planName !== "free";

    if (isPaidPlan) return null;

    const currentAd = ADS[activeIndex];

    return (
        <div
            className={cn(
                "relative flex items-center justify-center overflow-visible border border-dashed border-border rounded-lg bg-muted/30 transition-all",
                orientation === "horizontal"
                    ? "w-full my-3 sm:my-4 p-2 sm:p-4"
                    : "w-full max-w-[320px] mx-auto my-3 sm:my-4 p-2 sm:p-4",
                className
            )}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            <a
                href={currentAd.href}
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-0 block w-full h-full overflow-hidden rounded group"
                aria-label={currentAd.label}
            >
                <div
                    className={cn(
                        "relative w-full overflow-hidden flex items-center justify-center transition-transform group-hover:scale-[1.01]",
                        orientation === "vertical"
                            ? "aspect-[300/250] sm:aspect-[300/600]"
                            : "aspect-[320/100] sm:aspect-[970/250]"
                    )}
                >
                    {ADS.map((ad, index) => (
                        <Image
                            key={ad.src}
                            src={ad.src}
                            alt={ad.alt}
                            fill
                            className={cn(
                                "object-contain transition-opacity duration-700",
                                index === activeIndex
                                    ? "opacity-100"
                                    : "opacity-0"
                            )}
                            sizes={
                                orientation === "vertical"
                                    ? "(max-width: 640px) 300px, 300px"
                                    : "(max-width: 640px) 100vw, 970px"
                            }
                            loading={index === 0 ? "eager" : "lazy"}
                            aria-hidden={index !== activeIndex}
                        />
                    ))}
                </div>
            </a>

            {/* Dot indicators */}
            {ADS.length > 1 && (
                <div className="absolute bottom-1.5 sm:bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                    {ADS.map((_, index) => (
                        <button
                            key={index}
                            type="button"
                            aria-label={`Go to ad ${index + 1}`}
                            onClick={(e) => {
                                e.stopPropagation();
                                goTo(index);
                            }}
                            className={cn(
                                "w-2 h-2 rounded-full transition-all",
                                index === activeIndex
                                    ? "bg-primary scale-110"
                                    : "bg-muted-foreground/40 hover:bg-muted-foreground/70"
                            )}
                        />
                    ))}
                </div>
            )}

            {/* Remove Ads badge */}
            <Link
                href="/plans"
                className={cn(
                    "absolute flex items-center justify-center rounded-full bg-primary text-primary-foreground font-medium shadow-sm transition-all hover:opacity-90 active:scale-95 z-10",
                    "text-[10px] sm:text-[11px] px-3 py-1 sm:py-1",
                    "min-h-[44px] sm:min-h-0 min-w-[44px] sm:min-w-0",
                    orientation === "horizontal"
                        ? "-top-3 -right-2 sm:-top-3 sm:-right-3"
                        : "-top-3 -right-2 sm:-top-3 sm:-right-3"
                )}
            >
                Remove Ads
            </Link>
        </div>
    );
}
