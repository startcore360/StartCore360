/*
  Common questions before getting in touch. The answers match what the chat
  assistant says, so change both together.
*/
const QUESTIONS = [
  {
    q: "What happens after I send my details?",
    a: "Our team reads your message and contacts you within 24–48 hours. The first consultation is free.",
  },
  {
    q: "I only have an idea. Is that enough?",
    a: "Yes. We start by understanding your idea and goals, then turn them into a clear plan, step by step.",
  },
  {
    q: "How long does it take?",
    a: "Simple branding takes 1–2 weeks. A complete startup build takes 4–8 weeks. We give a detailed timeline once we understand your needs.",
  },
  {
    q: "How much does it cost?",
    a: "Pricing depends on your stage and what you need. Tell us about your project and we will put together a package for it.",
  },
  {
    q: "Do you help after launch?",
    a: "Yes. We stay on with updates, improvements, design work and growth support.",
  },
];

const Faq = () => (
  <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-24 px-4 py-20">
    <div className="max-w-3xl mx-auto">
      <h2 id="faq-heading" className="text-3xl sm:text-4xl font-black text-center text-slate-900 mb-10">
        Before you <span className="accent-word">ask</span>
      </h2>
      <div className="space-y-3">
        {QUESTIONS.map(({ q, a }) => (
          <details key={q} className="group rounded-2xl border border-slate-200 bg-white open:border-yellow-400">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl p-5 font-semibold text-slate-900 focus-visible:ring-4 focus-visible:ring-yellow-400 [&::-webkit-details-marker]:hidden">
              {q}
              <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#ffd94f] text-lg text-[#111110] transition-transform group-open:rotate-45">
                +
              </span>
            </summary>
            <p className="px-5 pb-5 leading-relaxed text-slate-600">{a}</p>
          </details>
        ))}
      </div>
    </div>
  </section>
);

export default Faq;
