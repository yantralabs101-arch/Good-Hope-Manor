export const site = {
  name: "Good Hope Manor",
  tagline: "A Place to Call Home. Quality Care Without Compromise.",
  phone: {
    display: "(954) 677-2900",
    tel: "+19546772900",
  },
  address: {
    street: "2251 NW 29th Court",
    city: "Oakland Park",
    state: "FL",
    zip: "33311",
  },
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "",
  formEndpoint: process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT ?? "",
  privacyPolicyUrl: "",
} as const;

export const googleMapsSearchUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${site.name}, ${site.address.street}, ${site.address.city}, ${site.address.state} ${site.address.zip}`,
)}`;

if (site.url) {
  const url = new URL(site.url);
  if (url.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_SITE_URL must use HTTPS.");
  }
}

if (site.formEndpoint) {
  const endpoint = new URL(site.formEndpoint);
  if (endpoint.protocol !== "https:") {
    throw new Error("NEXT_PUBLIC_FORMSPREE_ENDPOINT must use HTTPS.");
  }
}
