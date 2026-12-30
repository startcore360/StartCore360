import React, { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Loader2, RotateCcw, ArrowRight } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import logo from "../assets/Logo/logo.webp";
import { sentRecently, markSent } from "../spamGuard";
import { sendEmail } from "../sendEmail";
import { findAnswer, hasPhrase, normalise } from "../chatAnswers";

const CONTACT_WORDS = [
  "contact",
  "call",
  "talk",
  "connect",
  "reach",
  "email",
  "consult",
  "consultation",
];

const STARTERS = [
  "What services do you offer?",
  "How does your process work?",
  "What's your pricing?",
  "Can I start with just an idea?",
];

// Questions worth asking next, by the category of the last answer
const FOLLOW_UPS = {
  About: ["What services do you offer?", "What makes you different?"],
  Services: ["How long does it take?", "What's your pricing?"],
  Process: ["How long does it take?", "Do you support after launch?"],
  Pricing: ["How long does it take?", "How does your process work?"],
  Support: ["What's your pricing?", "Do you handle social media?"],
  Clients: ["How does your process work?", "Can you handle everything?"],
};

const MORE_QUESTIONS = [
  ...STARTERS,
  "Can you help with branding?",
  "Do you build ecommerce websites?",
  "Do you support after launch?",
  "What makes you different?",
];

const GREETING =
  "Hi, I'm the Start Core 360 assistant. Ask me about our services, process or pricing, or send your details to our team.";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY_LEAD = { name: "", email: "", phone: "", message: "" };

const FIELD =
  "w-full border border-slate-200 bg-white text-slate-900 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-yellow-400/40 focus:border-yellow-400";

const timeOf = (date) =>
  date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

let nextId = 0;
const message = (from, text, extra) => ({
  from,
  text,
  id: ++nextId,
  time: new Date(),
  ...extra,
});

