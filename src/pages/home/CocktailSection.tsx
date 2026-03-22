import { ArrowRight } from 'lucide-react';
import { SectionTitle } from '../../components/ui/SectionTitle';
import { Button } from '../../components/ui/Button';
import { cocktails } from '../../data/cocktails';
import type { Page } from '../../types';

interface CocktailSectionProps {
  onNavigate: (page: Page) => void;
}

const featured = cocktails.slice(0, 3);

export function CocktailSection({ onNavigate }: CocktailSectionProps) {
  return (
    <section className="section-pad bg-midnight relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-amber/5 to-transparent" />
      </div>

      <div className="container-pad">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <SectionTitle
              eyebrow="The Bar"
              title="The Cocktail Experience"
              subtitle="Every drink is a ritual. Our resident bartenders craft each cocktail with the precision of a chef and the soul of a mezcalero."
            />
            <div className="space-y-5 mb-10">
              {featured.map((cocktail, i) => (
                <div
                  key={cocktail.id}
                  className="flex gap-5 group cursor-pointer"
                  style={{ animationDelay: `${i * 0.15}s` }}
                  onClick={() => onNavigate('cocktails')}
                >
                  <div className="relative w-20 h-20 flex-shrink-0 overflow-hidden">
                    <img
                      src={cocktail.image}
                      alt={cocktail.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-midnight/20" />
                  </div>
                  <div className="flex-1 border-b border-white/5 pb-5">
                    <div className="flex items-start justify-between mb-1">
                      <h4 className="font-serif text-lg text-ivory group-hover:text-amber transition-colors">{cocktail.name}</h4>
                      <span className="font-sans text-amber font-semibold text-sm ml-4">${cocktail.price}</span>
                    </div>
                    <p className="font-sans text-ivory/40 text-xs leading-relaxed">{cocktail.description}</p>
                    <span className="inline-block mt-2 text-[9px] font-sans uppercase tracking-widest text-gold/60 border border-gold/20 px-2 py-0.5">
                      {cocktail.spirit}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <Button onClick={() => onNavigate('cocktails')}>
              Explore the Bar <ArrowRight size={16} />
            </Button>
          </div>

          <div className="relative h-[560px] hidden lg:block">
            <div className="absolute top-0 right-0 w-4/5 h-4/5 overflow-hidden">
              <img
                src="https://images.pexels.com/photos/3407777/pexels-photo-3407777.jpeg"
                alt="Signature cocktail"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-br from-transparent to-midnight/60" />
            </div>
            <div className="absolute bottom-0 left-0 w-3/5 h-3/5 overflow-hidden border-4 border-midnight">
              <img
                src="https://images.pexels.com/photos/1304540/pexels-photo-1304540.jpeg"
                alt="Mezcal pour"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute bottom-8 right-8 bg-charcoal border border-gold/30 p-4 max-w-[160px]">
              <p className="font-serif text-3xl text-amber mb-1">40+</p>
              <p className="font-sans text-xs text-ivory/40 uppercase tracking-widest">Signature cocktails</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
