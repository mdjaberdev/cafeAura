"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Instrument_Sans, Oswald } from "next/font/google";
import { useDispatch } from "react-redux";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { coffeeProducts } from "@/data/products";
import { addToCart } from "@/redux/features/cart/cartSlice";

/* -------------------------------------------------------------------------- */
/*  Typography                                                                */
/* -------------------------------------------------------------------------- */

const displayCondensed = Oswald({
  subsets: ["latin"],
  weight: ["700"],
  display: "swap",
});

const bodySans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

/* -------------------------------------------------------------------------- */
/*  Single Hero Flavor Configuration Array (Easy to swap images & themes)     */
/* -------------------------------------------------------------------------- */

const HERO_BRAND_NAME = "Café Aura";
const HERO_BEAN_IMAGE = "/images/hero/coffee-bean.png";
const HERO_DUMMY_ORDER_PRODUCT = coffeeProducts[0];

function getFlavorName(flavor) {
  if (flavor.name?.trim()) return flavor.name.trim();

  const fileName = flavor.image.split(/[\\/]/).pop()?.replace(/\.[^.]+$/, "") ?? "";
  return fileName
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export const HERO_FLAVORS = [
  {
    id: "caramel",
    name: "Caramel Cloud",
    image: "/images/hero/caramel-iced-coffee.jpg",
    alt: "Iced caramel coffee in a tall clear glass with swirling cream and ice",
    gradient:
      "radial-gradient(ellipse at 50% 38%, #4A2B1A 0%, #2A190F 43%, #1A0F0A 76%, #120B06 100%)",
    glowColor: "rgba(222, 158, 87, 0.28)",
    frameTint: "#5A3924",
    beanTint: "brightness(1)",
  },
  {
    id: "strawberry",
    name: "Strawberry Cream",
    image: "/images/hero/strawberry-iced-latte.jpg",
    alt: "Chilled pink strawberry cream drink topped with fresh strawberries",
    gradient:
      "radial-gradient(ellipse at 50% 38%, #492D25 0%, #2C1A15 42%, #1A0F0A 76%, #120B06 100%)",
    glowColor: "rgba(222, 158, 87, 0.22)",
    frameTint: "#56382D",
    beanTint: "brightness(0.95)",
  },
  {
    id: "mocha",
    name: "Mocha Velvet",
    image: "/images/hero/mocha-iced-coffee.jpg",
    alt: "Tall frosted glass of iced mocha coffee with dark cocoa and ice",
    gradient:
      "radial-gradient(ellipse at 50% 38%, #493321 0%, #2A1A11 42%, #1A0F0A 76%, #120B06 100%)",
    glowColor: "rgba(208, 138, 74, 0.26)",
    frameTint: "#503522",
    beanTint: "brightness(0.9)",
  },
  {
    id: "matcha",
    name: "Matcha Mist",
    image: "/images/hero/matcha-iced-latte.jpg",
    alt: "Layered iced matcha latte with vibrant green tea over cold milk",
    gradient:
      "radial-gradient(ellipse at 50% 38%, #373A29 0%, #24251A 42%, #19140E 76%, #120B06 100%)",
    glowColor: "rgba(180, 161, 109, 0.18)",
    frameTint: "#3D3B2B",
    beanTint: "brightness(0.98)",
  },
].map((flavor) => ({ ...flavor, name: getFlavorName(flavor) }));

/* -------------------------------------------------------------------------- */
/*  Floating Coffee Bean Depth-of-Field Layout                                */
/* -------------------------------------------------------------------------- */

const FLOATING_BEANS = [
  {
    id: "bean-1",
    className:
      "left-[6%] top-[16%] h-10 w-10 sm:left-[12%] sm:top-[18%] sm:h-16 sm:w-16 lg:left-[18%] lg:top-[16%] lg:h-20 lg:w-20",
    baseRotate: -24,
    parallaxX: 16,
    parallaxY: -12,
    rotateStep: 28,
    blur: "blur-[0.5px]",
    opacity: 0.95,
  },
  {
    id: "bean-2",
    className:
      "left-[20%] top-[52%] h-7 w-7 sm:left-[26%] sm:top-[48%] sm:h-11 sm:w-11 lg:left-[30%] lg:top-[46%] lg:h-14 lg:w-14",
    baseRotate: 42,
    parallaxX: -14,
    parallaxY: 14,
    rotateStep: -35,
    blur: "blur-[2px]",
    opacity: 0.78,
  },
  {
    id: "bean-3",
    className:
      "right-[8%] top-[14%] h-9 w-9 sm:right-[14%] sm:top-[16%] sm:h-14 sm:w-14 lg:right-[20%] lg:top-[14%] lg:h-20 lg:w-20",
    baseRotate: 18,
    parallaxX: -18,
    parallaxY: -10,
    rotateStep: 32,
    blur: "blur-[0px]",
    opacity: 0.96,
  },
  {
    id: "bean-4",
    className:
      "right-[18%] top-[50%] h-8 w-8 sm:right-[25%] sm:top-[46%] sm:h-12 sm:w-12 lg:right-[28%] lg:top-[42%] lg:h-16 lg:w-16",
    baseRotate: -55,
    parallaxX: 15,
    parallaxY: 10,
    rotateStep: -26,
    blur: "blur-[1.5px]",
    opacity: 0.82,
  },
  {
    id: "bean-5",
    className:
      "left-[34%] top-[8%] hidden h-9 w-9 sm:block lg:left-[35%] lg:top-[9%] lg:h-12 lg:w-12",
    baseRotate: 64,
    parallaxX: 12,
    parallaxY: 16,
    rotateStep: 40,
    blur: "blur-[2.5px]",
    opacity: 0.72,
  },
  {
    id: "bean-6",
    className:
      "right-[33%] top-[62%] hidden h-10 w-10 md:block lg:right-[34%] lg:top-[60%] lg:h-14 lg:w-14",
    baseRotate: -12,
    parallaxX: -16,
    parallaxY: -14,
    rotateStep: 24,
    blur: "blur-[1px]",
    opacity: 0.88,
  },
  {
    id: "bean-7",
    className:
      "bottom-[24%] left-[12%] h-7 w-7 sm:bottom-[26%] sm:left-[24%] sm:h-9 sm:w-9 lg:bottom-[28%] lg:left-[24%] lg:h-11 lg:w-11",
    baseRotate: 112,
    parallaxX: 10,
    parallaxY: -10,
    rotateStep: -30,
    blur: "blur-[2px]",
    opacity: 0.7,
  },
];

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const TOTAL = HERO_FLAVORS.length;
const SWIPE_THRESHOLD_PX = 40;
const EASE_SILKY = [0.22, 1, 0.36, 1];

function getRelativeSlot(index, activeIndex) {
  const diff = (index - activeIndex + TOTAL) % TOTAL;
  if (diff === 0) return "center";
  if (diff === 1) return "right";
  if (diff === TOTAL - 1) return "left";
  return "back";
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isMobile;
}

/* -------------------------------------------------------------------------- */
/*  Hero Component                                                            */
/* -------------------------------------------------------------------------- */

export function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [stepCount, setStepCount] = useState(0);
  const prefersReducedMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const dispatch = useDispatch();

  const touchStartRef = useRef(null);
  const sectionRef = useRef(null);

  const activeSlide = HERO_FLAVORS[activeIndex];
  const matchingProduct = coffeeProducts.find(
    (item) => item.name.toLowerCase() === activeSlide.name.toLowerCase(),
  );
  const orderProduct = matchingProduct ?? HERO_DUMMY_ORDER_PRODUCT;
  const handleOrderNow = useCallback(
    () =>
      dispatch(
        addToCart({
          ...orderProduct,
          name: activeSlide.name,
          image: activeSlide.image,
          description: matchingProduct?.description ?? activeSlide.alt,
        }),
      ),
    [activeSlide, dispatch, matchingProduct, orderProduct],
  );

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % TOTAL);
    setStepCount((c) => c + 1);
  }, []);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + TOTAL) % TOTAL);
    setStepCount((c) => c - 1);
  }, []);

  // Keyboard arrow navigation (ignored while typing inside form controls or dialogs)
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;

      if (event.key === "ArrowLeft") goPrev();
      if (event.key === "ArrowRight") goNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev]);

  // Mobile touch swipe navigation
  const handleTouchStart = useCallback((event) => {
    const touch = event.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const handleTouchEnd = useCallback(
    (event) => {
      if (!touchStartRef.current) return;
      const touch = event.changedTouches[0];
      const deltaX = touch.clientX - touchStartRef.current.x;
      const deltaY = touch.clientY - touchStartRef.current.y;
      touchStartRef.current = null;

      if (
        Math.abs(deltaX) >= SWIPE_THRESHOLD_PX &&
        Math.abs(deltaX) > Math.abs(deltaY) * 1.25
      ) {
        if (deltaX < 0) goNext();
        else goPrev();
      }
    },
    [goNext, goPrev],
  );

  // Responsive transform targets for each circular slot
  const getCupMotion = (slot) => {
    if (isMobile) {
      if (slot === "center") {
        return { x: "0%", y: "0%", scale: 1, rotate: 0, opacity: 1 };
      }
      if (slot === "left") {
        return { x: "-116%", y: "20%", scale: 0.62, rotate: -9, opacity: 0.85 };
      }
      if (slot === "right") {
        return { x: "116%", y: "20%", scale: 0.62, rotate: 9, opacity: 0.85 };
      }
      return { x: "0%", y: "28%", scale: 0.42, rotate: 0, opacity: 0 };
    }

    if (slot === "center") {
      return { x: "0%", y: "0%", scale: 1, rotate: 0, opacity: 1 };
    }
    if (slot === "left") {
      return { x: "-158%", y: "26%", scale: 0.56, rotate: -8, opacity: 0.92 };
    }
    if (slot === "right") {
      return { x: "158%", y: "26%", scale: 0.56, rotate: 8, opacity: 0.92 };
    }
    return { x: "0%", y: "34%", scale: 0.4, rotate: 0, opacity: 0 };
  };

  const cupTransition = prefersReducedMotion
    ? { duration: 0.15 }
    : { duration: 0.72, ease: EASE_SILKY };

  return (
    <section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label={`${HERO_BRAND_NAME} iced coffee flavors showcase`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className={`${bodySans.className} relative flex w-full flex-col justify-between overflow-x-hidden bg-[#120B06] text-[#F5EBE1]`}
    >
      {/* Screen-reader live announcement on slide change */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {activeSlide.name}
      </p>

      {/* ------------------------------------------------------------------ */}
      {/*  LAYER 1: Crossfading Gradient Background + Subtle Wavy Ribbons     */}
      {/* ------------------------------------------------------------------ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {HERO_FLAVORS.map((flavor, idx) => (
          <div
            key={flavor.id}
            style={{
              backgroundImage: flavor.gradient,
              opacity: idx === activeIndex ? 1 : 0,
              transitionDuration: prefersReducedMotion ? "0ms" : "700ms",
            }}
            className="absolute inset-0 transition-opacity ease-out"
          />
        ))}

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,transparent_18%,rgba(18,11,6,0.58)_100%)]" />

        {/* Soft ambient radial spotlight directly behind active cup */}
        <div
          style={{
            background: `radial-gradient(circle, ${activeSlide.glowColor} 0%, rgba(255,255,255,0) 68%)`,
            transitionDuration: prefersReducedMotion ? "0ms" : "700ms",
          }}
          className="absolute left-1/2 top-[34%] h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full transition-all ease-out sm:h-[460px] sm:w-[460px] lg:h-[580px] lg:w-[580px]"
        />

        {/* Subtle translucent wavy concentric ribbon lines (decorative SVG background only) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 820"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 h-full w-full opacity-15"
          fill="none"
        >
          <path
            d="M-140 430 C 120 120, 440 650, 720 340 C 1000 30, 1280 540, 1580 260"
            stroke="#F6EEE2"
            strokeWidth="2.5"
            strokeOpacity="0.65"
          />
          <path
            d="M-160 510 C 130 200, 440 730, 720 420 C 1000 110, 1290 620, 1600 340"
            stroke="#F6EEE2"
            strokeWidth="22"
            strokeOpacity="0.16"
          />
          <path
            d="M-140 280 C 160 40, 460 540, 720 260 C 980 -20, 1300 440, 1580 180"
            stroke="#F6EEE2"
            strokeWidth="1.5"
            strokeOpacity="0.5"
          />
          <ellipse
            cx="720"
            cy="350"
            rx="340"
            ry="230"
            transform="rotate(-8 720 350)"
            stroke="#F6EEE2"
            strokeWidth="1.5"
            strokeOpacity="0.4"
          />
          <ellipse
            cx="720"
            cy="350"
            rx="470"
            ry="320"
            transform="rotate(-5 720 350)"
            stroke="#F6EEE2"
            strokeWidth="12"
            strokeOpacity="0.1"
          />
          <ellipse
            cx="720"
            cy="350"
            rx="610"
            ry="410"
            transform="rotate(-3 720 350)"
            stroke="#F6EEE2"
            strokeWidth="1.5"
            strokeOpacity="0.3"
          />
        </svg>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/*  UPPER VISUAL STAGE (Layers 2, 3, 4)                                */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative flex min-h-[410px] w-full flex-1 items-center justify-center pt-10 pb-8 sm:min-h-[480px] sm:pt-12 md:min-h-[540px] lg:min-h-[600px] lg:pt-14 lg:pb-10">
        {/* LAYER 2: Giant Condensed Display Text behind the active cup */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[39%] z-10 flex -translate-y-1/2 items-center justify-center overflow-hidden px-2 sm:top-[41%] md:top-[40%]"
        >
          <span
            className={`${displayCondensed.className} block w-full select-none whitespace-nowrap text-center font-bold uppercase leading-[0.82] tracking-[-0.04em] text-[#F6EEE2]/95 drop-shadow-[0_8px_32px_rgba(18,11,6,0.55)]`}
            style={{
              fontSize: `clamp(0.75rem, ${Math.min(
                23.5,
                92 / (activeSlide.name.length * 0.62),
              )}vw, 20.5rem)`,
            }}
          >
            {activeSlide.name.toUpperCase()}
          </span>
        </div>

        {/* LAYER 3: 4-Flavor Continuous Circular Carousel Cups */}
        <div className="relative z-20 flex h-[310px] w-full max-w-[1440px] items-center justify-center sm:h-[370px] md:h-[420px] lg:h-[470px]">
          {HERO_FLAVORS.map((flavor, idx) => {
            const slot = getRelativeSlot(idx, activeIndex);
            const isCenter = slot === "center";
            const isClickableSide = slot === "left" || slot === "right";
            const motionTarget = getCupMotion(slot);

            const handleCupClick = () => {
              if (slot === "left") goPrev();
              else if (slot === "right") goNext();
            };

            return (
              <motion.div
                key={flavor.id}
                initial={false}
                animate={motionTarget}
                transition={cupTransition}
                aria-hidden={!isCenter && !isClickableSide}
                style={{
                  zIndex: isCenter ? 30 : isClickableSide ? 22 : 10,
                  willChange: prefersReducedMotion
                    ? "auto"
                    : "transform, opacity",
                }}
                className="absolute flex w-[210px] items-center justify-center sm:w-[250px] md:w-[275px] lg:w-[320px]"
              >
                {isClickableSide ? (
                  <button
                    type="button"
                    onClick={handleCupClick}
                    aria-label={
                      slot === "left"
                        ? `View previous flavor: ${getFlavorName(flavor)}`
                        : `View next flavor: ${getFlavorName(flavor)}`
                    }
                    className="group relative block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-t-[999px] rounded-b-[40%] bg-[#24170F]/90 p-1.5 shadow-[0_24px_48px_-14px_rgba(0,0,0,0.62),0_0_18px_rgba(222,158,87,0.1)] ring-1 ring-[#DE9E57]/40 backdrop-blur-[2px] transition-opacity duration-300 hover:opacity-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#DE9E57]/80"
                  >
                    <div
                      className="relative h-full w-full overflow-hidden rounded-t-[999px] rounded-b-[38%]"
                      style={{ backgroundColor: flavor.frameTint }}
                    >
                      <Image
                        src={flavor.image}
                        alt={flavor.alt}
                        fill
                        loading="eager"
                        sizes="(max-width: 767px) 45vw, 240px"
                        className="object-cover object-center"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-[#F1C58F]/8"
                      />
                    </div>
                  </button>
                ) : (
                  <div className="relative aspect-[4/5] w-full">
                    {/* Soft pedestal contact shadow underneath active cup */}
                    {isCenter && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-3 left-1/2 h-8 w-[76%] -translate-x-1/2 rounded-full bg-black/40 shadow-[0_0_24px_rgba(222,158,87,0.18)] blur-xl sm:-bottom-4 sm:h-10"
                      />
                    )}
                    {/* Arched frame with a subtle roasted-gold rim */}
                    <div className="relative h-full w-full overflow-hidden rounded-t-[999px] rounded-b-[40%] bg-[#24170F] p-2 shadow-[0_34px_70px_-14px_rgba(0,0,0,0.68),0_0_34px_rgba(222,158,87,0.14)] ring-2 ring-[#DE9E57]/50 backdrop-blur-[2px]">
                      <div
                        className="relative h-full w-full overflow-hidden rounded-t-[999px] rounded-b-[38%]"
                        style={{ backgroundColor: flavor.frameTint }}
                      >
                        <Image
                          src={flavor.image}
                          alt={flavor.alt}
                          fill
                          preload={idx === 0}
                          fetchPriority={idx === 0 ? "high" : "auto"}
                          loading="eager"
                          sizes="(max-width: 640px) 220px, (max-width: 767px) 260px, (max-width: 1024px) 280px, 340px"
                          className="object-cover object-center"
                        />
                        {/* Subtle radial vignette and rim sheen for cohesive studio integration */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-[#F1C58F]/10"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-t-[999px] rounded-b-[38%] ring-1 ring-inset ring-[#F1C58F]/25"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* LAYER 4: Floating Coffee Beans with Depth-of-Field Parallax */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
        >
          {FLOATING_BEANS.map((bean, i) => {
            const direction = i % 2 === 0 ? 1 : -1;
            const offsetX =
              prefersReducedMotion
                ? 0
                : Math.sin(stepCount * 1.15 + i * 1.3) * bean.parallaxX * direction;
            const offsetY =
              prefersReducedMotion
                ? 0
                : Math.cos(stepCount * 0.95 + i * 1.1) * bean.parallaxY;
            const rotate =
              bean.baseRotate +
              (prefersReducedMotion ? 0 : stepCount * bean.rotateStep);

            return (
              <motion.div
                key={bean.id}
                initial={false}
                animate={{
                  x: offsetX,
                  y: offsetY,
                  rotate,
                }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { duration: 0.85, ease: EASE_SILKY }
                }
                style={{
                  opacity: bean.opacity,
                  filter: activeSlide.beanTint,
                  willChange: prefersReducedMotion ? "auto" : "transform",
                }}
                className={`absolute ${bean.className}`}
              >
                <div className={`relative h-full w-full ${bean.blur}`}>
                  <Image
                    src={HERO_BEAN_IMAGE}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-contain"
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/*  LAYER 5: Bottom Dark Curved Section / Mobile Rounded-Top Card      */}
      {/* ------------------------------------------------------------------ */}
      <div className="relative z-40 w-full">
        {/* Desktop gentle curved top transition */}
        <div
          aria-hidden="true"
          className="pointer-events-none relative -mb-px hidden w-full overflow-hidden md:block"
        >
          <svg
            viewBox="0 0 1440 76"
            preserveAspectRatio="none"
            className="block h-[56px] w-full lg:h-[74px]"
          >
            <path
              d="M0,76 L0,46 Q720,-26 1440,46 L1440,76 Z"
              fill="#1A0F0A"
            />
          </svg>
        </div>

        {/* Seamless panel matching the homepage's first section below the hero */}
        <div className="w-full rounded-t-[28px] bg-[#1A0F0A] px-3 pb-8 pt-6 text-[#F5EBE1] shadow-[0_-12px_40px_rgba(0,0,0,0.12)] sm:px-6 md:rounded-t-none md:px-8 md:pb-10 md:pt-4 md:shadow-none lg:px-10 lg:pb-12 xl:px-12">
          <div className="mx-auto flex max-w-7xl items-center justify-center">
            {/* CENTER: 3 Horizontal Pill Buttons (Prev, ORDER NOW, Next) */}
            <div className="flex flex-nowrap items-center justify-center gap-1.5 sm:gap-2.5 lg:gap-3">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous coffee flavor"
                className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-0.5 whitespace-nowrap rounded-full bg-[#DE9E57] px-3 text-[11px] font-bold uppercase tracking-[0.07em] text-[#120B06] shadow-sm transition-colors duration-200 hover:bg-[#EBB36F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DE9E57] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A0F0A] sm:h-11 sm:gap-1 sm:px-5 sm:text-xs"
              >
                <ChevronLeft aria-hidden="true" className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                <span>Prev</span>
              </button>

              <button
                type="button"
                onClick={handleOrderNow}
                aria-label={`Add ${activeSlide.name} to cart`}
                className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full border border-[#8A7868]/60 bg-transparent px-3.5 text-[11px] font-extrabold uppercase tracking-[0.07em] text-[#F5EBE1] shadow-[0_6px_20px_-6px_rgba(222,158,87,0.16)] transition-colors duration-200 hover:border-[#DE9E57] hover:bg-[#DE9E57]/10 hover:text-[#DE9E57] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DE9E57] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A0F0A] sm:h-11 sm:px-6 sm:text-xs"
              >
                ORDER NOW
              </button>

              <button
                type="button"
                onClick={goNext}
                aria-label="Next coffee flavor"
                className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-0.5 whitespace-nowrap rounded-full bg-[#DE9E57] px-3 text-[11px] font-bold uppercase tracking-[0.07em] text-[#120B06] shadow-sm transition-colors duration-200 hover:bg-[#EBB36F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DE9E57] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A0F0A] sm:h-11 sm:gap-1 sm:px-5 sm:text-xs"
              >
                <span>Next</span>
                <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              </button>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
