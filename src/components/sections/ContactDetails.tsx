import { googleMapsSearchUrl, site } from "@/content/site";
import { pageCopy } from "@/content/pages";
import { Card } from "@/components/ui/Card";

export function ContactDetails() {
  return (
    <Card>
      <h2 className="font-heading text-2xl text-brand-primary">
        Contact {site.name}
      </h2>
      <p className="mt-4">
        {pageCopy.contactDetails.confirmation}
      </p>
      <address className="mt-4 not-italic">
        <p>
          {site.address.street}
          <br />
          {site.address.city}, {site.address.state} {site.address.zip}
        </p>
        <a
          className="mt-2 inline-flex min-h-11 items-center text-lg font-semibold text-brand-secondary underline underline-offset-4"
          href={`tel:${site.phone.tel}`}
        >
          {site.phone.display}
        </a>
      </address>
      <p className="mt-5">
        <a
          className="text-lg text-brand-secondary underline underline-offset-4"
          href={googleMapsSearchUrl}
        >
          {pageCopy.contactDetails.directions}
        </a>
      </p>
    </Card>
  );
}
