import { useState } from 'react';
import { SectionTitle } from '../components/ui/SectionTitle';
import { Button } from '../components/ui/Button';
import { menuItems, menuCategories } from '../data/menu';
import type { Page } from '../types';

interface MenuPageProps {
  onOpenReservation: () => void;
  onNavigate: (page: Page) => void;
}

export function MenuPage({ onOpenReservation }: MenuPageProps) {
  const [activeCategory, setActiveCategory] = useState('Starters');

  const filtered = menuItems.filter(m => m.category === activeCategory);

  return (
    <div className="min-h-screen bg-midnight pt-24 pb-32">
      <div className="relative h-72 overflow-hidden mb-16">
        <img
          src="https://images.pexels.com/photos/675951/pexels-photo-675951.jpeg"
          alt="Menu header"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-midnight/60 via-midnight/40 to-midnight" />
        <div className="absolute inset-0 flex items-center container-pad">
          <div>
            <p className="font-sans text-xs tracking-[0.35em] uppercase text-gold mb-3 font-medium">The Kitchen</p>
            <h1 className="font-serif text-6xl text-ivory">Our Menu</h1>
            <div className="w-12 h-px bg-gold mt-4" />
          </div>
        </div>
      </div>

      <div className="container-pad">
        <div className="flex flex-wrap gap-2 mb-16 border-b border-white/10 pb-8">
          {menuCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`font-sans text-sm tracking-wide px-6 py-2.5 transition-all duration-200 ${activeCategory === cat ? 'bg-amber text-ivory' : 'text-ivory/50 border border-white/10 hover:border-gold/30 hover:text-ivory'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {filtered.map((item) => (
            <div key={item.id} className="group card-dark overflow-hidden">
              {item.image && (
                <div className="h-52 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
              )}
              <div className="p-6">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <h3 className="font-serif text-xl text-ivory group-hover:text-amber transition-colors">{item.name}</h3>
                  <span className="font-sans font-semibold text-amber text-sm flex-shrink-0 mt-1">${item.price}</span>
                </div>
                <div className="w-8 h-px bg-gold/40 mb-3" />
                <p className="font-sans text-ivory/50 text-sm leading-relaxed mb-4">{item.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {item.tags.map(tag => (
                    <span key={tag} className="text-[9px] font-sans uppercase tracking-widest text-ivory/30 border border-white/10 px-2 py-0.5">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-white/5 pt-12 text-center">
          <p className="font-sans text-ivory/40 text-sm mb-6">
            All dishes are prepared with seasonal ingredients. Please inform your server of any dietary requirements.
          </p>
          <Button onClick={onOpenReservation} size="lg">Reserve Your Table</Button>
        </div>
      </div>
    </div>
  );
}
