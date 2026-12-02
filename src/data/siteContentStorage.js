"use client";

import { useMemo, useSyncExternalStore } from "react";

export const SITE_CONTENT_STORAGE_KEY = "cafe_aura_site_content_v1";
export const SITE_CONTENT_EVENT = "cafe-aura-site-content-change";

export const HOME_SECTION_META = [
  {
    key: "hero",
    label: "Hero Banner",
    description: "Main headline, coffee cup showcase, and primary CTA.",
  },
  {
    key: "signatureCoffees",
    label: "Signature Coffees",
    description: "Featured house coffee grid with quick add-to-cart.",
  },
  {
    key: "ourStory",
    label: "Our Story",
    description: "Brand heritage narrative and coffee varieties strip.",
  },
  {
    key: "coffeeJourney",
    label: "Coffee Journey Gallery",
    description: "Farm-to-cup photo mosaic and interactive lightbox.",
  },
  {
    key: "testimonials",
    label: "Testimonials",
    description: "Customer reviews carousel from café regulars.",
  },
  {
    key: "whyChooseUs",
    label: "Why Choose Us",
    description: "Four core quality pillars and detail modal.",
  },
  {
    key: "callToAction",
    label: "Call To Action",
    description: "Closing banner prompting visitors to shop or explore.",
  },
];

export const DEFAULT_SITE_CONTENT = {
  sections: {
    order: [
      "hero",
      "signatureCoffees",
      "ourStory",
      "coffeeJourney",
      "testimonials",
      "whyChooseUs",
      "callToAction",
    ],
    enabled: {
      hero: true,
      signatureCoffees: true,
      ourStory: true,
      coffeeJourney: true,
      testimonials: true,
      whyChooseUs: true,
      callToAction: true,
    },
  },
  hero: {
    headline: "Slow mornings, hand-roasted and poured just for you.",
    subtitle:
      "Small-batch coffee from farms we know by name. Roasted this week, brewed the way you like it.",
    ctaLabel: "Shop our roasts",
    customerCountLabel: "1,000+",
    heroImage:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&h=1000&q=80",
  },
  signatureCoffees: {
    heading: "Our signature coffees, made to be lingered over.",
    subtitle:
      "Six house drinks, each built around one origin and one idea. Pick a favorite and we'll make it fresh.",
    viewAllLabel: "View the full menu",
  },
  ourStory: {
    heading:
      "We started with a few friends, one roaster and a very good cup.",
    paragraph1:
      "Café Aura began in 1954, when a group of coffee lovers set out to make exceptional coffee that people could enjoy, share and savor every day. We still do it the same way: small batches, patient roasting, and no shortcuts.",
    expandedParagraph1:
      "We buy single-origin, high-altitude beans directly from fair-trade farms in Colombia, Ethiopia and Guatemala, then roast them in micro-batches on a drum roaster.",
    expandedParagraph2:
      "Every bean is 100% Arabica specialty grade and sorted by hand.",
    ctaLabel: "Shop our coffee",
    ctaCaption: "Taste the care behind every cup.",
  },
  coffeeJourney: {
    heading: "From the farm to your cup, one careful step at a time.",
    subtitle:
      "Handpicked beans, patient roasting and a counter full of regulars. Here's what a day at Café Aura looks like.",
  },
  testimonials: {
    heading: "Our regulars say it better than we can.",
    subtitle:
      "Over 1,000 people stop by for their daily cup. Here are a few of them.",
  },
  whyChooseUs: {
    badge: "The Café Aura Standard",
    heading: "Why choose us for your daily cup?",
    subtitle:
      "From bean to cup, we ensure every sip is a premium, unhurried experience.",
  },
  callToAction: {
    badge: "Freshly Roasted Daily",
    heading: "Ready to experience the finest coffee?",
    subtitle:
      "Take the first step toward discovering your new favorite brew—roasted in small batches and delivered at peak aroma.",
    primaryCtaLabel: "Shop Now",
    secondaryCtaLabel: "Explore Our Roastery",
  },
  footer: {
    tagline:
      "Café Aura offers premium, expertly crafted coffee that delivers rich flavors and an unforgettable experience in every cup.",
    addressLine1: "1234 Coffee Lane, Suite 100",
    addressLine2: "Seattle, United States",
    email: "majidur.uiux@gmail.com",
    phone: "+880 1787-123941",
    copyright: "© 2026 Café Aura. All Rights Reserved.",
  },
};

