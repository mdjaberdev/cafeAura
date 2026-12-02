"use client";

import { Hero } from "@/components/home/Hero";
import { SignatureCoffees } from "@/components/home/SignatureCoffees";
import { OurStory } from "@/components/home/OurStory";
import { CoffeeJourney } from "@/components/home/CoffeeJourney";
import { Testimonials } from "@/components/home/Testimonials";
import { WhyChooseUs } from "@/components/home/WhyChooseUs";
import { CallToAction } from "@/components/home/CallToAction";
import { useSiteContent } from "@/data/siteContentStorage";

const SECTION_COMPONENTS = {
  hero: Hero,
  signatureCoffees: SignatureCoffees,
  ourStory: OurStory,
  coffeeJourney: CoffeeJourney,
  testimonials: Testimonials,
  whyChooseUs: WhyChooseUs,
  callToAction: CallToAction,
};

export function HomeSections() {
  const siteContent = useSiteContent();
  const { order, enabled } = siteContent.sections;

  const activeSections = order.filter(
    (key) => enabled[key] !== false && SECTION_COMPONENTS[key],
  );

  if (activeSections.length === 0) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-24 text-center text-[#C9B697]">
        <p className="font-serif text-2xl text-[#F6EEE2]">
          All homepage sections are currently hidden.
        </p>
        <p className="mt-2 text-sm text-[#9A8978]">
          Enable sections from the Admin Dashboard to display them here.
        </p>
      </section>
    );
  }

  return (
    <>
      {activeSections.map((key) => {
        const SectionComponent = SECTION_COMPONENTS[key];
        return <SectionComponent key={key} />;
      })}
    </>
  );
}
