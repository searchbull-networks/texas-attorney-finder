interface FaqSectionProps {
  title?: string;
  faqs: { question: string; answer: string }[];
}

/** Accessible FAQ accordion using native details/summary */
export function FaqSection({ title = "FAQs - Frequently Asked Questions", faqs }: FaqSectionProps) {
  return (
    <section className="py-8 mb-10">
      <h2 className="font-heading text-2xl font-bold text-navy md:text-3xl text-center">{title}</h2>
      <div className="mt-6 space-y-3">
        {faqs.map((faq) => (
          <details
            key={faq.question}
            className="group rounded-xl border bg-white px-5 py-1 shadow-sm"
          >
            <summary className="cursor-pointer list-none py-4 font-medium text-navy marker:content-none [&::-webkit-details-marker]:hidden">
              {faq.question}
            </summary>
            <p className="pb-4 text-sm leading-relaxed text-muted-foreground">
              {faq.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
