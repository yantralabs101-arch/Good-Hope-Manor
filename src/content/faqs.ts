import { site } from "@/content/site";
import { services } from "@/content/services";

export const faqs = [
  {
    question: "Where is Good Hope Manor?",
    answer: `${site.address.street}, ${site.address.city}, ${site.address.state} ${site.address.zip}.`,
  },
  {
    question: "Which services should I ask about?",
    answer: `Good Hope Manor lists ${services.map((service) => service.title).join(", ")}, and memory support. Ask the team what each service includes.`,
  },
  {
    question: "What does memory support include?",
    answer:
      "Memory support is listed among the community's offerings. Call to discuss the support you are looking for and ask what the team provides.",
  },
  {
    question: "How do I arrange a visit?",
    answer:
      "Call Good Hope Manor or use the Contact page to request a tour. A request is not a confirmed appointment; the team will follow up.",
  },
  {
    question: "What should I share in the contact form?",
    answer:
      "Share your contact details and preferred visit timeframe. Please do not include medical details.",
  },
  {
    question: "Where can I read reviews?",
    answer:
      "Look up Good Hope Manor on Google Maps to find its current listing and reviews.",
  },
] as const;
