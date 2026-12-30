import React, {
  useMemo,
  useState,
  memo,
  useCallback,
  useRef,
  useEffect,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import Shapes from "../design-system/Shapes";
import { Drift, Watermark } from "../design-system/Parallax";
import {
  Zap,
  Lock,
  MessageCircle,
  Heart,
  Rocket,
  Building2,
  BookOpen,
  Mail,
} from "lucide-react";
import { sendEmail } from "../sendEmail";
import { sentRecently, markSent } from "../spamGuard";

const CONTACT_EMAIL = "start.core.360@gmail.com";

/* =========================================================
   PAGE ROOT
========================================================= */

const StartYourStartupPage = () => {
  return (
    <div
      id="contact"
      className="relative min-h-screen overflow-hidden"
    >

      <Shapes />
      <Drift distance={16} reserve={false}>
        <PageIntroduction />
      </Drift>
      <IntakeForm />
      <TrustIndicators />
    </div>
  );
};

/* =========================================================
   PAGE INTRODUCTION - Premium Hero
========================================================= */

const PageIntroduction = memo(() => {
  return (
    <section
      className="pt-28 sm:pt-32 pb-2 px-4 relative z-10"
      aria-labelledby="contact-heading"
    >
      <div
        className="relative max-w-3xl mx-auto text-center"
      >
        {/* Premium Badge */}
        <div
          className="mb-4 sm:mb-6"
        >
          <span className="inline-block mb-5 text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-yellow-600">
            Ready to Build Something Great
          </span>
        </div>

        <h2
          id="contact-heading"
          className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 mb-4 sm:mb-6"
        >
          Let's Build Your{" "}
          <span className="text-slate-900">
            Startup
          </span>
        </h2>

        <p
          className="text-base sm:text-lg lg:text-xl text-slate-600 leading-relaxed mb-3 sm:mb-4 max-w-2xl mx-auto px-2"
        >
          Whether you have an idea ready to launch or just want to explore
          possibilities, we're here to help turn your vision into reality.
        </p>

        <p
          className="text-sm text-slate-500"
        >
          We personally review every message • Response within 24-48 hours
        </p>
      </div>
    </section>
  );
});

/* =========================================================
   INTAKE FORM - Interactive Multi-Step Experience
========================================================= */

const INTENT_OPTIONS = [
  {
    value: "startup",
    tone: "text-yellow-600",
    label: "I have a startup idea",
    icon: Rocket,
    desc: "Ready to build something new",
  },
  {
    value: "business",
    tone: "text-yellow-600",
    label: "I have an existing business",
    icon: Building2,
    desc: "Need professional execution",
  },
  {
    value: "understand",
    tone: "text-yellow-600",
    label: "I want to learn more",
    icon: BookOpen,
    desc: "Understand our process",
  },
  {
    value: "general",
    tone: "text-yellow-600",
    label: "General inquiry",
    icon: Mail,
    desc: "Just have a question",
  },
];

const SERVICE_OPTIONS = [
  {
    key: "branding",
    label: "Branding & Identity",
    desc: "Logo, colors, brand system",
  },
  {
    key: "website",
    label: "Website Development",
    desc: "Modern, responsive sites",
  },
  {
    key: "ecommerce",
    label: "E-commerce",
    desc: "Online store setup",
  },
  {
    key: "content",
    label: "Content & Social",
    desc: "Content strategy & management",
  },
  {
    key: "launch",
    label: "Launch Support",
    desc: "Go-to-market execution",
  },
];

// Dynamic questions based on intent
const getFollowUpQuestions = (intent) => {
  switch (intent) {
    case "startup":
      return {
        title: "Tell us about your startup idea",
        placeholder:
          "Describe your idea: What problem does it solve? Who is it for? What makes it unique?",
        followUp: "What stage is your startup at?",
        stages: [
          "Just an idea",
          "Have a prototype",
          "Early traction",
          "Ready to scale",
        ],
      };
    case "business":
      return {
        title: "Tell us about your business",
        placeholder:
          "What does your business do? What's working well, and what needs improvement?",
        followUp: "What's your primary goal?",
        stages: ["Rebrand", "New website", "More customers", "Go digital"],
      };
    case "understand":
      return {
        title: "What would you like to know?",
        placeholder:
          "Ask about our process, pricing, timelines, or anything else you're curious about.",
        followUp: null,
        stages: null,
      };
    case "general":
      return {
        title: "What's on your mind?",
        placeholder: "Share your thoughts, questions, or ideas with us.",
        followUp: null,
        stages: null,
      };
    default:
      return null;
  }
};

const IntakeForm = memo(() => {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sendFailed, setSendFailed] = useState(false);
  const [tooSoon, setTooSoon] = useState(false);
  const trapRef = useRef(null);

  const [form, setForm] = useState({
    intent: "",
    stage: "",
    name: "",
    email: "",
    company: "",
    message: "",
    services: {},
  });

  const update = useCallback((key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  }, []);

  const updateService = useCallback((key) => {
    setForm((prev) => ({
      ...prev,
      services: { ...prev.services, [key]: !prev.services[key] },
    }));
  }, []);

  // Arriving from a service card: tick that service and show the choices
  useEffect(() => {
    const choose = ({ detail }) =>
      setForm((prev) => ({
        ...prev,
        intent: prev.intent === "business" ? "business" : "startup",
        services: { ...prev.services, [detail]: true },
      }));
    window.addEventListener("choose-service", choose);
    return () => window.removeEventListener("choose-service", choose);
  }, []);

  const intentConfig = useMemo(
    () => getFollowUpQuestions(form.intent),
    [form.intent],
  );

  const progressPercentage = useMemo(() => {
    let progress = 0;
    if (form.intent) progress += 25;
    if (form.name && form.email) progress += 25;
    if (form.message) progress += 30;
    if (form.stage || !intentConfig?.stages) progress += 20;
    return Math.min(progress, 100);
  }, [form, intentConfig]);

  const isValidEmail = useMemo(() => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  }, [form.email]);

  const isRequiredValid = useMemo(() => {
    return Boolean(form.intent && form.name && isValidEmail);
  }, [form.intent, form.name, isValidEmail]);

  const handleSubmit = useCallback(async () => {
    if (!isRequiredValid || isSubmitting) return;

    // A bot filled the hidden field: show success and send nothing
    if (trapRef.current?.value) {
      setSubmitted(true);
      return;
    }
    if (sentRecently()) {
      setTooSoon(true);
      return;
    }

    setTooSoon(false);
    setIsSubmitting(true);
    setSendFailed(false);

    const selectedServices = Object.keys(form.services)
      .filter((k) => form.services[k])
      .join(", ");

    const templateParams = {
      name: form.name,
      email: form.email,
      company: form.company || "N/A",
      intent: form.intent,
      stage: form.stage || "N/A",
      message: form.message,
      services: selectedServices || "None selected",

      company_row: form.company ? "" : "display:none;",
      intent_row: form.intent ? "" : "display:none;",
      stage_row: form.stage ? "" : "display:none;",
      services_row: selectedServices ? "" : "display:none;",
      message_row: form.message ? "" : "display:none;",
    };

    try {
      await sendEmail(templateParams);

      markSent();
      setSubmitted(true);
    } catch (error) {
      console.error("Email send error:", error);
      setSendFailed(true);
    } finally {
      setIsSubmitting(false);
    }
  }, [form, isRequiredValid, isSubmitting]);

  return (
    <section className="pt-0 pb-6 sm:pb-10 px-4 relative z-10">
      <div className="max-w-2xl mx-auto">
        <Watermark text="Start" />
        {!submitted ? (
          <div className="relative z-10 glass-card rounded-3xl shadow-xl border border-slate-100 p-5 sm:p-8 lg:p-10">
            {/* Progress Bar */}
            <div className="mb-6 sm:mb-8">
              <div className="flex justify-between items-center mb-2 sm:mb-3">
                <span className="text-xs sm:text-sm font-medium text-slate-600">
                  Your progress
                </span>
                <span className="text-xs sm:text-sm font-semibold text-slate-900">
                  {progressPercentage}%
                </span>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-slate-800 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercentage}%` }}
                  transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
                />
              </div>
            </div>

            <div className="space-y-6 sm:space-y-8">
              <input
                type="text"
                name="website"
                ref={trapRef}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
              />
              {/* Step 1: Intent Selection */}
              <FormSection>
                <FormLabel required>What brings you here today?</FormLabel>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3 mt-3 sm:mt-4">
                  {INTENT_OPTIONS.map((option) => (
                    <IntentButton
                      key={option.value}
                      option={option}
                      selected={form.intent === option.value}
                      onClick={() => update("intent", option.value)}
                    />
                  ))}
                </div>
              </FormSection>

              {/* Step 2: Stage Selection (conditional) */}
              <AnimatePresence mode="wait">
                {intentConfig?.stages && form.intent && (
                  <FormSection key="stage">
                    <FormLabel>{intentConfig.followUp}</FormLabel>
                    <div className="flex flex-wrap gap-2 mt-3 sm:mt-4">
                      {intentConfig.stages.map((stage) => (
                        <motion.button
                          key={stage}
                          type="button"
                          onClick={() => update("stage", stage)}
                          aria-pressed={form.stage === stage}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`
                            px-4 py-2 rounded-full text-sm font-medium transition-all duration-300
                            ${
                              form.stage === stage
                                ? "bg-slate-900 text-white shadow-md"
                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }
                          `}
                        >
                          {stage}
                        </motion.button>
                      ))}
                    </div>
                  </FormSection>
                )}
              </AnimatePresence>

              {/* Step 3: Personal Details */}
              <AnimatePresence mode="wait">
                {form.intent && (
                  <FormSection key="details">
                    <FormLabel required>Tell us about yourself</FormLabel>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-3 sm:mt-4">
                      <div>
                        <label htmlFor="contact-name" className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 sm:mb-2">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          value={form.name}
                          onChange={(e) => update("name", e.target.value)}
                          id="contact-name"
                          maxLength={80}
                          autoComplete="name"
                          placeholder="John Doe"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition-all text-sm sm:text-base"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-email" className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 sm:mb-2">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => update("email", e.target.value)}
                          id="contact-email"
                          maxLength={120}
                          autoComplete="email"
                          placeholder="john@example.com"
                          className={`w-full px-4 py-3 rounded-xl border outline-none transition-all text-sm sm:text-base ${
                            form.email && !isValidEmail
                              ? "border-red-400 focus:ring-red-100"
                              : "border-slate-200 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                          }`}
                        />
                        {form.email && !isValidEmail && (
                          <p className="text-xs text-red-500 mt-1">
                            Enter a valid email address
                          </p>
                        )}
                      </div>
                    </div>

                    {(form.intent === "business" ||
                      form.intent === "startup") && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="mt-3 sm:mt-4"
                      >
                        <label htmlFor="contact-company" className="block text-xs sm:text-sm font-medium text-slate-700 mb-1.5 sm:mb-2">
                          Company / Startup Name{" "}
                          <span className="text-slate-400">(optional)</span>
                        </label>
                        <input
                          type="text"
                          value={form.company}
                          onChange={(e) => update("company", e.target.value)}
                          id="contact-company"
                          maxLength={120}
                          autoComplete="organization"
                          placeholder="Your Company Name"
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition-all text-sm sm:text-base"
                        />
                      </motion.div>
                    )}
                  </FormSection>
                )}
              </AnimatePresence>

              {/* Step 4: Message */}
              <AnimatePresence mode="wait">
                {intentConfig && form.name && form.email && (
                  <FormSection key="message">
                    <FormLabel>{intentConfig.title}</FormLabel>

                    <textarea
                      rows={4}
                      maxLength={2000}
                      value={form.message}
                      aria-label={intentConfig.title}
                      onChange={(e) => update("message", e.target.value)}
                      placeholder={intentConfig.placeholder}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-slate-400 focus:ring-2 focus:ring-slate-100 outline-none transition-all resize-none mt-3 sm:mt-4 text-sm sm:text-base"
                    />

                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs text-slate-400">
                        Be as detailed as you'd like
                      </span>
                      <span
                        className={`text-xs ${
                          form.message.length > 500
                            ? "text-slate-600"
                            : "text-slate-400"
                        }`}
                      >
                        {form.message.length} characters
                      </span>
                    </div>
                  </FormSection>
                )}
              </AnimatePresence>

              {/* Step 5: Services Selection */}
              <AnimatePresence mode="wait">
                {(form.intent === "startup" || form.intent === "business") && (
                  <FormSection key="services">
                    <FormLabel>What services interest you?</FormLabel>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1 mb-3 sm:mb-4">
                      Select all that apply
                    </p>

                    <div className="grid grid-cols-1 gap-2 sm:gap-3">
                      {SERVICE_OPTIONS.map((service) => (
                        <ServiceCheckbox
                          key={service.key}
                          service={service}
                          checked={form.services[service.key]}
                          onChange={() => updateService(service.key)}
                        />
                      ))}
                    </div>
                  </FormSection>
                )}
              </AnimatePresence>

              {/* Submit Button */}
              <FormSection>
                {tooSoon && (
                  <p role="status" className="mb-4 text-center text-sm text-slate-700">
                    You've just sent a message. Please wait a minute before sending another.
                  </p>
                )}
                {sendFailed && (
                  <div
                    role="alert"
                    className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                  >
                    <p>
                      Your message was not sent. Your details are still here, so
                      you can try again, or email us at{" "}
                      <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="font-semibold underline"
                      >
                        {CONTACT_EMAIL}
                      </a>
                      .
                    </p>
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={!isRequiredValid || isSubmitting}
                      className="mt-3 rounded-full border border-red-300 bg-white px-4 py-2 font-semibold disabled:opacity-50"
                    >
                      Try again
                    </button>
                  </div>
                )}

                <motion.button
                  disabled={!isRequiredValid || isSubmitting}
                  onClick={handleSubmit}
                  whileHover={
                    isRequiredValid && !isSubmitting
                      ? { scale: 1.02, y: -2 }
                      : {}
                  }
                  whileTap={
                    isRequiredValid && !isSubmitting ? { scale: 0.98 } : {}
                  }
                  className={`
    w-full rounded-2xl px-6 sm:px-8 py-4 sm:py-5 text-base sm:text-lg font-semibold 
    transition-all duration-300 
    flex items-center justify-center gap-3
    ${
      !isRequiredValid || isSubmitting
        ? "bg-slate-200 text-slate-400 cursor-not-allowed"
        : "bg-slate-900 text-white shadow-xl hover:shadow-2xl"
    }
  `}
                >
                  <span>{isSubmitting ? "Sending..." : "Send Message"}</span>

                </motion.button>

                <p className="text-center text-xs sm:text-sm text-slate-500 mt-3 sm:mt-4">
                  By submitting, you agree to our{" "}
                  <a
                    href="/privacy.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-700 font-medium hover:text-slate-900 transition-colors"
                  >
                    Privacy Policy
                  </a>
                </p>
              </FormSection>
            </div>
          </div>
        ) : (
          <SuccessState />
        )}
      </div>
    </section>
  );
});

