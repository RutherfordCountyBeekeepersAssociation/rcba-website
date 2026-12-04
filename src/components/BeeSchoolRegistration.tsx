import { useEffect, useRef, useState } from "react";
import { Download, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import registrationPdf from "@/assets/2027-bee-school-registration.pdf.asset.json";
import { SCHOOL_2027, getJotformHeight } from "@/lib/bee-school-2027";
import { getSeatsMessage, useBeeSchoolSeats } from "@/lib/bee-school-seats";

export const BeeSchoolRegistration = () => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(1400);
  const seats = useBeeSchoolSeats();
  const seatsMessage = getSeatsMessage(seats);

  useEffect(() => {
    const receiveMessage = (event: MessageEvent<unknown>) => {
      const iframe = iframeRef.current;
      if (!iframe || event.source !== iframe.contentWindow || event.origin !== "https://pci.jotform.com") return;
      const nextHeight = getJotformHeight(event.data);
      // Jotform's mobile height can omit the form's outer margin.
      if (nextHeight !== null) setHeight(nextHeight + 32);
      if (event.data === "scrollIntoView" || event.data === "scrollIntoView:263347062995063") {
        iframe.scrollIntoView({ block: "start", behavior: "auto" });
      }
    };
    window.addEventListener("message", receiveMessage);
    return () => window.removeEventListener("message", receiveMessage);
  }, []);

  return (
    <section id="registration" className="scroll-mt-24 border-t border-border py-12 md:py-16">
      <div className="container mx-auto px-4 max-w-5xl">
        <h2 className="text-3xl md:text-4xl font-bold mb-5">Register and Pay Online</h2>
        <p className={`mb-3 font-semibold ${seatsMessage.tone === "urgent" ? "text-secondary" : "text-foreground/80"}`}>
          {seatsMessage.text}
        </p>
        <p className="font-semibold text-foreground mb-3">Online registration and payment are preferred—convenient and available at no extra cost.</p>
        <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-3xl">
          Complete the form below to register. Choose Individual (${SCHOOL_2027.individualPrice}) or Family (${SCHOOL_2027.familyPrice} for two immediate family members). Payment is processed securely by Square. Your spot is confirmed once payment is complete.
        </p>
        <iframe
          ref={iframeRef}
          id="JotFormIFrame-263347062995063"
          src={`${SCHOOL_2027.formUrl}?isIframeEmbed=1`}
          title="Bee School Registration Form"
          allow="payment"
          scrolling="no"
          className="block w-full border-0 min-h-[1800px] md:min-h-[1400px] scroll-mt-24"
          style={{ height }}
          onLoad={() => {
            iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ type: "urls", value: { docurl: encodeURIComponent(window.location.href), referrer: "" } }), "https://pci.jotform.com");
          }}
        />
        <a href={SCHOOL_2027.formUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 mt-6 text-foreground underline underline-offset-4 hover:text-secondary break-words">
          Trouble with the form? Open it in a new tab <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
        </a>
        <div className="mt-10 border-t border-border pt-8">
          <h3 className="text-xl font-semibold mb-3">Mail-in registration</h3>
          <p className="text-muted-foreground leading-relaxed max-w-3xl">If you prefer to register by mail, download and print the form, complete all fields, and mail it with a check payable to RCBA.</p>
          <div className="mt-5 flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-10">
            <Button asChild variant="outline" className="self-start h-auto min-h-11 whitespace-normal">
              <a href={registrationPdf.url} target="_blank" rel="noopener noreferrer" download="2027_Bee_School_Registration_Form_website.pdf"> <Download className="shrink-0" aria-hidden="true" />Download Registration PDF</a>
            </Button>
            <address className="not-italic leading-relaxed">
              <span className="font-semibold">Mail form and check to:</span><br />
              RCBA<br />
              {SCHOOL_2027.mailingAddress}
            </address>
          </div>
        </div>
      </div>
    </section>
  );
};