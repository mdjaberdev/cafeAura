"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { motion } from "framer-motion";
import {
  selectCartTotalItems,
  selectCartSubtotal,
  selectCartTableNumber,
  setTableNumber,
} from "@/redux/features/cart/cartSlice";
import { coffeeProducts, categories } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";
import { Container } from "@/components/ui/Container";
import {
  FadeIn,
  RevealOnScroll,
  StaggerContainer,
  StaggerItem,
  ScaleIn,
} from "@/components/animations";
import {
  Search,
  ShoppingBag,
  X,
  Check,
  Flame,
  Coffee,
  Sparkles,
  Truck,
  Leaf,
} from "lucide-react";

// Re-export coffeeProducts for backward compatibility
export { coffeeProducts };

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const brewingMethods = [
  {
    id: "pour-over",
    title: "Pour-Over (V60 / Chemex)",
    ratio: "1:16 (15g : 240g)",
    temp: "93°C / 200°F",
    time: "3:00–3:30",
    grind: "Medium (Sea salt)",
    tips: "Bloom with 45g water for 45s to release CO2 before continuous concentric circular pours.",
  },
  {
    id: "espresso",
    title: "Espresso Machine",
    ratio: "1:2 (18g in, 36g out)",
    temp: "93°C / 200°F",
    time: "28–32s",
    grind: "Fine (Table salt)",
    tips: "Tamp evenly with 30 lbs of level pressure. Look for hazelnut tiger-striping crema.",
  },
  {
    id: "french-press",
    title: "French Press",
    ratio: "1:15 (30g : 450g)",
    temp: "94°C / 202°F",
    time: "4:00 steep",
    grind: "Coarse (Breadcrumbs)",
    tips: "Steep undisturbed for 4 minutes, gently break the top crust with a spoon, scoop foam, then plunge.",
  },
  {
    id: "cold-brew",
    title: "Cold Brew Immersion",
    ratio: "1:8 (100g : 800g)",
    temp: "Cold / Chilled",
    time: "16–18 hrs",
    grind: "Extra Coarse",
    tips: "Steep in cold filtered water inside the fridge. Dilute 1:1 with ice, cold milk, or sparkling water.",
  },
];

