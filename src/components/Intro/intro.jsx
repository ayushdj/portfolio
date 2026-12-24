import React from "react";
import { motion } from "framer-motion";
import img from "../../single-page-developer-portfolio/starter-code/assets/images/IMG_7926.jpg";

const stack = ["Python", "Java", "DSPy", "Micronaut", "React", "TypeScript", "Kubernetes", "Oracle SQL"];

const Intro = () => {
  return (
    <section id="about" className="relative min-h-screen flex items-center pt-28 pb-20 px-6 md:px-8">
      <div className="relative max-w-6xl mx-auto w-full ">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <div className="flex items-center gap-4 mb-8">
            <img
              src={img}
              alt="Ayush Dhananjai"
              className="h-14 w-14 rounded-full object-cover ring-1 ring-white/20"
            />
            <div className="text-sm text-dust leading-snug">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_2px_rgba(242,196,107,0.6)]" />
                Open to new opportunities
              </div>
              <div>Boston, MA</div>
            </div>
          </div>

          <h1 className="text-starlight text-6xl sm:text-7xl md:text-8xl leading-[0.95]">
            Ayush Dhananjai
          </h1>

          <p className="mt-8 max-w-[34rem] text-lg text-dust leading-relaxed">
            Platform software engineer at <span className="text-starlight">Oracle</span>, building
            AI agents and the services around them for healthcare data. I studied astronomy and
            physics at Boston University before an MS in Computer Science at Northeastern, and
            I've worked at <span className="text-starlight">Oracle</span>,{" "}
            <span className="text-starlight">Cohere Health</span>, and{" "}
            <span className="text-starlight">SharkNinja</span>.
          </p>

          <div className="mt-10 flex flex-wrap gap-3">
            <a
              href="https://drive.google.com/file/d/1rkhJAELFC7zf2oPCrVGgPiD0Ngmj27N9/view?usp=sharing"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center px-6 py-3 rounded-full bg-accent text-night font-semibold hover:bg-[#F6D28A] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              View resume
            </a>
            <a
              href="#contact"
              className="inline-flex items-center px-6 py-3 rounded-full border border-border-c text-starlight font-semibold hover:border-accent/60 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Get in touch
            </a>
          </div>

          <ul className="mt-12 flex flex-wrap gap-x-5 gap-y-2 text-sm text-dust">
            {stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </motion.div>

      </div>

      <a
        href="#experience"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-2 text-xs text-dust hover:text-starlight transition-colors"
      >
        Scroll to travel
        <span className="h-10 w-px bg-gradient-to-b from-dust/70 to-transparent" />
      </a>
    </section>
  );
};

export default Intro;
