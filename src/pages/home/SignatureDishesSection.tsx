import { ArrowRight } from 'lucide-react';
import { SectionTitle } from '../../components/ui/SectionTitle';
import { Button } from '../../components/ui/Button';
import { menuItems } from '../../data/menu';
import type { Page } from '../../types';

interface SignatureDishesSectionProps {
  onNavigate: (page: Page) => void;
}

const featured = menuItems.filter(m => m.tags.includes('signature') || m.tags.includes('bestseller')).slice(0, 4);

export function SignatureDishesSection({ onNavigate }: SignatureDishesSectionProps) {
  return (
    <section className="section-pad bg-charcoal relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 80% 50%, rgba(196,106,26,0.06) 0%, transparent 60%)' }} />
      <div className="container-pad relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <SectionTitle
            eyebrow="The Kitchen"
            title="Signature Cuisine"
            subtitle="Each dish is a conversation between tradition and fire."
          />
          <Button variant="ghost" onClick={() => onNavigate('menu')} className="shrink-0 self-start md:self-auto">
            Full Menu <ArrowRight size={16} />
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map((item, i) => (
            <div
              key={item.id}
              className="group card-dark overflow-hidden cursor-pointer"
              style={{ animationDelay: `${i * 0.15}s` }}
              onClick={() => onNavigate('menu')}
            >
              <div className="relative h-52 overflow-hidden">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 to-transparent" />
                {item.tags.includes('signature') && (
                  <div className="absolute top-3 left-3">
                    <span className="font-sans text-[9px] tracking-widest uppercase px-2 py-0.5 bg-amber text-ivory">
                      Signature
                    </span>
                  </div>
                )}
              </div>
              <div className="p-5">
                <h4 className="font-serif text-xl text-ivory mb-2 group-hover:text-amber transition-colors">{item.name}</h4>
                <p className="font-sans text-ivory/40 text-xs leading-relaxed mb-3 line-clamp-2">{item.description}</p>
                <div className="flex items-center justify-between">
                  <span className="font-sans font-semibold text-amber text-sm">${item.price}</span>
                  <div className="flex gap-1">
                    {item.tags.slice(0, 2).map(tag => (
                      <span key={tag} className="text-[9px] font-sans uppercase tracking-widest text-ivory/30 border border-white/10 px-1.5 py-0.5">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