function CatalogContent() {
  const searchParams = useSearchParams();
  const dispatch = useDispatch();

  const adminProducts = useSelector((state) => state.admin.products);
  const adminHydrated = useSelector((state) => state.admin.hydrated);
  const catalogItems = useMemo(
    () =>
      adminHydrated
        ? adminProducts.filter((coffee) => coffee.inStock !== false)
        : coffeeProducts,
    [adminHydrated, adminProducts],
  );

  // Search & Filter State
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [favorites, setFavorites] = useState({});

  // Brewing Guide Tab
  const [activeBrewTab, setActiveBrewTab] = useState(brewingMethods[0].id);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState("");
  const toastTimer = useRef(null);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMessage(""), 2800);
  }, []);

  // Redux Cart State
  const cartItemCount = useSelector(selectCartTotalItems);
  const cartSubtotal = useSelector(selectCartSubtotal);
  const tableNumber = useSelector(selectCartTableNumber);
  const tableNumberFromUrl = searchParams.get("table");

  useEffect(() => {
    const urlQuery = searchParams.get("search");
    if (urlQuery) {
      setSearchQuery(urlQuery);
    }
  }, [searchParams]);

  useEffect(() => {
    if (tableNumberFromUrl) {
      dispatch(setTableNumber(tableNumberFromUrl));
    }
  }, [dispatch, tableNumberFromUrl]);

  const toggleFavorite = useCallback(
    (id) => {
      setFavorites((prev) => {
        const nextVal = !prev[id];
        showToast(nextVal ? "Saved to your favorites" : "Removed from favorites");
        return { ...prev, [id]: nextVal };
      });
    },
    [showToast],
  );

  const resetFilters = useCallback(() => {
    setSelectedCategory("All");
    setSearchQuery("");
  }, []);

  // Filtered & Sorted Coffee List
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalogItems
      .filter((coffee) => {
        const matchesCategory =
          selectedCategory === "All" ||
          coffee.category === selectedCategory ||
          coffee.roast?.toLowerCase().includes(selectedCategory.toLowerCase());
        const matchesSearch =
          !q ||
          coffee.name?.toLowerCase().includes(q) ||
          coffee.origin?.toLowerCase().includes(q) ||
          coffee.notes?.some((note) => note.toLowerCase().includes(q));
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "price-low") return (a.price ?? 0) - (b.price ?? 0);
        if (sortBy === "price-high") return (b.price ?? 0) - (a.price ?? 0);
        if (sortBy === "rating") return (b.rating ?? 0) - (a.rating ?? 0);
        if (sortBy === "roast") return (b.roastLevel ?? 0) - (a.roastLevel ?? 0);
        return 0;
      });
  }, [catalogItems, selectedCategory, searchQuery, sortBy]);

  const currentMethod = useMemo(
    () => brewingMethods.find((m) => m.id === activeBrewTab) || brewingMethods[0],
    [activeBrewTab],
  );

  const hasActiveFilters = selectedCategory !== "All" || searchQuery.trim() !== "";

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#120B06] text-[#F5EBE1]">
      {/* Ambient Radial Lighting */}
      <div
        aria-hidden
        className="pointer-events-none absolute -z-10 top-16 right-4 sm:right-10 h-64 w-64 sm:h-96 sm:w-96 rounded-full bg-[#DE9E57]/10 blur-[110px] sm:blur-[130px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -z-10 top-1/2 left-4 sm:left-10 h-56 w-56 sm:h-80 sm:w-80 rounded-full bg-[#7A4C26]/12 blur-[100px] sm:blur-[120px]"
      />

      {/* Floating Cart Trigger */}
      <motion.div
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40"
      >
        <Link
          href="/cart"
          aria-label="View shopping bag"
          className="flex items-center gap-2.5 rounded-full border border-[#F5EBE1]/15 bg-[#DE9E57] px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-[#120B06] shadow-2xl shadow-black/75 transition-colors duration-200 hover:bg-[#EDB270] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5EBE1] focus-visible:ring-offset-2 focus-visible:ring-offset-[#120B06]"
        >
          <ShoppingBag aria-hidden className="h-4 w-4 shrink-0" />
          <span className="font-mono tabular-nums whitespace-nowrap">
            Bag ({cartItemCount})
          </span>
          <span className="hidden sm:inline border-l border-[#120B06]/25 pl-2.5 font-semibold tabular-nums whitespace-nowrap">
            {money.format(cartSubtotal)}
          </span>
        </Link>
      </motion.div>

      {/* Hero / Header Showcase */}
      <section className="relative overflow-hidden border-b border-[#EAD7B9]/10 pt-8 pb-8 sm:pt-14 sm:pb-12 lg:pt-16 lg:pb-14">
        <Container>
          <FadeIn direction="down" duration={0.4} distance={10}>
            <nav
              aria-label="Breadcrumb"
              className="mb-3 sm:mb-4 flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-[#8A7868]"
            >
              <Link href="/" className="transition-colors hover:text-[#DE9E57]">
                Home
              </Link>
              <span aria-hidden>/</span>
              <span className="font-medium text-[#DE9E57]">Coffee Collection</span>
            </nav>
          </FadeIn>

          <div className="max-w-3xl">
            <FadeIn direction="up" delay={0.08} duration={0.55}>
              <div className="mb-3 inline-flex items-center gap-1.5 sm:gap-2 rounded-full border border-[#DE9E57]/25 bg-[#1D120B] px-3 py-1 text-[11px] sm:text-xs font-medium text-[#DE9E57]">
                <Sparkles aria-hidden className="h-3.5 w-3.5 shrink-0" />
                <span>Small-Batch Drum Roasted · 100% Specialty Grade</span>
              </div>
            </FadeIn>

            <FadeIn direction="up" delay={0.16} duration={0.65}>
              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.12] text-[#F6EEE2]">
                Artisanal Coffee Collection
              </h1>
            </FadeIn>

            <FadeIn direction="up" delay={0.24} duration={0.65}>
              <p className="mt-3 sm:mt-4 text-xs sm:text-sm md:text-base leading-relaxed text-[#C4B5A5]">
                Explore hand-selected single-origin lots and signature espresso blends,
                responsibly sourced from high-elevation family micro-lots in Colombia,
                Ethiopia, Brazil, and Guatemala.
              </p>
            </FadeIn>

            <FadeIn direction="up" delay={0.32} duration={0.65}>
              <div className="mt-5 sm:mt-6 flex flex-wrap gap-x-5 gap-y-2.5 text-[11px] sm:text-xs text-[#B9A58B]">
                {tableNumber && (
                  <div className="flex items-center gap-1.5 font-medium text-[#DE9E57]">
                    <Coffee aria-hidden className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                    <span>Ordering for Table {tableNumber}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <Flame aria-hidden className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#DE9E57] shrink-0" />
                  <span>Roast-to-Order Freshness</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck aria-hidden className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#DE9E57] shrink-0" />
                  <span>Free Climate-Neutral Shipping over $40</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Leaf aria-hidden className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#DE9E57] shrink-0" />
                  <span>100% Recyclable Plant-Based Pouches</span>
                </div>
              </div>
            </FadeIn>
          </div>
        </Container>
      </section>

      {/* Main Catalog Section */}
      <section className="py-8 sm:py-12 lg:py-14">
        <Container>
          <FadeIn direction="up" delay={0.2} duration={0.55}>
            <div className="mb-8 sm:mb-10 space-y-4">
              {/* Search & Sort Row */}
              <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sm:gap-4">
                <div className="relative flex-1 md:max-w-md">
                  <Search
                    aria-hidden
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A7868]"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name, origin, or flavor note..."
                    aria-label="Search coffees"
                    className="w-full rounded-xl border border-[#EAD7B9]/15 bg-[#180E07] py-2.5 pl-10 pr-9 text-xs sm:text-sm text-[#F5EBE1] placeholder-[#7A6A5E] transition-colors focus:border-[#DE9E57] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#DE9E57]/40"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#8A7868] transition-colors hover:text-[#F5EBE1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DE9E57]"
                    >
                      <X aria-hidden className="h-4 w-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                  <label htmlFor="catalog-sort" className="text-xs text-[#8A7868] whitespace-nowrap">
                    Sort by
                  </label>
                  <select
                    id="catalog-sort"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full sm:w-auto cursor-pointer rounded-xl border border-[#EAD7B9]/15 bg-[#180E07] px-3.5 py-2.5 text-xs sm:text-sm text-[#C4B5A5] transition-colors focus:border-[#DE9E57] focus:outline-none"
                  >
                    <option value="featured">Featured Roasts</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Highest Customer Rating</option>
                    <option value="roast">Roast Intensity (Dark to Light)</option>
                  </select>
                </div>
              </div>

              {/* Category Tabs */}
              <div
                role="tablist"
                aria-label="Coffee categories"
                className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 -mx-1 px-1"
              >
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <motion.button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setSelectedCategory(cat)}
                      className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DE9E57] ${
                        isActive
                          ? "bg-[#DE9E57] font-semibold text-[#120B06] shadow-md shadow-[#DE9E57]/15"
                          : "border border-[#EAD7B9]/12 bg-[#180E07] text-[#C4B5A5] hover:border-[#DE9E57]/40 hover:text-[#F5EBE1]"
                      }`}
                    >
                      {cat}
                    </motion.button>
                  );
                })}
              </div>

              {/* Active Filters Summary */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs text-[#8A7868]">
                <span>
                  Showing{" "}
                  <strong className="font-semibold text-[#DE9E57] tabular-nums">
                    {filteredProducts.length}
                  </strong>{" "}
                  {filteredProducts.length === 1 ? "coffee" : "coffees"}
                  {selectedCategory !== "All" && ` in ${selectedCategory}`}
                  {searchQuery.trim() && ` matching "${searchQuery.trim()}"`}
                </span>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="cursor-pointer font-medium text-[#DE9E57] hover:underline focus-visible:outline-none focus-visible:underline"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            </div>
          </FadeIn>

          {/* Product Grid */}
          {filteredProducts.length === 0 ? (
            <ScaleIn duration={0.4}>
              <div className="rounded-2xl border border-dashed border-[#EAD7B9]/15 bg-[#160D07]/60 px-4 py-14 text-center">
                <Coffee aria-hidden className="mx-auto mb-3 h-10 w-10 text-[#8A7868]" />
                <h2 className="text-base font-semibold text-[#F6EEE2]">No coffees found</h2>
                <p className="mx-auto mt-1 max-w-sm text-xs text-[#A89A8D]">
                  We couldn&apos;t find any roasts matching your search. Try broadening your
                  terms or resetting filters.
                </p>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={resetFilters}
                  className="mt-5 cursor-pointer rounded-full bg-[#DE9E57] px-5 py-2.5 text-xs font-semibold text-[#120B06] transition-colors hover:bg-[#EDB270]"
                >
                  View All Coffees
                </motion.button>
              </div>
            </ScaleIn>
          ) : (
            <StaggerContainer
              key={`${selectedCategory}-${sortBy}-${searchQuery}`}
              staggerDelay={0.06}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6 lg:gap-7"
            >
              {filteredProducts.map((coffee) => (
                <StaggerItem key={coffee.id}>
                  <ProductCard
                    product={coffee}
                    variant="catalog"
                    imageAspectClass="aspect-square"
                    isFavorite={!!favorites[coffee.id]}
                    onToggleFavorite={toggleFavorite}
                    onAddToCart={() => showToast(`Added ${coffee.name} to your cart`)}
                  />
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </Container>
      </section>

      {/* Brewing Guide */}
      <section className="border-t border-[#EAD7B9]/10 bg-[#0F0804] py-12 sm:py-16 lg:py-20">
        <Container>
          <RevealOnScroll direction="up" duration={0.6}>
            <div className="mx-auto mb-8 sm:mb-10 max-w-2xl text-center">
              <span className="mb-2 block text-[11px] sm:text-xs font-semibold uppercase tracking-widest text-[#DE9E57]">
                The Ritual
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-[#F6EEE2]">
                Master Coffee Brewing Guide
              </h2>
              <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm leading-relaxed text-[#C4B5A5]">
                Unlock the maximum aromatic potential of your beans with our tested barista
                recipes.
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll direction="up" delay={0.08} duration={0.55}>
            <div
              role="tablist"
              aria-label="Brewing methods"
              className="mb-6 sm:mb-8 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-2 -mx-1 px-1"
            >
              {brewingMethods.map((method) => {
                const active = activeBrewTab === method.id;
                return (
                  <motion.button
                    key={method.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setActiveBrewTab(method.id)}
                    className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DE9E57] ${
                      active
                        ? "bg-[#DE9E57] font-semibold text-[#120B06] shadow-md shadow-[#DE9E57]/10"
                        : "border border-[#EAD7B9]/12 bg-[#180E07] text-[#A89A8D] hover:border-[#DE9E57]/35 hover:text-[#F5EBE1]"
                    }`}
                  >
                    {method.title}
                  </motion.button>
                );
              })}
            </div>
          </RevealOnScroll>

          <ScaleIn delay={0.12} duration={0.55}>
            <FadeIn
              key={currentMethod.id}
              direction="up"
              distance={10}
              duration={0.3}
              className="mx-auto max-w-3xl rounded-2xl border border-[#EAD7B9]/15 bg-[#180E07] p-5 sm:p-7 md:p-8 shadow-xl"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 border-b border-[#EAD7B9]/10 pb-5 sm:pb-6 text-left sm:text-center">
                <div className="rounded-xl bg-[#120B06]/60 p-3 sm:bg-transparent sm:p-0">
                  <span className="mb-1 block text-[10px] sm:text-[11px] uppercase tracking-wider text-[#8A7868]">
                    Brew Ratio
                  </span>
                  <span className="font-mono text-xs sm:text-sm font-semibold text-[#F6EEE2]">
                    {currentMethod.ratio}
                  </span>
                </div>
                <div className="rounded-xl bg-[#120B06]/60 p-3 sm:bg-transparent sm:p-0">
                  <span className="mb-1 block text-[10px] sm:text-[11px] uppercase tracking-wider text-[#8A7868]">
                    Water Temp
                  </span>
                  <span className="font-mono text-xs sm:text-sm font-semibold text-[#F6EEE2]">
                    {currentMethod.temp}
                  </span>
                </div>
                <div className="rounded-xl bg-[#120B06]/60 p-3 sm:bg-transparent sm:p-0">
                  <span className="mb-1 block text-[10px] sm:text-[11px] uppercase tracking-wider text-[#8A7868]">
                    Brew Time
                  </span>
                  <span className="font-mono text-xs sm:text-sm font-semibold text-[#F6EEE2]">
                    {currentMethod.time}
                  </span>
                </div>
                <div className="rounded-xl bg-[#120B06]/60 p-3 sm:bg-transparent sm:p-0">
                  <span className="mb-1 block text-[10px] sm:text-[11px] uppercase tracking-wider text-[#8A7868]">
                    Grind Size
                  </span>
                  <span className="text-xs sm:text-sm font-semibold text-[#F6EEE2]">
                    {currentMethod.grind}
                  </span>
                </div>
              </div>

              <div className="pt-5 sm:pt-6">
                <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#DE9E57]">
                  <Sparkles aria-hidden className="h-3.5 w-3.5 shrink-0" />
                  Barista Pro Tip
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-[#C4B5A5]">
                  {currentMethod.tips}
                </p>
              </div>
            </FadeIn>
          </ScaleIn>
        </Container>
      </section>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 sm:bottom-6 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-sm z-50 flex items-center gap-2.5 rounded-xl border border-[#DE9E57]/40 bg-[#1C120B]/95 px-4 py-3 text-xs font-medium text-[#F5EBE1] shadow-2xl backdrop-blur-md"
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

export function CoffeeCatalog() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#120B06]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#DE9E57] border-t-transparent" />
        </div>
      }
    >
      <CatalogContent />
    </Suspense>
  );
}

export default CoffeeCatalog;