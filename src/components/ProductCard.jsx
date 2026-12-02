"use client";

import React, { memo, useState, useCallback, useMemo, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Fraunces, Instrument_Sans } from "next/font/google";
import { Star, Heart, Plus, Check, Trash2 } from "lucide-react";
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

/* Palette (kept from your theme, named so it's easy to retune) */
const C = {
  card: "bg-[#1A1009]",
  line: "border-[#EAD7B9]/12",
  text: "text-[#F6EEE2]",
  muted: "text-[#B9A58B]",
  accent: "text-[#DE9E57]",
};

/* Roast gauge: light roast → dark roast, with a marker at this coffee's level */
function RoastGauge({ level = 3, label }) {
  const pct = ((Math.min(5, Math.max(1, level)) - 1) / 4) * 100;
  return (
    <div className="flex items-center gap-3 text-xs text-[#B9A58B]">
      {label && <span className="w-20 shrink-0">{label}</span>}
      <div
        role="img"
        aria-label={`Roast level ${level} of 5`}
        className="relative h-1.5 flex-1 rounded-full bg-gradient-to-r from-[#D9B27C] via-[#8A5A32] to-[#2A170C]"
      >
        <span
          className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#1A1009] bg-[#F6EEE2]"
          style={{ left: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function WishlistButton({ active, name, onClick, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      aria-label={active ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      className={`relative z-10 grid h-9 w-9 place-items-center rounded-full bg-[#120B06]/75 backdrop-blur-md transition-transform duration-150 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DE9E57] ${className}`}
    >
      <Heart
        aria-hidden
        className={`h-4 w-4 transition-colors ${
          active ? "fill-[#DE9E57] text-[#DE9E57]" : "text-[#EAD7B9]"
        }`}
      />
    </button>
  );
}

function AddButton({ added, name, onClick, compact = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Add ${name} to cart`}
      className={`relative z-10 inline-flex items-center gap-1.5 rounded-full text-sm font-medium transition-colors duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DE9E57] ${
        compact ? "px-3 py-1.5" : "px-4 py-2"
      } ${
        added
          ? "bg-[#8E9A74] text-[#1A0F0A]"
          : "bg-[#DE9E57] text-[#1A0F0A] hover:bg-[#EDB270]"
      }`}
    >
      {added ? <Check aria-hidden className="h-4 w-4" /> : <Plus aria-hidden className="h-4 w-4" />}
      <span aria-live="polite">{added ? "Added" : "Add to cart"}</span>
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
  className = "",
}) {
  const dispatch = useDispatch();
  const [added, setAdded] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  /* Normalise props once. Direct props win over the product object. */
  const data = useMemo(() => {
    const rawNotes = notes ?? product.notes;
    const rawDesc = description ?? product.description;
    const noteList = Array.isArray(rawNotes)
      ? rawNotes
      : typeof rawNotes === "string" && rawNotes
      ? [rawNotes]
      : [];
    const cents = priceCents ?? product.priceCents;
    return {
      id: id ?? product.id ?? "",
      name: name ?? product.name ?? "Untitled roast",
      price:
        typeof price === "number" ? price
        : typeof product.price === "number" ? product.price
        : typeof cents === "number" ? cents / 100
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
  }, [product, id, name, price, priceCents, image, description, notes, category, rating, reviews, badge, roast, roastLevel, origin]);

  const inWishlist = useSelector(selectIsInWishlist(data.id));
  const isUnavailable = useSelector(
    (state) =>
      state.admin.hydrated &&
      state.admin.products.some(
        (adminProduct) =>
          adminProduct.id === data.id && adminProduct.inStock === false,
      ),
  );
  const isWishlisted = typeof isFavoriteProp === "boolean" ? isFavoriteProp : inWishlist;
  const href = `/coffee/${data.id}`;
  const priceLabel = money.format(data.price);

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

  const Rating = () =>
    data.rating != null ? (
      <span className="inline-flex items-center gap-1 text-sm text-[#C9B697]">
        <Star aria-hidden className="h-3.5 w-3.5 fill-[#DE9E57] stroke-none" />
        {data.rating.toFixed(1)}
        {data.reviews != null && <span className="text-[#8A7868]">({data.reviews})</span>}
      </span>
    ) : null;

  /* ------------------------------ Row (compact) ----------------------------- */
  if (variant === "row") {
    return (
      <li className={`relative flex items-center gap-4 py-4 ${body.className} ${className}`}>
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full ring-1 ring-[#EAD7B9]/20">
          <Image src={data.image} alt="" fill sizes="56px" className="object-cover" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <h3 className={`${display.className} truncate text-lg ${C.text}`}>
              <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:underline">
                {data.name}
              </Link>
            </h3>
            <span aria-hidden className="mb-1 min-w-4 flex-1 border-b-2 border-dotted border-[#EAD7B9]/25" />
            <span className="shrink-0 font-semibold tabular-nums text-[#DE9E57]">{priceLabel}</span>
          </div>
          <div className="mt-1 flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs text-[#B9A58B]">
              <Rating />
              {data.origin && <span className="hidden sm:inline">{data.origin}</span>}
            </span>
            <button
              type="button"
              onClick={handleAdd}
              className="relative z-10 inline-flex items-center gap-1 text-xs font-semibold text-[#DE9E57] hover:text-white focus-visible:outline-none focus-visible:underline"
            >
              {added ? <Check aria-hidden className="h-3 w-3" /> : <Plus aria-hidden className="h-3 w-3" />}
              {added ? "Added" : "Add to cart"}
            </button>
          </div>
        </div>

        <WishlistButton active={isWishlisted} name={data.name} onClick={handleWishlist} className="bg-transparent" />
      </li>
    );
  }

  /* ------------------------- Signature (arched window) ---------------------- */
  if (variant === "signature") {
    return (
      <li className={`group relative flex flex-col ${body.className} ${className}`}>
        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-3xl border border-[#EAD7B9]/20 bg-[#2A1A11]/30 p-2 transition-colors duration-300 group-hover:border-[#DE9E57]/50">
            <div className="relative h-full w-full overflow-hidden rounded-t-[999px] rounded-b-2xl">
              <Image
                src={data.image}
                alt=""
                fill
                sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none"
              />
            </div>
          </div>
          <WishlistButton active={isWishlisted} name={data.name} onClick={handleWishlist} className="absolute bottom-5 right-5" />
        </div>

        <div className="mt-5 flex items-baseline gap-2">
          <h3 className={`${display.className} text-xl ${C.text}`}>
            <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:underline">
              {data.name}
            </Link>
          </h3>
          <span aria-hidden className="mb-1 min-w-4 flex-1 border-b-2 border-dotted border-[#EAD7B9]/25" />
          <span className="shrink-0 text-base font-semibold tabular-nums text-[#DE9E57]">{priceLabel}</span>
        </div>

        <p className={`mt-2 line-clamp-2 text-sm leading-relaxed ${C.muted}`}>{data.description}</p>

        <div className="mt-4 flex items-center justify-between">
          <Rating />
          <AddButton added={added} name={data.name} onClick={handleAdd} />
        </div>
      </li>
    );
  }

  /* --------------------------------- Catalog -------------------------------- */
  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border ${C.line} ${C.card} transition-colors duration-300 hover:border-[#DE9E57]/50 ${body.className} ${className}`}
    >
      {/* Image */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#120B06]">
        <Image
          src={data.image}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transform-none"
        />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#1A1009] to-transparent" />

        {data.badge && (
          <span className="absolute left-3 top-3 rounded-full bg-[#120B06]/85 px-3 py-1 text-xs font-medium text-[#DE9E57] backdrop-blur-sm">
            {data.badge}
          </span>
        )}
        <WishlistButton active={isWishlisted} name={data.name} onClick={handleWishlist} className="absolute right-3 top-3" />
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-center justify-between gap-3 text-sm text-[#8A7868]">
          <span className="truncate">{data.origin || data.category}</span>
          <Rating />
        </div>

        <h3 className={`${display.className} text-xl leading-snug ${C.text}`}>
          <Link
            href={href}
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-[#DE9E57] focus-visible:after:rounded-2xl"
          >
            {data.name}
          </Link>
        </h3>

        {data.notes.length > 0 && (
          <p className={`text-sm leading-relaxed ${C.muted}`}>
            {data.notes.slice(0, 3).join(", ")}
          </p>
        )}

        {data.roast && <RoastGauge level={data.roastLevel} label={data.roast} />}

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between border-t border-[#EAD7B9]/10 pt-4">
          <span className="text-lg font-semibold tabular-nums text-[#F6EEE2]">{priceLabel}</span>
          <div className="flex items-center gap-2">
            {showRemoveWishlist && (
              <button
                type="button"
                onClick={handleRemove}
                aria-label={`Remove ${data.name} from wishlist`}
                className="relative z-10 grid h-9 w-9 place-items-center rounded-full border border-[#302014] text-[#8A7868] transition-colors hover:border-red-500/40 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
              >
                <Trash2 aria-hidden className="h-4 w-4" />
              </button>
            )}
            <AddButton added={added} name={data.name} onClick={handleAdd} />
          </div>
        </div>
      </div>
    </article>
  );
});

export default ProductCard;