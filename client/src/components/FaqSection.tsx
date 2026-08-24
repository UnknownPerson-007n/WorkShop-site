import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "What are your working hours?",
    a: "We're open Monday to Saturday, 9:00 AM to 9:00 PM. The workshop is closed on Sundays. You can book any hourly slot between 9 AM and 8 PM online.",
  },
  {
    q: "How do I book a service?",
    a: "Use the Booking page to pick a service, date, and time slot—you'll get instant confirmation with a booking ID. You can also call or WhatsApp us, and track your booking status anytime from the Track Booking page.",
  },
  {
    q: "Can I cancel or reschedule my booking?",
    a: "Yes. Go to Track Booking, enter your booking ID and phone number, and you can cancel there (a reason is appreciated). To reschedule, just cancel and book a new slot, or call us and we'll do it for you.",
  },
  {
    q: "Do you use genuine spare parts?",
    a: "Yes—we use OEM / OEM-grade parts, and every estimate clearly separates labour and parts so you know exactly what you're paying for before we start work.",
  },
  {
    q: "Do you provide pickup and drop?",
    a: "For many services we can arrange pickup and drop within Madhapur and nearby areas. Mention it in the booking notes or message us on WhatsApp and we'll confirm availability.",
  },
  {
    q: "How long does a regular service take?",
    a: "A general mechanical service usually takes 2–4 hours depending on the car's condition; oil changes are typically done in under an hour. Bodywork and painting can take 1–3 days—we always tell you the timeline upfront.",
  },
  {
    q: "What car modifications do you do?",
    a: "Alloy wheel upgrades, LED/lighting, audio and infotainment installs, seat covers, wraps and PPF, body kits and accessories. We only recommend modifications that stay road-legal and safe for your car.",
  },
  {
    q: "Is there a warranty on repairs?",
    a: "Yes—workmanship on our services is covered. Warranty length depends on the type of repair and parts used, and we explain the coverage clearly on your job card before you leave.",
  },
];

export function FaqSection() {
  return (
    <Accordion
      type="single"
      collapsible
      className="rounded-3xl border border-border/70 bg-card p-4 shadow-sm shadow-black/5 sm:p-6"
    >
      {faqs.map((f, i) => (
        <AccordionItem
          key={f.q}
          value={`faq-${i}`}
          className="border-border/60"
        >
          <AccordionTrigger
            className="text-left text-sm font-semibold hover:no-underline sm:text-base"
            data-testid={`faq-question-${i}`}
          >
            {f.q}
          </AccordionTrigger>
          <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
            {f.a}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
