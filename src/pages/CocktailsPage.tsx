import { useState } from 'react';
import { Button } from '../components/ui/Button';
import { cocktails, cocktailCategories } from '../data/cocktails';
import type { Page } from '../types';

interface CocktailsPageProps {
  onOpenReservation: () => void;
  onNavigate: (page: Page) => void;
}

export function CocktailsPage({ onOpenReservation }: CocktailsPageProps) {
  const [activeCategory, setActiveCategory] = useState('Mezcal');

  const filtered = cocktails.filter(c => c.spirit === activeCategory);

  return (
    <div className="min-h-screen pt-24 pb-32" style={{ background: '#1C1C21' }}>
      <div className="relative h-72 overflow-hidden mb-16">
        <img
          src="https://images.pexels.com/photos/3407777/pexels-photo-3407777.jpeg"
          alt="Cocktail bar"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-charcoal/60 via-charcoal/40 to-charcoal" />
        <div className="absolute inset-0 flex items-center container-pad">
          <div>
            <p className="font-sans text-xs tracking-[0.35em] uppercase text-gold mb-3 font-medium">The Bar</p>
            <h1 className="font-serif text-6xl text-ivory">Cocktails</h1>
            <div className="w-12 h-px bg-gold mt-4" />
          </div>
        </div>
      </div>

      <div className="container-pad">
        <div className="text-center mb-12">
          <p className="font-sans text-ivory/50 text-base max-w-2xl mx-auto leading-relaxed">
            Every cocktail is crafted with premium spirits and seasonal ingredients. Our mezcal and tequila selection features over 60 expressions sourced directly from Oaxacan and Jalisco producers.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-16">
          {cocktailCategories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`font-sans text-sm tracking-widest uppercase px-8 py-2.5 transition-all duration-200 ${activeCategory === cat ? 'bg-amber text-ivory' : 'text-ivory/50 border border-white/10 hover:border-amber/30 hover:text-ivory'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-0">
          {filtered.map((cocktail, i) => (
            <div
              key={cocktail.id}
              className="group flex flex-col md:flex-row gap-0 border-b border-white/5 hover:border-gold/20 transition-all duration-300 overflow-hidden"
            >
              {i % 2 === 0 ? (
                <>
                  <div className="md:w-2/5 h-64 md:h-auto overflow-hidden flex-shrink-0">
                    <img
                      src={cocktail.image}
                      alt={cocktail.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex-1 p-8 md:p-12 flex flex-col justify-center bg-midnight/40 group-hover:bg-midnight/60 transition-colors">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <h3 className="font-serif text-3xl md:text-4xl text-ivory group-hover:text-amber transition-colors">{cocktail.name}</h3>
                      <span className="font-sans font-semibold text-amber text-lg mt-2">${cocktail.price}</span>
                    </div>
                    <div className="w-8 h-px bg-gold mb-4" />
                    <p className="font-sans text-ivory/60 text-sm leading-relaxed mb-5 italic">{cocktail.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {cocktail.ingredients.map(ing => (
                        <span key={ing} className="text-[10px] font-sans text-ivory/40 border border-white/10 px-2 py-0.5">
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex-1 p-8 md:p-12 flex flex-col justify-center bg-midnight/20 group-hover:bg-midnight/40 transition-colors order-2 md:order-1">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <h3 className="font-serif text-3xl md:text-4xl text-ivory group-hover:text-amber transition-colors">{cocktail.name}</h3>
                      <span className="font-sans font-semibold text-amber text-lg mt-2">${cocktail.price}</span>
                    </div>
                    <div className="w-8 h-px bg-gold mb-4" />
                    <p className="font-sans text-ivory/60 text-sm leading-relaxed mb-5 italic">{cocktail.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {cocktail.ingredients.map(ing => (
                        <span key={ing} className="text-[10px] font-sans text-ivory/40 border border-white/10 px-2 py-0.5">
                          {ing}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="md:w-2/5 h-64 md:h-auto overflow-hidden flex-shrink-0 order-1 md:order-2">
                    <img
                      src={cocktail.image}
                      alt={cocktail.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                </>
              )}
            </div>
          ))}
        </div>

        <div className="border-t border-white/5 pt-16 text-center mt-12">
          <p className="font-sans text-ivory/40 text-sm mb-8">
            Non-alcoholic adaptations available for all cocktails. Ask your server.
          </p>
          <Button onClick={onOpenReservation} size="lg">Book Your Evening</Button>
        </div>
      </div>
    </div>
  );
}
