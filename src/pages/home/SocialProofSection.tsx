import { Star } from 'lucide-react';

const stats = [
  { value: '4.9', label: 'Google Rating', sub: 'Based on 840+ reviews' },
  { value: '3,200+', label: 'Happy Guests', sub: 'And counting' },
  { value: '1,100+', label: 'Circle Members', sub: 'VIP community' },
  { value: '2', label: 'Premium Locations', sub: 'Downtown & Waterfront' },
];

const testimonials = [
  {
    text: 'An evening that redefined what Mexican dining can be. The mole negro wagyu was transcendent.',
    author: 'Sophia L.',
    occasion: 'Anniversary Dinner',
  },
  {
    text: "The cocktail bar alone is worth the visit. La Bruja Verde is the best drink I've had in this city.",
    author: 'Marcus R.',
    occasion: 'Date Night',
  },
  {
    text: 'We hosted our entire team here for a corporate dinner. The private dining room, the service, the food — flawless.',
    author: 'Elena W.',
    occasion: 'Corporate Event',
  },
];

const gallery = [
  'https://images.pexels.com/photos/1267320/pexels-photo-1267320.jpeg',
  'https://images.pexels.com/photos/3407777/pexels-photo-3407777.jpeg',
  'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg',
  'https://images.pexels.com/photos/675951/pexels-photo-675951.jpeg',
  'https://images.pexels.com/photos/566566/pexels-photo-566566.jpeg',
  'https://images.pexels.com/photos/1304540/pexels-photo-1304540.jpeg',
];

export function SocialProofSection() {
  return (
    <section className="section-pad bg-charcoal">
      <div className="container-pad">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-20">
          {stats.map((stat, i) => (
            <div key={i} className="text-center">
              <p className="font-serif text-5xl md:text-6xl text-amber mb-2">{stat.value}</p>
              <p className="font-sans font-semibold text-ivory text-sm mb-1">{stat.label}</p>
              <p className="font-sans text-ivory/30 text-xs">{stat.sub}</p>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {testimonials.map((t, i) => (
            <div key={i} className="bg-midnight border border-white/5 p-7">
              <div className="flex gap-0.5 mb-5">
                {Array.from({ length: 5 }).map((_, j) => (
                  <Star key={j} size={14} className="text-amber fill-amber" />
                ))}
              </div>
              <p className="font-serif text-xl text-ivory/80 italic leading-relaxed mb-6">
                "{t.text}"
              </p>
              <div>
                <p className="font-sans font-semibold text-ivory text-sm">{t.author}</p>
                <p className="font-sans text-ivory/30 text-xs">{t.occasion}</p>
              </div>
            </div>
          ))}
        </div>

        <div>
          <p className="text-xs tracking-[0.3em] uppercase text-gold font-sans font-medium text-center mb-6">From Our Guests</p>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
            {gallery.map((img, i) => (
              <div key={i} className="aspect-square overflow-hidden">
                <img
                  src={img}
                  alt={`Guest moment ${i + 1}`}
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