/* =========================================================
   INTENT BUTTON COMPONENT
========================================================= */

const IntentButton = memo(({ option, selected, onClick }) => {
  const IconComponent = option.icon;

  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      whileHover={{ scale: 1.02, y: -2 }}
      whileTap={{ scale: 0.98 }}
      className={`
        relative p-3 sm:p-4 rounded-xl text-left transition-all duration-300
        ${
          selected
            ? "bg-slate-900 border-2 border-slate-900 shadow-lg text-white"
            : "bg-slate-50 border-2 border-transparent hover:border-slate-200 hover:bg-white"
        }
      `}
    >
      <div className="flex items-start gap-2 sm:gap-3">
        <IconComponent
          className={`w-5 h-5 sm:w-6 sm:h-6 ${
            selected ? "text-white" : option.tone
          }`}
        />
        <div>
          <p
            className={`font-semibold text-sm sm:text-base ${
              selected ? "text-white" : "text-slate-900"
            }`}
          >
            {option.label}
          </p>
          <p
            className={`text-xs sm:text-sm ${
              selected ? "text-slate-300" : "text-slate-500"
            }`}
          >
            {option.desc}
          </p>
        </div>
      </div>
      {selected && (
        <motion.div
          layoutId="intentCheck"
          className="absolute top-2 right-2 sm:top-3 sm:right-3 w-5 h-5 sm:w-6 sm:h-6 bg-white rounded-full flex items-center justify-center"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500 }}
        >
          <svg
            className="w-3 h-3 sm:w-4 sm:h-4 text-slate-900"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={3}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </motion.div>
      )}
    </motion.button>
  );
});

