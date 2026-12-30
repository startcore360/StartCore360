import React from "react";
import { motion } from "framer-motion";
import logo from "../assets/Logo/logo.webp";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const socialLinks = [
    {
      name: "LinkedIn",
      href: "https://linkedin.com/company/startcore-360",
      icon: (
        <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
      ),
    },
    {
      name: "Twitter / X",
      href: "https://twitter.com/startcore360",
      icon: (
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      ),
    },
    {
      name: "Instagram",
      href: "https://instagram.com/startcore.360",
      icon: (
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      ),
    },
  ];

  return (
    <footer
      className="keep-colors relative bg-slate-900 text-slate-300 px-4 pt-16 pb-8 overflow-hidden"
      role="contentinfo"
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Top Grid */}
        <div className="grid gap-12 md:grid-cols-[2fr_1fr_1.4fr] mb-14">
          {/* Brand */}
          <div
            className="max-w-md"
          >
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <img src={logo} alt="" width="40" height="40" loading="lazy" className="w-10 h-10 rounded-full bg-[#fff]" />
              Start Core 360
            </h3>
            <p className="text-sm leading-relaxed text-slate-400 max-w-sm mb-6 text-body">
              We help founders turn ideas into real, working startups through
              structured execution, thoughtful design, and long-term support.
            </p>

            <a
              href="mailto:start.core.360@gmail.com"
              className="inline-block mb-6 text-sm text-slate-300 underline hover:text-white focus:outline-none focus:text-yellow-400"
            >
              start.core.360@gmail.com
            </a>

            {/* Social */}
            <div className="flex items-center gap-3">
              {socialLinks.map((social) => (
                <motion.a
                  key={social.name}
                  href={social.href}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="
                    w-10 h-10 rounded-xl 
                    bg-slate-800/80 
                    flex items-center justify-center 
                    hover:bg-yellow-400 hover:text-slate-900 
                    transition-all duration-300
                    shadow-sm hover:shadow-glow
                    border border-slate-700/50 hover:border-yellow-400
                  "
                  aria-label={social.name}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    {social.icon}
                  </svg>
                </motion.a>
              ))}
            </div>
          </div>

          {/* Navigate */}
          <nav
            aria-label="Footer navigation"
          >
            <h3 className="text-sm font-semibold text-white mb-5 uppercase tracking-wide">
              Navigate
            </h3>
            <ul className="space-y-3 text-sm">
              {[
                { label: "Home", id: "home" },
                { label: "What we do", id: "how-it-works" },
                { label: "Who it's for", id: "who-its-for" },
                { label: "Services", id: "services" },
                { label: "Questions", id: "faq" },
                { label: "Start Your Startup", id: "contact" },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => scrollToSection(item.id)}
                    className="
                      hover:text-white transition-colors cursor-pointer text-left 
                      focus:outline-none focus:text-yellow-400
                      underline-animate
                    "
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Get Started */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-5 uppercase tracking-wide">
              Get Started
            </h3>
            <p className="text-sm text-slate-400 mb-6 max-w-sm leading-relaxed text-body">
              If you're ready to build something properly, start by telling us
              about your idea.
            </p>
            <motion.button
              onClick={() => scrollToSection("contact")}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="
                inline-flex
                items-center
                justify-center
                rounded-full
                bg-yellow-400
                px-6
                py-3
                text-sm
                font-semibold
                text-slate-900
                transition-all duration-300
                hover:shadow-glow
                focus:outline-none
                focus:ring-4
                focus:ring-yellow-400/30
              "
            >
              Start Your Startup
            </motion.button>
          </div>
        </div>

        {/* Divider */}
        <div
          className="h-px bg-slate-700 mb-6"
          role="separator"
        />

        {/* Bottom */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© {currentYear} Start Core 360. All rights reserved.</p>
          <div className="flex gap-6">
            <a
              href="/privacy.html"
              className="hover:text-slate-300 transition-colors cursor-pointer focus:outline-none focus:text-yellow-400"
            >
              Privacy Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
