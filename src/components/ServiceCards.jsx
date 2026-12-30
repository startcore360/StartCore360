import { Palette, Globe, Megaphone, TrendingUp, Check } from "lucide-react";
import { SERVICES } from "./services";
import { Drift, Rise } from "../design-system/Parallax";

const CARDS = [
  {
    ...SERVICES.brand,
    icon: Palette,
    formKey: "branding",
    summary: "A consistent identity that builds trust and sets the tone for everything else.",
  },
  {
    ...SERVICES.website,
    icon: Globe,
    formKey: "website",
    summary: "A fast website that works on every device and is built around your goals.",
  },
  {
    ...SERVICES.content,
    icon: Megaphone,
    formKey: "content",
    summary: "Steady, on-brand visibility that builds real trust instead of chasing numbers.",
  },
  {
    ...SERVICES.growth,
    icon: TrendingUp,
    formKey: "launch",
    summary: "We support the launch and stay on as your execution partner while you grow.",
  },
];

const goToContact = () =>
  document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });

const askAbout = (service) => {
  window.dispatchEvent(new CustomEvent("choose-service", { detail: service }));
  // the form re-renders first; scrolling straight away gets cancelled
  setTimeout(goToContact, 150);
};

/*
  All four services side by side. Each card rises into place as it arrives,
  and the two columns then drift at clearly different speeds, the left a
  little slower than the page and the right a little faster.
*/
const ServiceCards = () => (
  <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-16">
    <div className="grid md:grid-cols-2 gap-x-6 gap-y-14">
      {CARDS.map((card, i) => {
        const Icon = card.icon;

        return (
          <Rise key={card.id} index={Math.floor(i / 2)} className="h-full">
          <Drift distance={i % 2 ? 44 : -18} reserve={false} className="h-full [&>div]:h-full">
            <section
              id={card.id}
              aria-labelledby={`${card.id}-title`}
              className="h-full scroll-mt-28 flex flex-col rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 transition-colors hover:border-yellow-400"
            >
              <span className="w-12 h-12 mb-5 rounded-xl flex items-center justify-center bg-[#ffd94f] text-[#111110]">
                <Icon className="w-6 h-6" aria-hidden="true" />
              </span>
              <h3 id={`${card.id}-title`} className="text-2xl font-bold text-slate-900 mb-2">
                {card.title}
              </h3>
              <p className="text-base text-slate-600 mb-6">{card.summary}</p>
              <ul className="space-y-3 pt-6 border-t border-slate-200">
                {card.outcomes.map((item) => (
                  <li key={item} className="flex gap-3 text-sm text-slate-700">
                    <Check className="w-4 h-4 mt-0.5 shrink-0 text-yellow-600" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => askAbout(card.formKey)}
                aria-label={`Ask about ${card.title}`}
                className="mt-auto self-start pt-6 text-sm font-bold text-slate-900 cursor-pointer hover:text-yellow-600 focus-visible:ring-4 focus-visible:ring-yellow-400 rounded"
              >
                Ask about this →
              </button>
            </section>
          </Drift>
          </Rise>
        );
      })}
    </div>

    <div className="mt-14 text-center">
      <button
        type="button"
        onClick={goToContact}
        className="rounded-full px-8 py-3.5 text-sm font-bold bg-[#ffd94f] text-[#111110] cursor-pointer hover:bg-[#f7c92b] focus-visible:ring-4 focus-visible:ring-yellow-400"
      >
        Talk to us about your startup
      </button>
    </div>
  </div>
);

export default ServiceCards;