const HelpDesk = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(() => [message("bot", GREETING)]);
  const [asked, setAsked] = useState([]);
  const [suggestions, setSuggestions] = useState(STARTERS);
  const [input, setInput] = useState("");
  const [leadMode, setLeadMode] = useState(false);
  const [lead, setLead] = useState(EMPTY_LEAD);
  const [sending, setSending] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const replyTimer = useRef(null);
  const trapRef = useRef(null);

  const add = (entry) => setMessages((m) => [...m, entry]);

  // Tuck the chat button away while the visitor scrolls, and bring it back
  // once they have been still for a moment. It stays while the chat is open,
  // and always stays put for visitors who have asked for reduced motion.
  const reduceMotion = useReducedMotion();
  const [tucked, setTucked] = useState(false);
  const [buttonFocused, setButtonFocused] = useState(false);
  useEffect(() => {
    if (reduceMotion) {
      setTucked(false);
      return undefined;
    }
    let idle;
    const onMove = () => {
      setTucked(true);
      clearTimeout(idle);
      idle = setTimeout(() => setTucked(false), 1200);
    };
    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    return () => {
      clearTimeout(idle);
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("touchmove", onMove);
    };
  }, [reduceMotion]);
  const hideButton = tucked && !open && !buttonFocused;

  // Keep the newest message in view without scrolling the page itself
  useEffect(() => {
    const list = listRef.current;
    list?.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping, leadMode, open]);

  useEffect(() => {
    if (!open) return;
    // Not on touch screens, where focusing would open the keyboard
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, leadMode]);

  useEffect(() => () => clearTimeout(replyTimer.current), []);

  const nextSuggestions = (category, seen) =>
    [...new Set([...(FOLLOW_UPS[category] || []), ...MORE_QUESTIONS])]
      .filter((q) => !seen.includes(q))
      .slice(0, 3);

  const sendMessage = (text = input) => {
    const userText = text.trim();
    if (!userText || isTyping) return;

    const seen = [...asked, userText];
    setAsked(seen);
    add(message("user", userText));
    setInput("");
    setIsTyping(true);

    replyTimer.current = setTimeout(() => {
      const answer = findAnswer(userText);

      if (answer) {
        const wantsContact =
          answer.category === "Pricing" ||
          answer.category === "Contact" ||
          userText.length > 80 ||
          CONTACT_WORDS.some((w) => hasPhrase(normalise(userText), w));
        add(message("bot", answer.a, { offerContact: wantsContact }));
      } else {
        add(
          message(
            "bot",
            "I don't have an answer for that yet. You can ask it another way, or send it to our team and they'll reply.",
            { offerContact: true }
          )
        );
      }

      setSuggestions(nextSuggestions(answer?.category, seen));
      setIsTyping(false);
    }, 600);
  };

  const openLeadForm = () => {
    // Carry the last question into the note so it need not be typed again
    const lastQuestion = asked[asked.length - 1] || "";
    setLead((l) => ({ ...l, message: l.message || lastQuestion }));
    setLeadMode(true);
  };

  const restart = () => {
    clearTimeout(replyTimer.current);
    setMessages([message("bot", GREETING)]);
    setAsked([]);
    setSuggestions(STARTERS);
    setLead(EMPTY_LEAD);
    setLeadMode(false);
    setIsTyping(false);
    setInput("");
  };

  const canSubmit =
    !sending && lead.name.trim() && EMAIL_PATTERN.test(lead.email.trim());

  const handleLeadSubmit = async (event) => {
    event.preventDefault();
    if (!canSubmit) return;

    // Hidden field filled by a bot: close the form and send nothing
    if (trapRef.current?.value) {
      setLeadMode(false);
      return;
    }
    if (sentRecently()) {
      add(message("bot", "You've just sent your details. Please wait a minute before sending again."));
      return;
    }

    setSending(true);

    // Create a formatted conversation history
    const conversationHistory = messages
      .map((m) => `${m.from === "user" ? "User" : "Assistant"}: ${m.text}`)
      .join("\n\n");

    const templateParams = {
      name: lead.name,
      email: lead.email,

      company: "N/A",
      intent: "Chatbot Lead",
      stage: "Chatbot Conversation",
      services: "Via Chatbot",

      message: `
CHATBOT LEAD

Phone:
${lead.phone || "Not provided"}

User Note:
${lead.message || "Not provided"}

------------------------
CONVERSATION HISTORY
------------------------

${conversationHistory}
  `,

      company_row: "display:none;",
      intent_row: "",
      stage_row: "",
      services_row: "",
      message_row: "",
    };

    try {
      await sendEmail(templateParams);
      markSent();

      add(
        message(
          "bot",
          `Thank you, ${lead.name}. We've received your details and will contact you at ${lead.email} within 24-48 hours.`
        )
      );
      setLead(EMPTY_LEAD);
      setLeadMode(false);
    } catch (error) {
      console.error("Email error:", error);
      add(
        message(
          "bot",
          "I couldn't send your details just now. Please try again, or email us at start.core.360@gmail.com."
        )
      );
    } finally {
      setSending(false);
    }
  };

  const field = (name, props) => (
    <input
      {...props}
      aria-label={props.placeholder}
      maxLength={120}
      value={lead[name]}
      onChange={(e) => setLead({ ...lead, [name]: e.target.value })}
      className={FIELD}
    />
  );

  return (
    <>
      <motion.button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat" : "Open chat"}
        aria-expanded={open}
        onFocus={() => setButtonFocused(true)}
        onBlur={() => setButtonFocused(false)}
        className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#ffd94f] text-[#111110] flex items-center justify-center shadow-xl cursor-pointer focus-visible:ring-4 focus-visible:ring-yellow-400/50 ${
          hideButton ? "pointer-events-none" : ""
        }`}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        initial={{ scale: 0 }}
        animate={
          hideButton
            ? { scale: 0.6, opacity: 0, y: 24 }
            : { scale: 1, opacity: 1, y: 0 }
        }
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
      >
        {open ? (
          <X className="w-6 h-6" aria-hidden="true" />
        ) : (
          <MessageCircle className="w-6 h-6" aria-hidden="true" />
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop for mobile */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-black/40 z-40 sm:hidden"
            />

            <motion.div
              role="dialog"
              aria-label="Start Core 360 assistant"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.96 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="fixed bottom-24 right-3 left-3 sm:left-auto sm:right-6 sm:w-[390px] h-[min(620px,calc(100dvh-8rem))] z-50 flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
            >
              <div className="keep-colors shrink-0 flex items-center gap-3 bg-slate-900 text-white px-4 py-3 border-b-2 border-[#ffd94f]">
                <img
                  src={logo}
                  alt=""
                  width="40"
                  height="40"
                  className="w-10 h-10 rounded-full bg-[#fff]"
                />
                <div className="flex-1">
                  <h3 className="font-semibold text-sm">Start Core 360</h3>
                  <p className="text-xs text-slate-300">Automated assistant</p>
                </div>
                <button
                  type="button"
                  onClick={restart}
                  disabled={sending}
                  aria-label="Start a new chat"
                  title="Start a new chat"
                  className="p-2 rounded-full cursor-pointer hover:bg-white/10"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close chat"
                  title="Close"
                  className="p-2 rounded-full cursor-pointer hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                ref={listRef}
                aria-live="polite"
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 bg-slate-50"
              >
                {messages.map((m) => {
                  const mine = m.from === "user";
                  return (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`flex flex-col mb-3 ${mine ? "items-end" : "items-start"}`}
                    >
                      <p
                        className={`max-w-[85%] px-4 py-2.5 text-sm leading-relaxed rounded-2xl break-words ${
                          mine
                            ? "bg-[#ffd94f] text-[#111110] rounded-br-md"
                            : "bg-white text-slate-800 border border-slate-200 rounded-bl-md"
                        }`}
                      >
                        {m.text}
                      </p>
                      {m.offerContact && !leadMode && (
                        <button
                          type="button"
                          onClick={openLeadForm}
                          className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-slate-900 text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                        >
                          Talk to our team
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      )}
                      <span className="mt-1 text-[11px] text-slate-400">
                        {timeOf(m.time)}
                      </span>
                    </motion.div>
                  );
                })}

                {isTyping && (
                  <div
                    aria-label="Assistant is typing"
                    className="flex gap-1 w-fit px-4 py-3.5 rounded-2xl bg-white border border-slate-200"
                  >
                    {[0, 150, 300].map((delay) => (
                      <span
                        key={delay}
                        style={{ animationDelay: `${delay}ms` }}
                        className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"
                      />
                    ))}
                  </div>
                )}

                {!leadMode && !isTyping && (
                  <div className="flex flex-col items-start gap-2 mt-1">
                    {suggestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => sendMessage(q)}
                        className="text-left rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 cursor-pointer hover:border-yellow-400 hover:bg-yellow-400/15"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {!leadMode ? (
                <div className="shrink-0 border-t border-slate-200 bg-white p-3">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendMessage();
                    }}
                    className="flex gap-2"
                  >
                    <input
                      ref={inputRef}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      aria-label="Your question"
                      placeholder="Type your question"
                      maxLength={500}
                      className={FIELD}
                    />
                    <button
                      type="submit"
                      aria-label="Send message"
                      disabled={!input.trim() || isTyping}
                      className="shrink-0 w-11 rounded-xl flex items-center justify-center bg-[#ffd94f] text-[#111110] cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-default"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={openLeadForm}
                    className="mt-2 w-full text-center text-xs font-semibold text-slate-600 cursor-pointer hover:text-slate-900"
                  >
                    Prefer a person? Send us your details
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleLeadSubmit}
                  className="shrink-0 max-h-[65%] overflow-y-auto border-t border-slate-200 bg-white p-4 space-y-2"
                >
                  <h4 className="font-semibold text-slate-900 text-sm">
                    Send your details to our team
                  </h4>
                  <input
                    type="text"
                    name="website"
                    ref={trapRef}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="absolute -left-[9999px] h-0 w-0 opacity-0"
                  />
                  {field("name", { placeholder: "Your name *", autoComplete: "name", ref: inputRef })}
                  {field("email", { type: "email", placeholder: "Email address *", autoComplete: "email" })}
                  {field("phone", { type: "tel", placeholder: "Phone (optional)", autoComplete: "tel" })}
                  <textarea
                    aria-label="What do you need help with?"
                    placeholder="What do you need help with?"
                    value={lead.message}
                    onChange={(e) => setLead({ ...lead, message: e.target.value })}
                    rows={2}
                    maxLength={1000}
                    className={`${FIELD} resize-none`}
                  />
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setLeadMode(false)}
                      className="flex-1 py-2.5 rounded-xl text-sm font-medium border border-slate-200 text-slate-700 cursor-pointer hover:bg-slate-50"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={!canSubmit}
                      className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-[#ffd94f] text-[#111110] cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-default"
                    >
                      {sending ? (
                        <span className="flex items-center justify-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Sending
                        </span>
                      ) : (
                        "Send details"
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-500 text-center">
                    This chat is sent with your details.{" "}
                    <a href="/privacy.html" target="_blank" rel="noreferrer" className="underline">
                      Privacy
                    </a>
                  </p>
                </form>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default HelpDesk;