/* =========================================================
   SERVICE CHECKBOX COMPONENT
========================================================= */

const ServiceCheckbox = memo(({ service, checked, onChange }) => (
  <motion.label
    whileHover={{ scale: 1.01 }}
    whileTap={{ scale: 0.99 }}
    className={`
      relative has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-yellow-400
      flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl cursor-pointer transition-all duration-300
      ${
        checked
          ? "bg-slate-900 border-2 border-slate-900 text-white"
          : "bg-slate-50 border-2 border-transparent hover:border-slate-200"
      }
    `}
  >
    <input
      type="checkbox"
      checked={!!checked}
      onChange={onChange}
      className="sr-only"
    />

    <div
      className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
        checked ? "bg-white border-white" : "border-slate-300 bg-white"
      }`}
    >
      {checked && (
        <svg
          className="w-3 h-3 text-slate-900"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={3}
            d="M5 13l4 4L19 7"
          />
        </svg>
      )}
    </div>

    <div className="flex-1">
      <p
        className={`font-semibold text-sm sm:text-base ${
          checked ? "text-white" : "text-slate-900"
        }`}
      >
        {service.label}
      </p>
      <p
        className={`text-xs sm:text-sm ${
          checked ? "text-slate-300" : "text-slate-500"
        }`}
      >
        {service.desc}
      </p>
    </div>
  </motion.label>
));

/* =========================================================
   SUCCESS STATE
========================================================= */

const SuccessState = memo(() => (
  <motion.div
    role="status"
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
    className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-10 lg:p-12 text-center"
  >
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
      className="w-16 h-16 sm:w-20 sm:h-20 bg-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-lg"
    >
      <svg
        className="w-8 h-8 sm:w-10 sm:h-10 text-[#111110]"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <motion.path
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={3}
          d="M5 13l4 4L19 7"
        />
      </svg>
    </motion.div>

    <motion.h2
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 mb-3 sm:mb-4"
    >
      Message Sent Successfully!
    </motion.h2>

    <motion.p
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 }}
      className="text-base sm:text-lg text-slate-600 mb-2"
    >
      Thank you for reaching out. We've received your message and will respond
      within 24-48 hours.
    </motion.p>

    <motion.p
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
      className="text-sm sm:text-base text-slate-500"
    >
      Keep an eye on your inbox — great things are coming!
    </motion.p>

    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6 }}
      className="mt-6 sm:mt-8"
    >
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-full border-2 border-slate-200 text-slate-700 font-semibold hover:border-slate-300 hover:bg-slate-50 transition-all text-sm sm:text-base"
      >
        Back to Top
      </button>
    </motion.div>
  </motion.div>
));

/* =========================================================
   TRUST INDICATORS
========================================================= */

const TrustIndicators = memo(() => {
  const indicators = [
    { icon: Zap, tone: "bg-[#ffd94f] text-[#111110]", label: "Quick Response", desc: "24-48 hour reply" },
    { icon: Lock, tone: "bg-[#ffd94f] text-[#111110]", label: "Privacy First", desc: "Your data is secure" },
    { icon: MessageCircle, tone: "bg-[#ffd94f] text-[#111110]", label: "No Obligation", desc: "Free consultation" },
    { icon: Heart, tone: "bg-[#ffd94f] text-[#111110]", label: "Personal Touch", desc: "We read every message" },
  ];

  return (
    <section className="py-12 sm:py-16 px-4 relative z-10">      <div className="relative max-w-4xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {indicators.map((item, i) => {
            const IconComponent = item.icon;
            return (
              <div key={i} className="text-center p-3 sm:p-4">
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full mb-3 ${item.tone}`}>
                  <IconComponent className="w-6 h-6" />
                </div>
                <p className="font-semibold text-slate-900 text-sm sm:text-base">
                  {item.label}
                </p>
                <p className="text-xs sm:text-sm text-slate-500">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
});

/* =========================================================
   UI COMPONENTS
========================================================= */

const FormSection = memo(({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
  >
    {children}
  </motion.div>
));

const FormLabel = memo(({ children, required }) => (
  <div className="flex items-center gap-2">
    <p className="text-base sm:text-lg font-semibold text-slate-900">
      {children}
      {required && <span className="text-slate-900 ml-1">*</span>}
    </p>
  </div>
));

/* =========================================================
   EXPORT
========================================================= */

export default StartYourStartupPage;
