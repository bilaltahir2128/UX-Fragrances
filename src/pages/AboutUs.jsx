import React from 'react';

export default function AboutUs() {
  return (
    <div className="w-full bg-navy min-h-screen text-white font-sans overflow-hidden">
      
      {/* Header section (after actual Navbar) */}
      <div className="pt-32 pb-20 text-center">
        <h1 className="text-5xl md:text-7xl font-serif relative inline-block uppercase">
          Our Story
          <div className="absolute -bottom-6 left-1/4 right-1/4 h-px bg-white/30"></div>
        </h1>
      </div>

      {/* Two Column Layout */}
      <div className="max-w-6xl mx-auto px-6 py-16 flex flex-col md:flex-row gap-16 items-center">
        <div className="w-full md:w-1/2 aspect-square border border-white/10 p-2">
          <div className="w-full h-full relative overflow-hidden bg-navy/50">
             <img src="https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?q=80&w=1000&auto=format&fit=crop" className="w-full h-full object-cover opacity-70 mix-blend-luminosity hover:opacity-100 transition-opacity duration-1000" alt="UX Fragrance Bottle" />
             <div className="absolute inset-0 bg-gradient-to-t from-navy via-transparent to-transparent opacity-80 pointer-events-none"></div>
          </div>
        </div>
        <div className="w-full md:w-1/2 flex flex-col gap-8 text-gray-300 tracking-wider text-justify font-light leading-relaxed">
          <p>
            Established in 2025, UX Fragrance emerged as a definitive Pakistani luxury fragrance house. We exist to define the space around you, utilizing ancient olfactive traditions channeled through hyper-modern, Brutalist-inspired presentation.
          </p>
          <p>
            Sourced from the world's most premium apothecaries and local artisans alike, every drop of our parfum represents an uncompromising dedication to quality. We do not mass-produce; we curate experiences that linger long after you depart.
          </p>
          <p>
            Our global vision is rooted deeply in our heritage — combining rich, oriental warmth with the sharp, clean lines of modern minimalist aesthetics. The result is an architectural approach to scent.
          </p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="border-y border-white/5 my-16 py-16 px-6 flex flex-col md:flex-row justify-around gap-12 text-center bg-[#0a1532]">
        {[
          { stat: "10,000+", label: "HAPPY CUSTOMERS" },
          { stat: "50+", label: "FRAGRANCES" },
          { stat: "Est. 2025", label: "LEGACY BORN" }
        ].map((item, i) => (
          <div key={i}>
            <div className="text-5xl md:text-6xl font-serif text-white mb-4">{item.stat}</div>
            <div className="text-[10px] text-gray-400 tracking-[0.3em] font-semibold uppercase">{item.label}</div>
          </div>
        ))}
      </div>

      {/* Pillars Row */}
      <div className="max-w-6xl mx-auto px-6 py-24">
        <h3 className="text-4xl md:text-5xl font-serif text-white mb-16 uppercase text-center md:text-left">Our Core Pillars</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: "Quality", desc: "Unadulterated extraits crafted from the rarest raw materials globally sourced." },
            { title: "Authenticity", desc: "A narrative distinctively our own. We follow no trends, only our vision." },
            { title: "Passion", desc: "Every flacon poured, every box sealed, represents our profound love for perfumery." }
          ].map((item, i) => (
            <div key={i} className="bg-[#0a1532] p-10 hover:-translate-y-2 transition-transform duration-500 shadow-2xl border border-white/5">
              <div className="w-12 h-12 border border-white/20 rounded-full flex items-center justify-center mb-8">
                 <div className="w-1.5 h-1.5 bg-white/80 rounded-full"></div>
              </div>
              <h4 className="text-2xl font-serif text-white tracking-widest uppercase mb-4">{item.title}</h4>
              <p className="text-sm text-gray-400 tracking-wider leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Quote */}
      <div className="py-32 px-6 text-center max-w-5xl mx-auto">
        <p className="text-3xl md:text-5xl font-serif italic text-white leading-tight opacity-90 border-l border-r border-white/10 p-10 font-medium">
          "Fragrance is the most intense form of memory. We build the bridges between who you are and who you remember."
        </p>
      </div>

    </div>
  );
}
