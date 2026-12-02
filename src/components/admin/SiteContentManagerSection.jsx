"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Layers,
  RotateCcw,
  Save,
} from "lucide-react";
import {
  DEFAULT_SITE_CONTENT,
  HOME_SECTION_META,
  isValidImageSrc,
  loadSiteContent,
  resetSiteContent,
  saveSiteContent,
} from "@/data/siteContentStorage";

const CONTENT_TABS = [
  { key: "components", label: "Components & Order" },
  { key: "hero", label: "Hero" },
  { key: "signatureCoffees", label: "Signature" },
  { key: "ourStory", label: "Our Story" },
  { key: "coffeeJourney", label: "Journey" },
  { key: "testimonials", label: "Testimonials" },
  { key: "whyChooseUs", label: "Why Choose Us" },
  { key: "callToAction", label: "Call To Action" },
  { key: "footer", label: "Footer" },
];

const inputClassName =
  "mt-2 w-full rounded-xl border border-white/10 bg-[#120B06] px-4 py-2.5 text-sm text-[#F5EBE1] outline-none transition placeholder:text-[#9A8978] focus:border-[#DE9E57]";

const SECTION_META_MAP = Object.fromEntries(
  HOME_SECTION_META.map((item) => [item.key, item]),
);

export function SiteContentManagerSection() {
  const [draft, setDraft] = useState(() => loadSiteContent());
  const [activeTab, setActiveTab] = useState("components");
  const [statusMessage, setStatusMessage] = useState({ type: "", text: "" });

  function updateSectionField(sectionKey, fieldKey, value) {
    setStatusMessage({ type: "", text: "" });
    setDraft((prev) => ({
      ...prev,
      [sectionKey]: {
        ...prev[sectionKey],
        [fieldKey]: value,
      },
    }));
  }

  function handleToggleSection(sectionKey) {
    setStatusMessage({ type: "", text: "" });
    setDraft((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        enabled: {
          ...prev.sections.enabled,
          [sectionKey]: prev.sections.enabled[sectionKey] === false,
        },
      },
    }));
  }

  function handleMoveSection(index, direction) {
    setStatusMessage({ type: "", text: "" });
    setDraft((prev) => {
      const nextOrder = [...prev.sections.order];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= nextOrder.length) return prev;
      [nextOrder[index], nextOrder[targetIndex]] = [
        nextOrder[targetIndex],
        nextOrder[index],
      ];
      return {
        ...prev,
        sections: {
          ...prev.sections,
          order: nextOrder,
        },
      };
    });
  }

  function handleSave(event) {
    event.preventDefault();
    setStatusMessage({ type: "", text: "" });

    if (draft.hero.heroImage && !isValidImageSrc(draft.hero.heroImage)) {
      setActiveTab("hero");
      setStatusMessage({
        type: "error",
        text: "Hero image must be a valid HTTPS URL or a local path starting with '/'.",
      });
      return;
    }

    saveSiteContent(draft);
    setStatusMessage({
      type: "success",
      text: "Website text content & components saved to localStorage.",
    });
  }

  function handleReset() {
    if (
      window.confirm(
        "Restore all homepage sections, order, and website text content to defaults?",
      )
    ) {
      resetSiteContent();
      setDraft(DEFAULT_SITE_CONTENT);
      setStatusMessage({
        type: "success",
        text: "Website content restored to defaults.",
      });
    }
  }

  const enabledCount = draft.sections.order.filter(
    (key) => draft.sections.enabled[key] !== false,
  ).length;

  return (
    <section
      aria-label="Website content and components manager"
      className="mt-8 rounded-2xl border border-white/[0.08] bg-[#1B110A] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="rounded-xl bg-[#DE9E57]/10 p-2 text-[#DE9E57]">
              <FileText size={18} aria-hidden="true" />
            </span>
            <h2 className="text-xl font-semibold text-[#F5EBE1]">
              Website content &amp; components
            </h2>
            <span className="rounded-full border border-[#DE9E57]/25 bg-[#DE9E57]/10 px-2.5 py-0.5 text-xs font-medium text-[#DE9E57]">
              {enabledCount}/{draft.sections.order.length} active
            </span>
          </div>
          <p className="mt-1.5 text-sm text-[#9A8978]">
            Show, hide, or reorder homepage components and customize text
            across the storefront and footer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/10 px-3 text-xs font-medium text-[#E8D8C7] transition hover:border-[#DE9E57]/40 hover:text-[#DE9E57]"
          >
            Preview site
            <ExternalLink size={13} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-white/10 px-3 text-xs font-medium text-[#B9A795] transition hover:border-[#DE9E57]/40 hover:text-[#DE9E57]"
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reset defaults
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      <div
        className="mt-5 flex flex-wrap gap-2"
        role="tablist"
        aria-label="Website content sections"
      >
        {CONTENT_TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                isActive
                  ? "border-[#DE9E57] bg-[#DE9E57] text-[#120B06]"
                  : "border-white/10 bg-[#120B06]/70 text-[#C4B5A5] hover:border-[#DE9E57]/40 hover:text-[#F5EBE1]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSave} className="mt-5">
        {activeTab === "components" && (
          <div className="space-y-3">
            <p className="flex items-center gap-2 text-xs text-[#9A8978]">
              <Layers size={14} className="text-[#DE9E57]" aria-hidden="true" />
              Toggle visibility or change the vertical order of homepage
              sections.
            </p>
            {draft.sections.order.map((sectionKey, index) => {
              const meta = SECTION_META_MAP[sectionKey] || {
                label: sectionKey,
                description: "",
              };
              const isEnabled = draft.sections.enabled[sectionKey] !== false;

              return (
                <div
                  key={sectionKey}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#120B06]/75 px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[#9A8978]">
                        0{index + 1}
                      </span>
                      <p className="text-sm font-medium text-[#F5EBE1]">
                        {meta.label}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          isEnabled
                            ? "bg-emerald-500/10 text-emerald-300"
                            : "bg-white/5 text-[#9A8978]"
                        }`}
                      >
                        {isEnabled ? "Visible" : "Hidden"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#9A8978]">
                      {meta.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleMoveSection(index, -1)}
                      disabled={index === 0}
                      aria-label={`Move ${meta.label} up`}
                      className="rounded-lg border border-white/10 p-2 text-[#C4B5A5] transition hover:border-[#DE9E57]/40 hover:text-[#DE9E57] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ArrowUp size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMoveSection(index, 1)}
                      disabled={index === draft.sections.order.length - 1}
                      aria-label={`Move ${meta.label} down`}
                      className="rounded-lg border border-white/10 p-2 text-[#C4B5A5] transition hover:border-[#DE9E57]/40 hover:text-[#DE9E57] disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ArrowDown size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleSection(sectionKey)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                        isEnabled
                          ? "border-white/10 bg-[#1B110A] text-[#E8D8C7] hover:border-red-400/40 hover:text-red-300"
                          : "border-[#DE9E57]/40 bg-[#DE9E57]/15 text-[#DE9E57] hover:bg-[#DE9E57] hover:text-[#120B06]"
                      }`}
                    >
                      {isEnabled ? (
                        <>
                          <EyeOff size={13} aria-hidden="true" />
                          Hide
                        </>
                      ) : (
                        <>
                          <Eye size={13} aria-hidden="true" />
                          Show
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "hero" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-[#E8D8C7] sm:col-span-2">
              Hero headline
              <input
                required
                value={draft.hero.headline}
                onChange={(e) =>
                  updateSectionField("hero", "headline", e.target.value)
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7] sm:col-span-2">
              Hero subtitle
              <textarea
                rows={2}
                required
                value={draft.hero.subtitle}
                onChange={(e) =>
                  updateSectionField("hero", "subtitle", e.target.value)
                }
                className={`${inputClassName} resize-y`}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7]">
              Primary CTA button text
              <input
                required
                value={draft.hero.ctaLabel}
                onChange={(e) =>
                  updateSectionField("hero", "ctaLabel", e.target.value)
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7]">
              Customer count label
              <input
                required
                value={draft.hero.customerCountLabel}
                onChange={(e) =>
                  updateSectionField(
                    "hero",
                    "customerCountLabel",
                    e.target.value,
                  )
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7] sm:col-span-2">
              Hero image URL (HTTPS or /local path)
              <input
                value={draft.hero.heroImage}
                onChange={(e) =>
                  updateSectionField("hero", "heroImage", e.target.value)
                }
                className={inputClassName}
              />
            </label>
          </div>
        )}

        {activeTab === "signatureCoffees" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-[#E8D8C7] sm:col-span-2">
              Section heading
              <input
                required
                value={draft.signatureCoffees.heading}
                onChange={(e) =>
                  updateSectionField(
                    "signatureCoffees",
                    "heading",
                    e.target.value,
                  )
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7] sm:col-span-2">
              Section subtitle
              <textarea
                rows={2}
                required
                value={draft.signatureCoffees.subtitle}
                onChange={(e) =>
                  updateSectionField(
                    "signatureCoffees",
                    "subtitle",
                    e.target.value,
                  )
                }
                className={`${inputClassName} resize-y`}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7]">
              View all link label
              <input
                required
                value={draft.signatureCoffees.viewAllLabel}
                onChange={(e) =>
                  updateSectionField(
                    "signatureCoffees",
                    "viewAllLabel",
                    e.target.value,
                  )
                }
                className={inputClassName}
              />
            </label>
          </div>
        )}

        {activeTab === "ourStory" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-[#E8D8C7] sm:col-span-2">
              Story heading
              <input
                required
                value={draft.ourStory.heading}
                onChange={(e) =>
                  updateSectionField("ourStory", "heading", e.target.value)
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7] sm:col-span-2">
              Main paragraph
              <textarea
                rows={3}
                required
                value={draft.ourStory.paragraph1}
                onChange={(e) =>
                  updateSectionField("ourStory", "paragraph1", e.target.value)
                }
                className={`${inputClassName} resize-y`}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7] sm:col-span-2">
              Expanded paragraph 1
              <textarea
                rows={2}
                value={draft.ourStory.expandedParagraph1}
                onChange={(e) =>
                  updateSectionField(
                    "ourStory",
                    "expandedParagraph1",
                    e.target.value,
                  )
                }
                className={`${inputClassName} resize-y`}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7] sm:col-span-2">
              Expanded highlight line
              <input
                value={draft.ourStory.expandedParagraph2}
                onChange={(e) =>
                  updateSectionField(
                    "ourStory",
                    "expandedParagraph2",
                    e.target.value,
                  )
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7]">
              Button text
              <input
                required
                value={draft.ourStory.ctaLabel}
                onChange={(e) =>
                  updateSectionField("ourStory", "ctaLabel", e.target.value)
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7]">
              Caption beside button
              <input
                value={draft.ourStory.ctaCaption}
                onChange={(e) =>
                  updateSectionField("ourStory", "ctaCaption", e.target.value)
                }
                className={inputClassName}
              />
            </label>
          </div>
        )}

        {activeTab === "coffeeJourney" && (
          <div className="space-y-4">
            <label className="block text-sm text-[#E8D8C7]">
              Journey heading
              <input
                required
                value={draft.coffeeJourney.heading}
                onChange={(e) =>
                  updateSectionField("coffeeJourney", "heading", e.target.value)
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7]">
              Journey subtitle
              <textarea
                rows={2}
                required
                value={draft.coffeeJourney.subtitle}
                onChange={(e) =>
                  updateSectionField(
                    "coffeeJourney",
                    "subtitle",
                    e.target.value,
                  )
                }
                className={`${inputClassName} resize-y`}
              />
            </label>
          </div>
        )}

        {activeTab === "testimonials" && (
          <div className="space-y-4">
            <label className="block text-sm text-[#E8D8C7]">
              Testimonials heading
              <input
                required
                value={draft.testimonials.heading}
                onChange={(e) =>
                  updateSectionField("testimonials", "heading", e.target.value)
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7]">
              Testimonials subtitle
              <textarea
                rows={2}
                required
                value={draft.testimonials.subtitle}
                onChange={(e) =>
                  updateSectionField("testimonials", "subtitle", e.target.value)
                }
                className={`${inputClassName} resize-y`}
              />
            </label>
          </div>
        )}

        {activeTab === "whyChooseUs" && (
          <div className="space-y-4">
            <label className="block text-sm text-[#E8D8C7]">
              Top badge label
              <input
                required
                value={draft.whyChooseUs.badge}
                onChange={(e) =>
                  updateSectionField("whyChooseUs", "badge", e.target.value)
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7]">
              Section heading
              <input
                required
                value={draft.whyChooseUs.heading}
                onChange={(e) =>
                  updateSectionField("whyChooseUs", "heading", e.target.value)
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7]">
              Section subtitle
              <textarea
                rows={2}
                required
                value={draft.whyChooseUs.subtitle}
                onChange={(e) =>
                  updateSectionField("whyChooseUs", "subtitle", e.target.value)
                }
                className={`${inputClassName} resize-y`}
              />
            </label>
          </div>
        )}

        {activeTab === "callToAction" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-[#E8D8C7] sm:col-span-2">
              Badge label
              <input
                required
                value={draft.callToAction.badge}
                onChange={(e) =>
                  updateSectionField("callToAction", "badge", e.target.value)
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7] sm:col-span-2">
              Headline
              <input
                required
                value={draft.callToAction.heading}
                onChange={(e) =>
                  updateSectionField("callToAction", "heading", e.target.value)
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7] sm:col-span-2">
              Subtitle
              <textarea
                rows={2}
                required
                value={draft.callToAction.subtitle}
                onChange={(e) =>
                  updateSectionField("callToAction", "subtitle", e.target.value)
                }
                className={`${inputClassName} resize-y`}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7]">
              Primary button label
              <input
                required
                value={draft.callToAction.primaryCtaLabel}
                onChange={(e) =>
                  updateSectionField(
                    "callToAction",
                    "primaryCtaLabel",
                    e.target.value,
                  )
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7]">
              Secondary button label
              <input
                required
                value={draft.callToAction.secondaryCtaLabel}
                onChange={(e) =>
                  updateSectionField(
                    "callToAction",
                    "secondaryCtaLabel",
                    e.target.value,
                  )
                }
                className={inputClassName}
              />
            </label>
          </div>
        )}

        {activeTab === "footer" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-[#E8D8C7] sm:col-span-2">
              Brand tagline
              <textarea
                rows={2}
                required
                value={draft.footer.tagline}
                onChange={(e) =>
                  updateSectionField("footer", "tagline", e.target.value)
                }
                className={`${inputClassName} resize-y`}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7]">
              Address line 1
              <input
                required
                value={draft.footer.addressLine1}
                onChange={(e) =>
                  updateSectionField("footer", "addressLine1", e.target.value)
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7]">
              Address line 2
              <input
                required
                value={draft.footer.addressLine2}
                onChange={(e) =>
                  updateSectionField("footer", "addressLine2", e.target.value)
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7]">
              Contact email
              <input
                type="email"
                required
                value={draft.footer.email}
                onChange={(e) =>
                  updateSectionField("footer", "email", e.target.value)
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7]">
              Contact phone
              <input
                required
                value={draft.footer.phone}
                onChange={(e) =>
                  updateSectionField("footer", "phone", e.target.value)
                }
                className={inputClassName}
              />
            </label>
            <label className="block text-sm text-[#E8D8C7] sm:col-span-2">
              Copyright text
              <input
                required
                value={draft.footer.copyright}
                onChange={(e) =>
                  updateSectionField("footer", "copyright", e.target.value)
                }
                className={inputClassName}
              />
            </label>
          </div>
        )}

        {statusMessage.text && (
          <p
            role={statusMessage.type === "error" ? "alert" : "status"}
            className={`mt-4 flex items-center gap-2 text-sm ${
              statusMessage.type === "error"
                ? "text-red-300"
                : "text-emerald-300"
            }`}
          >
            {statusMessage.type === "success" && (
              <Check size={16} aria-hidden="true" />
            )}
            {statusMessage.text}
          </p>
        )}

        <div className="mt-5 flex justify-end border-t border-white/[0.06] pt-4">
          <button
            type="submit"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#DE9E57] px-5 text-sm font-semibold text-[#1B110A] transition hover:bg-[#EBB36F]"
          >
            <Save size={16} aria-hidden="true" />
            Save website changes
          </button>
        </div>
      </form>
    </section>
  );
}