const DEFAULT_SERIALIZED = JSON.stringify(DEFAULT_SITE_CONTENT);

export function isValidImageSrc(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function mergeSiteContent(parsed) {
  const input = parsed && typeof parsed === "object" ? parsed : {};
  const defaultOrder = DEFAULT_SITE_CONTENT.sections.order;
  const inputOrder = Array.isArray(input.sections?.order)
    ? input.sections.order.filter((key) => defaultOrder.includes(key))
    : [];
  const mergedOrder = [
    ...inputOrder,
    ...defaultOrder.filter((key) => !inputOrder.includes(key)),
  ];

  return {
    sections: {
      order: mergedOrder,
      enabled: {
        ...DEFAULT_SITE_CONTENT.sections.enabled,
        ...(input.sections?.enabled || {}),
      },
    },
    hero: { ...DEFAULT_SITE_CONTENT.hero, ...(input.hero || {}) },
    signatureCoffees: {
      ...DEFAULT_SITE_CONTENT.signatureCoffees,
      ...(input.signatureCoffees || {}),
    },
    ourStory: { ...DEFAULT_SITE_CONTENT.ourStory, ...(input.ourStory || {}) },
    coffeeJourney: {
      ...DEFAULT_SITE_CONTENT.coffeeJourney,
      ...(input.coffeeJourney || {}),
    },
    testimonials: {
      ...DEFAULT_SITE_CONTENT.testimonials,
      ...(input.testimonials || {}),
    },
    whyChooseUs: {
      ...DEFAULT_SITE_CONTENT.whyChooseUs,
      ...(input.whyChooseUs || {}),
    },
    callToAction: {
      ...DEFAULT_SITE_CONTENT.callToAction,
      ...(input.callToAction || {}),
    },
    footer: { ...DEFAULT_SITE_CONTENT.footer, ...(input.footer || {}) },
  };
}

export function loadSiteContent() {
  if (typeof window === "undefined") return DEFAULT_SITE_CONTENT;
  try {
    const raw = window.localStorage.getItem(SITE_CONTENT_STORAGE_KEY);
    if (!raw) return DEFAULT_SITE_CONTENT;
    return mergeSiteContent(JSON.parse(raw));
  } catch {
    return DEFAULT_SITE_CONTENT;
  }
}

export function saveSiteContent(content) {
  if (typeof window === "undefined") return;
  try {
    const merged = mergeSiteContent(content);
    window.localStorage.setItem(
      SITE_CONTENT_STORAGE_KEY,
      JSON.stringify(merged),
    );
    window.dispatchEvent(new Event(SITE_CONTENT_EVENT));
  } catch {}
}

export function resetSiteContent() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SITE_CONTENT_STORAGE_KEY, DEFAULT_SERIALIZED);
    window.dispatchEvent(new Event(SITE_CONTENT_EVENT));
  } catch {}
}

function getSiteContentSnapshot() {
  if (typeof window === "undefined") return DEFAULT_SERIALIZED;
  try {
    return (
      window.localStorage.getItem(SITE_CONTENT_STORAGE_KEY) ||
      DEFAULT_SERIALIZED
    );
  } catch {
    return DEFAULT_SERIALIZED;
  }
}

function subscribeToSiteContent(callback) {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event) => {
    if (event.key === SITE_CONTENT_STORAGE_KEY || event.key === null) {
      callback();
    }
  };
  const handleCustom = () => callback();

  window.addEventListener("storage", handleStorage);
  window.addEventListener(SITE_CONTENT_EVENT, handleCustom);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(SITE_CONTENT_EVENT, handleCustom);
  };
}

export function useSiteContent() {
  const raw = useSyncExternalStore(
    subscribeToSiteContent,
    getSiteContentSnapshot,
    () => DEFAULT_SERIALIZED,
  );

  return useMemo(() => {
    try {
      return mergeSiteContent(JSON.parse(raw));
    } catch {
      return DEFAULT_SITE_CONTENT;
    }
  }, [raw]);
}
