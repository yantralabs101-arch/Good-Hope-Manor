import type { StaticImageData } from "next/image";

export type NavigationItem = {
  href: string;
  label: string;
};

export type Service = {
  slug: string;
  title: string;
  summary: string;
};

export type Review = {
  id: string;
  author: string;
  rating: 1 | 2 | 3 | 4 | 5;
  dateLabel: string;
  text: string;
};

export type CommunityPhoto = {
  id: string;
  title: string;
  alt: string;
  src: StaticImageData;
};

export type LifeGallerySection = {
  id: string;
  title: string;
  intro: string;
  photos: CommunityPhoto[];
};
