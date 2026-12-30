"use client";

import React, { memo, useState, useCallback, useMemo, useEffect, useId, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Fraunces, Instrument_Sans } from "next/font/google";
import { Star, Heart, Plus, Check, Trash2 } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "@/redux/features/cart/cartSlice";
import {
  toggleWishlist,
  removeFromWishlist,
  selectIsInWishlist,
} from "@/redux/features/wishlist/wishlistSlice";

const display = Fraunces({ subsets: ["latin"], display: "swap" });
const body = Instrument_Sans({ subsets: ["latin"], display: "swap" });

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=800&q=85";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const C = {
  card: "bg-[#1A1009]",
  line: "border-[#EAD7B9]/15",
  text: "text-[#F6EEE2]",
  muted: "text-[#B9A58B]",
  accent: "text-[#DE9E57]",
};

function Rating({ rating, reviews, compact = false }) {
  if (rating == null) return null;
  return (
    <span
      aria-label={`Rated ${rating.toFixed(1)} out of 5${reviews != null ? ` from ${reviews} reviews` : ""}`}
      className={`inline-flex shrink-0 items-center gap-1 font-medium text-[#C9B697] ${
        compact ? "text-xs" : "text-sm"
      }`}
    >
      <Star
        aria-hidden
        className={`${compact ? "h-3 w-3" : "h-3.5 w-3.5"} fill-[#DE9E57] stroke-none`}
      />
      <span className="tabular-nums">{rating.toFixed(1)}</span>
      {reviews != null && <span className="text-[#8A7868]">({reviews})</span>}
    </span>
  );
}

/* Roast gauge: light roast -> dark roast */
function RoastGauge({ level = 3, label }) {
  const clamped = Math.min(5, Math.max(1, Number(level) || 3));
  const pct = ((clamped - 1) / 4) * 100;
  return (
    <div className="flex items-center gap-2 text-xs text-[#B9A58B]">
      {label && <span className="w-24 shrink-0 truncate">{label}</span>}
      <div
        role="img"
        aria-label={`Roast level ${clamped} of 5`}
        className="relative h-1.5 flex-1 rounded-full bg-gradient-to-r from-[#D9B27C] via-[#8A5A32] to-[#2A170C] ring-1 ring-[#EAD7B9]/15"
      >
        <span
          className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#1A1009] bg-[#F6EEE2] shadow-sm transition-all duration-300"
          style={{ left: `${pct}%` }}
        />
      </div>
      <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#8A7868]">
        {clamped}/5
      </span>
    </div>
  );
}

function WishlistButton({ active, name, onClick, variant = "overlay", style, className = "" }) {
  const clipId = `wishlist-heart-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const shouldReduceMotion = useReducedMotion();
  const waveAnimation = {
    x: shouldReduceMotion ? 0 : active ? [0, 0.8, -0.8, 0] : [0, 0.35, -0.35, 0],
    y: active ? -12 : 11,
  };
  const waveTransition = shouldReduceMotion
    ? { duration: 0 }
    : {
        x: {
          duration: active ? 1.5 : 2.4,
          ease: "easeInOut",
          repeat: Infinity,
        },
        y: { type: "spring", stiffness: 170, damping: 20 },
      };
  const heartMotion = shouldReduceMotion
    ? { scale: 1 }
    : active
      ? { scale: [1, 1.14, 0.98, 1] }
      : { scale: 1 };
  const surface =
    variant === "ghost"
      ? "border border-[#EAD7B9]/20 bg-[#241306]/90 hover:border-[#DE9E57]/60"
      : "border border-[#EAD7B9]/25 bg-[#241306]/90 backdrop-blur-md hover:border-[#DE9E57]/70";

  return (
    <motion.button
      type="button"
      onClick={onClick}
      style={style}
      aria-pressed={active}
      aria-label={active ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      title={active ? "Saved in wishlist" : "Save to wishlist"}
      initial={false}
      animate={heartMotion}
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : {
              scale: {
                type: "tween",
                duration: 0.42,
                ease: "easeOut",
                times: [0, 0.48, 0.75, 1],
              },
            }
      }
      whileTap={shouldReduceMotion ? undefined : { scale: 0.9 }}
      className={`relative z-30 grid h-9 w-9 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DE9E57] ${surface} ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 36 36"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
            <circle cx="18" cy="18" r="16.5" />
          </clipPath>
        </defs>
        <motion.path
          d="M-4 23 C2 19 7 25 13 21 C19 17 24 23 29 19 C33 17 38 21 40 18 V40 H-4 Z"
          clipPath={`url(#${clipId})`}
          fill="#D99442"
          initial={false}
          animate={waveAnimation}
          transition={waveTransition}
        />
        <motion.path
          d="M-4 23 C2 19 7 25 13 21 C19 17 24 23 29 19 C33 17 38 21 40 18"
          clipPath={`url(#${clipId})`}
          fill="none"
          stroke="#F4C77E"
          strokeWidth="1.2"
          strokeLinecap="round"
          initial={false}
          animate={{ ...waveAnimation, opacity: active ? 0.9 : 0.75 }}
          transition={waveTransition}
        />
      </svg>
      <Heart
        aria-hidden="true"
        className={`relative z-10 h-4 w-4 transition-colors duration-300 ${
          active ? "fill-[#241306] text-[#241306]" : "fill-none text-[#F5EBDD]"
        }`}
      />
    </motion.button>
  );
}

