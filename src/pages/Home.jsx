import React, { useState, useEffect } from 'react';
import supabase from '../supabase/client';
import { dummyProducts } from '../data/dummyProducts';
import ProductCard from '../components/ProductCard';
import { Link, useNavigate } from 'react-router-dom';

export default function Home({ onOrderClick }) {
  const [products, setProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await supabase.from('products').select('*').limit(4);
      const combined = [...dummyProducts, ...(data || [])].slice(0, 4);
      setProducts(combined);
      setBestSellers(combined);
    };
    fetchProducts();
  }, []);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative w-full h-screen flex items-center justify-center bg-[#070e1f] overflow-hidden top-[-80px] -mb-[80px]">
        {/* Full Perfume Image */}
        <div 
           className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-60 mix-blend-luminosity"
           style={{ backgroundImage: 'url("https://images.pexels.com/photos/1961795/pexels-photo-1961795.jpeg?auto=compress&cs=tinysrgb&w=2000")' }}
        ></div>

        {/* Color Wash Overlay */}
        <div className="absolute inset-0 bg-navy/30 mix-blend-multiply"></div>
        
        {/* Heavy Radial Vignette from Sides */}
        <div className="absolute inset-0 shadow-[inset_0_0_250px_100px_rgba(0,0,0,0.9)] pointer-events-none"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_10%,_rgba(0,0,0,0.95)_100%)] pointer-events-none"></div>
        
        {/* Smooth gradient transition to next section */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#070e1f] via-transparent to-black opacity-80 pointer-events-none"></div>

        <div className="relative z-20 flex flex-col items-center text-center px-4 mt-20">
          <span className="text-xs md:text-sm text-gray-300 tracking-[0.5em] font-medium uppercase mb-6 opacity-90 font-sans">Parfum De Nuit</span>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-serif text-white uppercase mb-12 drop-shadow-2xl leading-none">
            Complete<br />Yourself
          </h1>
          <button 
            onClick={() => onOrderClick(products[0])}
            className="border border-white/30 bg-navy/40 backdrop-blur-md text-white px-12 py-5 text-xs font-semibold tracking-[0.3em] uppercase hover:bg-white hover:text-navy hover:border-white transition-all duration-700 shadow-xl"
          >
            Order Now
          </button>
        </div>
      </section>

      {/* Best Sellers Section */}
      <section className="bg-[#FAF9F7] py-32 px-6 md:px-12 lg:px-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-6">
          <div className="max-w-xl">
            <h2 className="text-4xl md:text-5xl text-black font-serif uppercase mb-6">The Best Sellers</h2>
            <p className="text-gray-500 tracking-widest text-sm leading-relaxed uppercase">Our most coveted extraits de parfum, designed for the modern individual.</p>
          </div>
          <Link to="/collection" className="text-black border-b border-black/40 pb-1 text-xs font-semibold tracking-[0.2em] uppercase hover:border-black transition-all">
            View All
          </Link>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {bestSellers.map(product => (
            <ProductCard key={product.id} product={product} variant="home" onOrderClick={onOrderClick} />
          ))}
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="bg-white py-32 px-6 md:px-12 lg:px-24 flex flex-col lg:flex-row gap-20 items-center border-t border-gray-100">
        <div className="w-full lg:w-1/2 grid grid-cols-2 gap-10">
          {[
            { title: "Architectural Scent", img: "https://images.pexels.com/photos/965989/pexels-photo-965989.jpeg?auto=compress&cs=tinysrgb&w=400" },
            { title: "Silent Sourcing", img: "https://images.pexels.com/photos/1961793/pexels-photo-1961793.jpeg?auto=compress&cs=tinysrgb&w=400" },
            { title: "Molecular Purity", img: "https://images.pexels.com/photos/3785695/pexels-photo-3785695.jpeg?auto=compress&cs=tinysrgb&w=400" },
            { title: "Monolith Glass", img: "https://images.pexels.com/photos/1769747/pexels-photo-1769747.jpeg?auto=compress&cs=tinysrgb&w=400" }
          ].map(item => (
            <div key={item.title} className="flex flex-col items-center text-center p-8 bg-[#FAF9F7] shadow-sm hover:shadow-md transition-all duration-500 group overflow-hidden">
              <div className="w-16 h-16 rounded-full overflow-hidden mb-6 opacity-80 group-hover:opacity-100 transition-opacity">
                <img src={item.img} alt={item.title} className="w-full h-full object-cover scale-110 group-hover:scale-100 transition-transform duration-700" />
              </div>
              <h4 className="text-xs font-semibold text-black tracking-widest uppercase">{item.title}</h4>
            </div>
          ))}
        </div>
        <div className="w-full lg:w-1/2 flex flex-col items-start gap-8">
          <h2 className="text-4xl md:text-5xl text-black font-serif uppercase mb-2">The Silent Philosophy</h2>
          <p className="text-gray-500 leading-loose tracking-wider text-justify font-light">
            We believe fragrance should not shout, but resonate. UX Fragrance crafts scents that act as an invisible architecture holding space around you. Through silence, our notes speak the loudest. Each monolith bottle holds carefully sourced elements stripped of excess to present molecular purity.
          </p>
          <button 
            onClick={() => navigate('/collection')}
            className="bg-navy text-white px-10 py-5 text-xs font-semibold tracking-[0.2em] uppercase hover:bg-navyLight transition-colors duration-500 mt-4"
          >
            Explore Scents
          </button>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="bg-[#111] py-32 px-6 md:px-12 text-center text-white">
        <span className="text-xs text-gray-500 tracking-[0.4em] font-semibold uppercase block mb-6">The Gallery</span>
        <h2 className="text-4xl md:text-5xl font-serif uppercase mb-24">Vessels of Identity</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { img: "https://images.unsplash.com/photo-1594035910387-fea47794261f?q=80&w=800&auto=format&fit=crop", title: "Oud Archive I" },
            { img: "https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?q=80&w=800&auto=format&fit=crop", title: "The Monolith Collection" },
            { img: "https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?q=80&w=800&auto=format&fit=crop", title: "Ethereal Projects" }
          ].map((item, idx) => (
            <div key={idx} className="flex flex-col items-center gap-6 group overflow-hidden">
              <div className="w-full aspect-[3/4] overflow-hidden bg-gray-900 border border-white/10">
                <img src={item.img} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 opacity-80 group-hover:opacity-100" alt={item.title} />
              </div>
              <p className="text-sm tracking-widest uppercase font-serif italic text-gray-300">{item.title}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
