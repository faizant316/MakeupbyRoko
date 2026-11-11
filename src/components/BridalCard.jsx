import { bestFor, cardFacts, ctaLabel, placeLine } from '@/lib/serviceCopy';
import { photoFocus } from '@/lib/photoFocus';
import ServiceSpecs from './ServiceSpecs';
import CtaArrow from './CtaArrow';

// Luxury and Full Day are now the same size on desktop, so the aura is what
// marks the default rather than the layout. Full Day had its own red/gold aura
// back when it sat on a separate row; side by side, two differently coloured
// 24px blurs breathing at each other across a 20px gutter read as noise, and a
// second glow would have cancelled out the only signal saying which package
// most brides want.
const AURA_CLASSES = ['bridal-aura', '', ''];
const LABELS = ['Most Brides', 'Premium Package', 'Trial Package'];

// Resting + hover elevation. A tight contact shadow layered over a soft ambient
// one reads as real depth; the hover state lifts the card and deepens both.
const CARD_CLASS =
  'group relative bg-white rounded-[var(--radius-lg)] overflow-hidden border border-[#f1e7e2] shadow-[0_1px_2px_rgba(31,20,25,0.04),0_10px_34px_rgba(31,20,25,0.07)] transition-all duration-300 ease-out lg:hover:shadow-[0_3px_10px_rgba(31,20,25,0.07),0_28px_60px_rgba(31,20,25,0.15)] active:scale-[0.985] flex flex-col h-full';

