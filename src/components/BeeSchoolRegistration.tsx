import { useEffect, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import { SCHOOL_2027, getJotformHeight } from "@/lib/bee-school-2027";

export const BeeSchoolRegistration = () => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(1400);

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
      </div>
    </section>
  );
};