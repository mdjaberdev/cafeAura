"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useSelector, useDispatch } from "react-redux";
import {
  selectWishlistItems,
  selectWishlistTotalItems,
  clearWishlist,
} from "@/redux/features/wishlist/wishlistSlice";
import { addToCart } from "@/redux/features/cart/cartSlice";
import { Container } from "@/components/ui/Container";
import { ProductCard } from "@/components/ProductCard";
import { coffeeProducts } from "@/data/products";
import {
  Heart,
  Trash2,
  ShoppingBag,
  ArrowRight,
  Sparkles,
  Check,
} from "lucide-react";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/components/animations";
import { motion } from "framer-motion";

export default function WishlistPage() {
  const dispatch = useDispatch();
  const wishlistItems = useSelector(selectWishlistItems);
  const totalWishlist = useSelector(selectWishlistTotalItems);

  const [mounted, setMounted] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const toastTimer = useRef(null);

  useEffect(() => {
    setMounted(true);
    return () => clearTimeout(toastTimer.current);
  }, []);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMessage(""), 2600);
  }, []);

  const handleAddAllToCart = useCallback(() => {
    if (wishlistItems.length === 0) return;
    wishlistItems.forEach((product) => {
      dispatch(
        addToCart({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          category: product.category,
          description: product.description,
          origin: product.origin,
          quantity: 1,
        })
      );
    });
    showToast(
      `Added ${wishlistItems.length} saved ${wishlistItems.length === 1 ? "coffee" : "coffees"} to your cart`
    );
  }, [dispatch, wishlistItems, showToast]);

  const handleClearWishlist = useCallback(() => {
    dispatch(clearWishlist());
    showToast("Cleared your wishlist");
  }, [dispatch, showToast]);

  if (!mounted) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#120B06]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#DE9E57] border-t-transparent" />
          <span className="text-xs text-[#8A7868]">Loading your wishlist...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#120B06] py-10 sm:py-16 text-[#F5EBE1]">
      {/* Ambient background lighting */}
      <div
        aria-hidden
        className="pointer-events-none absolute -z-10 top-20 right-10 h-80 w-80 rounded-full bg-[#DE9E57]/10 blur-[140px]"
      />

      <Container>
        {/* Breadcrumb */}
        <FadeIn direction="down" duration={0.4}>
          <nav
            aria-label="Breadcrumb"
            className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#8A7868]"
          >
            <Link href="/" className="transition-colors hover:text-[#DE9E57]">
              Home
            </Link>
            <span aria-hidden>/</span>
            <Link href="/coffee" className="transition-colors hover:text-[#DE9E57]">
              Coffee
            </Link>
            <span aria-hidden>/</span>
            <span className="font-medium text-[#DE9E57]">Wishlist</span>
          </nav>
        </FadeIn>

        {/* Page Heading & Actions */}
        <FadeIn direction="up" delay={0.1} duration={0.5}>
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#EAD7B9]/12 pb-6 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2.5 inline-flex items-center gap-2 rounded-full border border-[#DE9E57]/25 bg-[#1D120B] px-3 py-1 text-xs font-medium text-[#DE9E57]">
                <Heart aria-hidden className="h-3.5 w-3.5 fill-[#DE9E57]" />
                <span>Your Curated Favorites</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F6EEE2]">
                Saved Coffees
              </h1>
            </div>

            {wishlistItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleAddAllToCart}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#DE9E57] px-4 py-2.5 text-xs font-semibold text-[#120B06] shadow-md shadow-[#DE9E57]/15 transition-colors hover:bg-[#EDB270] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DE9E57] focus-visible:ring-offset-2 focus-visible:ring-offset-[#120B06]"
                >
                  <ShoppingBag aria-hidden className="h-3.5 w-3.5" />
                  <span>Add All to Cart</span>
                </motion.button>

                <button
                  type="button"
                  onClick={handleClearWishlist}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#EAD7B9]/15 bg-[#180E07] px-4 py-2.5 text-xs font-medium text-[#B9A58B] transition-colors hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
                >
                  <Trash2 aria-hidden className="h-3.5 w-3.5" />
                  <span>Clear Wishlist</span>
                </button>
              </div>
            )}
          </div>
        </FadeIn>

        {/* Wishlist Items or Empty State */}
        {wishlistItems.length === 0 ? (
          <FadeIn direction="up" delay={0.15}>
            <div className="my-4 rounded-3xl border border-dashed border-[#EAD7B9]/15 bg-[#160D07]/70 px-6 py-14 sm:py-20 text-center">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full border border-[#EAD7B9]/15 bg-[#20130A] text-[#8A7868]">
                <Heart aria-hidden className="h-10 w-10 stroke-[1.5]" />
              </div>
              <h2 className="font-serif text-2xl font-semibold text-[#F6EEE2]">
                Your wishlist is empty
              </h2>
              <p className="mx-auto mt-2 max-w-md text-xs sm:text-sm leading-relaxed text-[#A89A8D]">
                Save your favorite artisanal lots, single origins, and espresso blends here to
                revisit or add to your ritual anytime.
              </p>
              <div className="mt-6 flex justify-center">
                <Link
                  href="/coffee"
                  className="inline-flex items-center gap-2 rounded-full bg-[#DE9E57] px-6 py-3 text-xs sm:text-sm font-semibold text-[#120B06] shadow-lg shadow-[#DE9E57]/15 transition-colors hover:bg-[#EDB270] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DE9E57] focus-visible:ring-offset-2 focus-visible:ring-offset-[#120B06]"
                >
                  <span>Explore Coffees</span>
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </Link>
              </div>

              {/* Recommended Coffees */}
              <div className="mt-14 border-t border-[#EAD7B9]/10 pt-12 text-left">
                <div className="mb-6 flex items-center justify-between gap-4">
                  <div>
                    <span className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#DE9E57]">
                      <Sparkles aria-hidden className="h-3.5 w-3.5" />
                      Recommendations
                    </span>
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-[#F6EEE2]">
                      Popular House Roasts
                    </h3>
                    <p className="text-xs text-[#8A7868]">
                      Tap the heart on any card to save it to your wishlist
                    </p>
                  </div>
                  <Link
                    href="/coffee"
                    className="hidden sm:inline-flex items-center gap-1 text-xs font-medium text-[#DE9E57] hover:underline"
                  >
                    <span>View All Roasts</span>
                    <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                  {coffeeProducts.slice(0, 4).map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      variant="catalog"
                      imageAspectClass="aspect-square"
                      onAddToCart={() => showToast(`Added ${product.name} to your cart`)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </FadeIn>
        ) : (
          <div>
            <div className="mb-4 text-xs text-[#8A7868]">
              Showing{" "}
              <strong className="font-semibold text-[#DE9E57] tabular-nums">
                {totalWishlist}
              </strong>{" "}
              saved {totalWishlist === 1 ? "coffee" : "coffees"}
            </div>

            <StaggerContainer
              staggerDelay={0.07}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-7"
            >
              {wishlistItems.map((product) => (
                <StaggerItem key={product.id} className="h-full">
                  <ProductCard
                    product={product}
                    variant="catalog"
                    imageAspectClass="aspect-square"
                    showRemoveWishlist
                    onAddToCart={() => showToast(`Added ${product.name} to your cart`)}
                  />
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        )}
      </Container>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-sm z-50 flex items-center gap-2.5 rounded-xl border border-[#DE9E57]/40 bg-[#1C120B]/95 px-4 py-3 text-xs font-medium text-[#F5EBE1] shadow-2xl backdrop-blur-md"
        >
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#DE9E57]/20 text-[#DE9E57]">
            <Check aria-hidden className="h-3.5 w-3.5" />
          </span>
          <span className="truncate">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}