export default function BridalCard({ svc, idx, onSelect, onViewDetail }) {
  const remaining = svc.includes.length - 3;
  const place = placeLine(svc);
  const facts = cardFacts(svc);

  return (
    <div
      className={`service-card h-full relative z-0 cursor-pointer transition-transform duration-300 ease-out lg:hover:-translate-y-1.5 ${AURA_CLASSES[idx] || ''}`}
      onClick={(e) => onViewDetail && onViewDetail(svc, e)}
      style={{ touchAction: 'manipulation' }}
    >
      <div className={CARD_CLASS}>
        {/* Photo. Wider crop on desktop, where these sit two to a row rather
            than three and a 4:3 would run tall enough to push the CTA under
            the fold. */}
        <div className="aspect-[16/9] lg:aspect-[16/10] overflow-hidden bg-[#f5f5f5] flex-shrink-0 relative">
          <img src={svc.photo} alt={svc.title} loading="lazy" decoding="async"
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
            style={{ objectPosition: photoFocus(svc.photo) }} />
          {svc.photos?.length > 1 && (
            <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-full"
              style={{ background: 'rgba(0,0,0,0.55)' }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" width={11} height={11}>
                <rect x="3" y="8" width="18" height="13" rx="2"/><path d="M16 8V6a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/><circle cx="12" cy="14" r="2"/>
              </svg>
              <span style={{ fontSize: '0.6rem', color: '#fff', letterSpacing: '0.06em' }}>{svc.photos.length} photos</span>
            </div>
          )}
        </div>
        {/* Content */}
        <div className="flex flex-col justify-between p-6 lg:p-7 flex-1">
          <div>
            {/* Which package this is, in the page's own section-header eyebrow
                treatment (rule + bold uppercase). Now that the two wedding-day
                cards are the same size, this label is doing real work rather
                than decorating: it is most of what says Luxury is the default
                and Full Day is the exception, so it is heavier and darker than
                the old .label pink, which was too faint to carry that. */}
            <div className="flex items-center gap-2 mb-2.5">
              <span className="h-px w-5 bg-[#C4849A] flex-shrink-0" />
              <span className="text-[0.7rem] font-bold uppercase tracking-[0.16em] text-[#C4849A]">
                {LABELS[idx] || 'Bridal Service'}
              </span>
            </div>
            <h3 className="font-serif text-[1.5rem] lg:text-[1.7rem] font-normal text-[#111] leading-tight mb-2">{svc.title}</h3>

            {/* Who it's for, in one line. The three bridal options are the hardest
                choice on the page; this is the answer BridalComparison used to be
                the only place to find. It reads ahead of the numbers now, so the
                card answers "is this me?" before "what does it cost?". */}
            {bestFor(svc) && (
              <p className="text-[0.82rem] text-[#8a7f79] leading-[1.5] mb-4">
                {bestFor(svc)}
              </p>
            )}

            {/* How far away this package is for, and the whole reason the two
                cards sit side by side: it is the single question that decides
                between them.

                The value on its own ("Within an hour of Mountain House, CA")
                is a fragment with no subject. It states a property of the
                package, but the bride is trying to answer a question about
                herself, and nothing on the card asked it, so she has to supply
                the question before the answer means anything (reported
                2026-09-05: "it's not clear that if you're getting ready over an
                hour away, choose this one"). The GETTING READY label is that
                question, in two words, read before the value rather than after.

                Framed like a ServiceSpecs cell on purpose: same label size,
                weight, tracking and colour, same hairline rule. A first pass
                put this in a tinted pink band, which is the exact thing
                ServiceSpecs already tried and rejected for dropping a coloured
                panel into an otherwise white, hairline-ruled page, and on the
                Luxury card it sat inside the pink aura and muddied. */}
            {place && (
              <div className="mb-4 pt-4" style={{ borderTop: '1px solid #f0ebe6' }}>
                <span
                  className="block mb-1.5"
                  style={{
                    fontFamily: 'var(--font-sans)', fontSize: '0.58rem', fontWeight: 600,
                    letterSpacing: '0.12em', textTransform: 'uppercase', color: '#a89f99',
                  }}
                >
                  {place.label}
                </span>
                <div className="flex items-start gap-2">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#C4849A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                    className="w-[15px] h-[15px] flex-shrink-0 mt-[2px]">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span className="text-[0.86rem] font-semibold leading-[1.35] text-[#6B4055] text-balance">
                    {place.value}
                  </span>
                </div>
              </div>
            )}

            <div className="mb-4">
              <ServiceSpecs svc={svc} />
            </div>

            {/* The facts that decide between packages, as chips.
                Loud enough to read at a glance, which the old grey one-line
                summary was not (Roko, 2026-09-09). It also stopped being an
                ingredient list: "lashes, Zoom call, long-wear finish" is true of
                nearly every package here, so it never helped anyone choose.
                See cardFacts() in serviceCopy for what replaced it.

                Shown at every width. This is the part a bride actually chooses
                with, so on a phone it is the last thing to cut, not the first. */}
            {facts.length > 0 && (
              <ul className="flex flex-wrap gap-1.5 mb-4">
                {facts.map((f) => (
                  <li
                    key={f}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[0.72rem] font-medium leading-none"
                    style={{ background: 'rgba(196,132,154,0.09)', color: '#8A5468' }}
                  >
                    <span className="w-[3px] h-[3px] rounded-full flex-shrink-0" style={{ background: '#C4849A' }} aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
            )}

            {/* The full includes list stays on desktop, under the chips, where
                there is room for both. On a phone the chips are the whole
                summary and the rest is one tap away in the detail sheet, which
                the card body already opens.
                Policy fine print (travel fee, Full Day requirements) lives in
                that sheet too — on the card it was pushing the CTA down. */}
            {!svc.includes?.length ? (
              <div className="mb-4 text-[0.8rem] text-[#D4A0B0] font-medium">
                See what's included →
              </div>
            ) : (
              <ul className="hidden lg:flex flex-col gap-1.5 mb-4">
                {svc.includes.slice(0, 3).map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[0.84rem] text-[#6d6460] leading-[1.45]">
                    <span className="text-[#D4A0B0] mt-px flex-shrink-0">✦</span>
                    {/* Some service records write these as full sentences rather
                        than short bullets (the trial's do). Two lines keeps a
                        wordy one from stretching the card past its neighbour. */}
                    <span className="line-clamp-2">{item}</span>
                  </li>
                ))}
                {remaining > 0 && (
                  <li className="text-[0.76rem] text-[#D4A0B0] pl-4">+{remaining} more</li>
                )}
              </ul>
            )}
          </div>

          {/* Two explicit targets at every width: Details opens the sheet, the
              black button starts the booking. Tapping the card body opens the
              sheet too, but a visible Details button is what tells a first-time
              reader the sheet exists at all. */}
          <div className="flex items-stretch gap-2.5">
            <button
              onClick={(e) => { e.stopPropagation(); onViewDetail && onViewDetail(svc, e); }}
              type="button"
              className="flex-shrink-0 px-5 py-4 lg:py-3.5 text-[0.79rem] tracking-[0.02em] text-[#7a7068] bg-transparent border border-[#e6dcd7] rounded-[var(--radius)] hover:border-[#111] hover:text-[#111] active:scale-[0.97] transition-all"
              style={{ touchAction: 'manipulation' }}
            >
              Details
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onSelect(svc); }}
              type="button"
              className="flex-1 inline-flex items-center justify-center gap-2 py-4 lg:py-3.5 bg-[#111] text-white text-[0.79rem] font-medium tracking-[0.08em] uppercase rounded-[var(--radius)] hover:bg-[#222] active:scale-[0.97] active:bg-[#333] transition-all"
              style={{ touchAction: 'manipulation' }}
            >
              {ctaLabel(svc)}
              <CtaArrow />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
