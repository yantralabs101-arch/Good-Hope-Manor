import { site } from "@/content/site";

export const pageMetadata = {
  home: {
    title: "Assisted Living in Oakland Park",
    description:
      `Explore assisted living, personalized care, memory support, and ways to connect with ${site.name} in Oakland Park, Florida.`,
  },
  about: {
    title: "About Us",
    description:
      `Get to know ${site.name}, an assisted living community offering personalized care and memory support in Oakland Park, Florida.`,
  },
  services: {
    title: "Services",
    description:
      `Review the services listed by ${site.name} and questions to ask about room, personal care, medication, mobility, and assistive care.`,
  },
  life: {
    title: "Life at Good Hope",
    description:
      `See supplied photos of living and dining rooms, a bedroom, and a bathroom at ${site.name}.`,
  },
  families: {
    title: "For Families",
    description:
      `Prepare for a conversation about services and care at ${site.name}, an assisted living community in Oakland Park.`,
  },
  reviews: {
    title: "Reviews",
    description:
      `Find ${site.name} on Google Maps to view its current listing and reviews.`,
  },
  contact: {
    title: "Contact",
    description:
      `Contact ${site.name} in Oakland Park, Florida, to ask about a visit. Call if the request form is not connected.`,
  },
} as const;
