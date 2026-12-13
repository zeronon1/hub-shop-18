import { features, slides } from "@/lib/catalog";
import { loadSiteContent } from "@/lib/cms/store";

export const HOMEPAGE_CONTENT_ID = "homepage";

export type HomeSlide = {
  id: string;
  image: string;
  alt: string;
};

export type HomeFeature = {
  image: string;
  title: string;
  text: string;
};

export type HomepageContent = {
  slides: HomeSlide[];
  features: HomeFeature[];
};

export const defaultHomepageContent: HomepageContent = {
  slides: slides.map((slide) => ({ id: slide.id, image: slide.image, alt: slide.alt })),
  features: features.map((feature) => ({
    image: feature.image,
    title: feature.title,
    text: feature.text,
  })),
};

function text(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

export function normalizeHomepageContent(value: unknown): HomepageContent {
  const source = value && typeof value === "object" ? (value as Partial<HomepageContent>) : {};
  const slidesInput = Array.isArray(source.slides) ? source.slides : defaultHomepageContent.slides;
  const featuresInput = Array.isArray(source.features) ? source.features : defaultHomepageContent.features;

  return {
    slides: slidesInput
      .map((slide, index) => {
        const row = slide && typeof slide === "object" ? (slide as Partial<HomeSlide>) : {};
        return {
          id: text(row.id, `slide-${index + 1}`),
          image: text(row.image),
          alt: text(row.alt),
        };
      })
      .filter((slide) => slide.image),
    features: featuresInput
      .map((feature) => {
        const row = feature && typeof feature === "object" ? (feature as Partial<HomeFeature>) : {};
        return {
          image: text(row.image),
          title: text(row.title),
          text: text(row.text),
        };
      })
      .filter((feature) => feature.title || feature.text || feature.image),
  };
}

export function getHomepageContent() {
  return loadSiteContent(HOMEPAGE_CONTENT_ID, defaultHomepageContent, normalizeHomepageContent);
}