function AddButton({ added, name, onClick, compact = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={added ? `${name} added to cart` : `Add ${name} to cart`}
      className={`relative z-20 inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full font-medium shadow-sm transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DE9E57] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1A1009] ${
        compact ? "px-3 py-1.5 text-xs" : "px-3.5 py-2 text-sm"
      } ${
        added
          ? "bg-[#8E9A74] text-[#1A0F0A]"
          : "bg-[#DE9E57] text-[#1A0F0A] hover:bg-[#EDB270]"
      }`}
    >
      {added ? (
        <Check aria-hidden className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
      ) : (
        <Plus aria-hidden className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
      )}
      <span>{added ? "Added" : "Add"}</span>
    </button>
  );
}

export const ProductCard = memo(function ProductCard({
  product = {},
  id,
  name,
  price,
  priceCents,
  image,
  description,
  notes,
  category,
  rating,
  reviews,
  badge,
  roast,
  roastLevel,
  origin,
  variant = "catalog", // "catalog" | "signature" | "row"
  onAddToCart,
  isFavorite: isFavoriteProp,
  onToggleFavorite,
  showRemoveWishlist = false,
  imageAspectClass = "aspect-[4/5]",
  className = "",
}) {
  const dispatch = useDispatch();
  const [added, setAdded] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const data = useMemo(() => {
    const rawNotes = notes ?? product.notes;
    const rawDesc = description ?? product.description;
    const noteList = Array.isArray(rawNotes)
      ? rawNotes
      : typeof rawNotes === "string" && rawNotes
      ? rawNotes
          .split(",")
          .map((n) => n.trim())
          .filter(Boolean)
      : [];
    const cents = priceCents ?? product.priceCents;
    return {
      id: id ?? product.id ?? "",
      name: name ?? product.name ?? "Untitled roast",
      price:
        typeof price === "number"
          ? price
          : typeof product.price === "number"
          ? product.price
          : typeof cents === "number"
          ? cents / 100
          : 0,
      image: image ?? product.image ?? FALLBACK_IMAGE,
      category: category ?? product.category ?? "Specialty coffee",
      description: typeof rawDesc === "string" ? rawDesc : noteList.join(", "),
      origin: origin ?? product.origin ?? "",
      roast: roast ?? product.roast ?? "",
      roastLevel: roastLevel ?? product.roastLevel ?? 3,
      rating: typeof rating === "number" ? rating : product.rating ?? null,
      reviews: reviews ?? product.reviews ?? null,
      badge: badge ?? product.badge ?? "",
      notes: noteList,
      quantity: 1,
    };
  }, [
    product,
    id,
    name,
    price,
    priceCents,
    image,
    description,
    notes,
    category,
    rating,
    reviews,
    badge,
    roast,
    roastLevel,
    origin,
  ]);

  const inWishlist = useSelector(selectIsInWishlist(data.id));
  const isUnavailable = useSelector(
    (state) =>
      Boolean(state?.admin?.hydrated) &&
      Array.isArray(state?.admin?.products) &&
      state.admin.products.some(
        (adminProduct) =>
          adminProduct.id === data.id && adminProduct.inStock === false
      )
  );
  const isWishlisted = typeof isFavoriteProp === "boolean" ? isFavoriteProp : inWishlist;
  const href = data.id ? `/coffee/${data.id}` : "/catalog";
  const priceLabel = money.format(data.price);
  const imageAlt = `${data.name}${data.origin ? ` from ${data.origin}` : ""}`;

  const stop = (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
  };

  const handleAdd = useCallback(
    (e) => {
      stop(e);
      dispatch(addToCart(data));
      onAddToCart?.(data, e?.currentTarget);
      setAdded(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setAdded(false), 1600);
    },
    [dispatch, data, onAddToCart]
  );

  const handleWishlist = useCallback(
    (e) => {
      stop(e);
      dispatch(toggleWishlist(data));
      onToggleFavorite?.(data.id);
    },
    [dispatch, data, onToggleFavorite]
  );

  const handleRemove = useCallback(
    (e) => {
      stop(e);
      dispatch(removeFromWishlist(data.id));
    },
    [dispatch, data.id]
  );

  if (isUnavailable) return null;

  /* ------------------------------ Row (compact) ----------------------------- */
  if (variant === "row") {
    return (
      <li
        className={`group relative flex items-center gap-3.5 rounded-xl px-2.5 py-3.5 transition-colors hover:bg-[#EAD7B9]/[0.04] ${body.className} ${className}`}
      >
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-[#120B06] ring-1 ring-[#EAD7B9]/20">
          <Image
            src={data.image}
            alt={imageAlt}
            fill
            sizes="56px"
            className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <h3 className={`${display.className} truncate text-lg font-normal ${C.text}`}>
              <Link
                href={href}
                className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none focus-visible:underline"
              >
                {data.name}
              </Link>
            </h3>
            <span
              aria-hidden
              className="mb-1.5 min-w-4 flex-1 self-end border-b border-dotted border-[#EAD7B9]/25"
            />
            <span className="shrink-0 text-sm font-semibold tabular-nums text-[#DE9E57]">
              {priceLabel}
            </span>
          </div>

          <div className="mt-1.5 flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2 text-xs text-[#B9A58B]">
              <Rating rating={data.rating} reviews={data.reviews} compact />
              {data.origin && (
                <>
                  {data.rating != null && <span aria-hidden className="text-[#8A7868]">•</span>}
                  <span className="hidden truncate sm:inline">{data.origin}</span>
                </>
              )}
            </span>
            <button
              type="button"
              onClick={handleAdd}
              className="relative z-20 inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold text-[#DE9E57] transition-colors hover:bg-[#DE9E57]/10 hover:text-[#F6EEE2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DE9E57]"
            >
              {added ? <Check aria-hidden className="h-3 w-3" /> : <Plus aria-hidden className="h-3 w-3" />}
              {added ? "Added" : "Add to cart"}
            </button>
          </div>
        </div>

        <WishlistButton
          variant="ghost"
          active={isWishlisted}
          name={data.name}
          onClick={handleWishlist}
        />
      </li>
    );
  }

  /* ------------------------- Signature (arched window) ---------------------- */
  if (variant === "signature") {
    return (
      <li className={`group relative flex h-full flex-col ${body.className} ${className}`}>
        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-3xl border border-[#EAD7B9]/20 bg-[#2A1A11]/30 p-2 transition-colors duration-300 group-hover:border-[#DE9E57]/50">
            <div className="relative h-full w-full overflow-hidden rounded-t-[999px] rounded-b-2xl bg-[#120B06]">
              <Image
                src={data.image}
                alt={imageAlt}
                fill
                sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none"
              />
            </div>
          </div>
          <WishlistButton
            active={isWishlisted}
            name={data.name}
            onClick={handleWishlist}
            style={{ position: "absolute", bottom: "1.25rem", right: "1.25rem" }}
          />
        </div>

        <div className="mt-5 flex items-baseline gap-2">
          <h3 className={`${display.className} text-xl font-normal leading-snug ${C.text}`}>
            <Link
              href={href}
              className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none focus-visible:underline"
            >
              {data.name}
            </Link>
          </h3>
          <span
            aria-hidden
            className="mb-1.5 min-w-4 flex-1 self-end border-b border-dotted border-[#EAD7B9]/25"
          />
          <span className="shrink-0 text-base font-semibold tabular-nums text-[#DE9E57]">
            {priceLabel}
          </span>
        </div>

        {data.description && (
          <p className={`mt-2 line-clamp-2 text-sm leading-relaxed ${C.muted}`}>
            {data.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <Rating rating={data.rating} reviews={data.reviews} />
          <AddButton added={added} name={data.name} onClick={handleAdd} />
        </div>
      </li>
    );
  }

  /* --------------------------------- Catalog -------------------------------- */
  return (
    <article
      className={`group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border ${C.line} ${C.card} transition-all duration-300 hover:-translate-y-0.5 hover:border-[#DE9E57]/45 hover:shadow-[0_16px_36px_-14px_rgba(0,0,0,0.75)] ${body.className} ${className}`}
    >
      {/* Image */}
      <div className={`relative ${imageAspectClass} w-full shrink-0 overflow-hidden bg-[#120B06]`}>
        <Image
          src={data.image}
          alt={imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#1A1009] via-[#1A1009]/40 to-transparent"
        />

        {data.badge && (
          <span
            style={{ position: "absolute", top: "0.75rem", left: "0.75rem" }}
            className="pointer-events-none z-20 max-w-[calc(100%-4.75rem)] truncate rounded-full border border-[#DE9E57]/25 bg-[#120B06]/85 px-3 py-1 text-xs font-medium tracking-wide text-[#DE9E57] backdrop-blur-sm"
          >
            {data.badge}
          </span>
        )}

        <WishlistButton
          active={isWishlisted}
          name={data.name}
          onClick={handleWishlist}
          style={{ position: "absolute", top: "0.75rem", right: "0.75rem" }}
        />
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-3 text-xs font-medium uppercase tracking-wider text-[#8A7868]">
          <span className="truncate">{data.origin || data.category}</span>
          <Rating rating={data.rating} reviews={data.reviews} compact />
        </div>

        <h3 className={`${display.className} text-xl font-normal leading-snug ${C.text}`}>
          <Link
            href={href}
            className="after:absolute after:inset-0 after:z-10 focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-[#DE9E57]"
          >
            {data.name}
          </Link>
        </h3>

        {data.notes.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {data.notes.slice(0, 3).map((note) => (
              <span
                key={note}
                className="rounded-full border border-[#EAD7B9]/12 bg-[#EAD7B9]/[0.05] px-2.5 py-0.5 text-xs text-[#C9B697]"
              >
                {note}
              </span>
            ))}
          </div>
        ) : (
          data.description && (
            <p className={`line-clamp-2 text-sm leading-relaxed ${C.muted}`}>
              {data.description}
            </p>
          )
        )}

        {data.roast && (
          <div className="pt-1">
            <RoastGauge level={data.roastLevel} label={data.roast} />
          </div>
        )}

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between gap-2.5 border-t border-[#EAD7B9]/10 pt-4">
          <span className="text-lg font-semibold tabular-nums text-[#F6EEE2]">
            {priceLabel}
          </span>
          <div className="flex items-center gap-2">
            {showRemoveWishlist && (
              <button
                type="button"
                onClick={handleRemove}
                aria-label={`Remove ${data.name} from wishlist`}
                title="Remove from wishlist"
                className="relative z-20 grid h-9 w-9 cursor-pointer place-items-center rounded-full border border-[#302014] text-[#8A7868] transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
              >
                <Trash2 aria-hidden className="h-4 w-4" />
              </button>
            )}
            <AddButton added={added} name={data.name} onClick={handleAdd} compact />
          </div>
        </div>
      </div>
    </article>
  );
});

export default ProductCard;