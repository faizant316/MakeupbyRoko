import { useState, useEffect, useRef, useCallback } from 'react';
import TestimonialPhone, { threadTimeline } from './TestimonialPhone';
import LeaveReviewForm from './LeaveReviewForm';
import ApprovedReviews from './ApprovedReviews';

// Real texts from Roko's clients, word for word (typos and all), taken from the
// screenshots in public/reviews. Each one plays as the iMessage thread it came
// from; a text too long for one screen is split where the client started a new
// paragraph or sentence. Left out: the paragraph in #4 about her photographer's
// family passing, which isn't about the makeup.
const REVIEWS = [
  {
    name: 'Engagement glam',
    msgs: [
      'Hey love.... I can’t not express how you made me feel on my engagement, I never felt so beautiful before and everyone told me I look like a doll... this is all bc of you!!! I absolutely loved my look and all the girls kept asking who did my makeup... ur work is absolute magic and ur such a sweetheart inside and out. I’m so glad I got dolled up by you and your sister, both of ur work made my night extra special, I can not thank you and ur sister enough.....💕❤️❤️🙏🏻',
      'I’ll send u few clicks wen I get my pics 🙌🏻🙌🏻🙌🏻😭😘',
    ],
  },
  {
    name: 'Wedding week glam',
    msgs: [
      'Hi roko, I just want to say thank you so much for dollying me up. You made my wedding week very special. My favorite part about the wedding was my makeup. Went perfectly with my outfits. Wish I had you for the reception too lol. Words can’t explain how happy I am with your work. Thank you for all the effort you had put in. Your my one and only favorite artist. 😘💖❤️',
    ],
  },
  {
    name: 'Bridal hair & makeup',
    msgs: [
      'I wanted to say thank you both so much for yesterday. Everyone LOVED both my makeup and hair. They said I was a princess. Thank you for making me feel so beautiful on my big day. Seriously, you two are amazing at what you do and I could not believe how gorgeous my hair and makeup were.',
      'Not only that but thank you for just being two amazing human beings. You made me feel so at ease and I appreciate the all the laughs to calm my nerves. You two are the best both inside and out!',
    ],
  },
  {
    name: 'New York bride',
    msgs: [
      'Well hello there love! Omg I miss you girls so much 💕',
      'First of all, I’d like say- you both have officially ruined NY artists for me, my sister and my mom because no one is good enough for us anymore since you and Roko 🤣🤣 Like I don’t know how we get our makeup and hair done now. Everyone else is just ugh lol 😩 Whenever my sis gets married, I hope you know you’ll be back in NY 😬😬😘 Compliments everywhere on our makeup!!',
      'I hope you and Roko are doing well! If you’re ever in NY doing a wedding, please let me know! I’m going to book you guys and find somewhere to go with my face and hair😂',
    ],
  },
  {
    name: 'Bridal glam',
    msgs: [
      'Girrrrllll! The amount of compliments I got on my makeup was overwhelming in the greatest way possible! I got told that I looked like a princess countless amount of times & I knew it was thanks to both you & shak. Im telling you, I had sweat DRIPPING down my face all night & my makeup did not budge. I heavily believe that if I slept in it & woke up the next more it still would’ve been flawless.',
      'You & shak made my getting ready experience one to remember, truly. I had sooo much fun working with you guys. The amount of knowledge you guys have about hair and makeup is unreal!! I would recommend you both to anyone in a heartbeat. Thank you again!! 💗',
    ],
  },
];

const DWELL_MS = 4500; // after a thread has played, before the next one starts
const HOLD_MS = 15000; // someone scrolled or touched the phone: give them time to read

function NavButton({ dir, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir < 0 ? 'Previous text' : 'Next text'}
      className="flex-shrink-0 w-12 h-12 rounded-full grid place-items-center border border-[#E8DDE1] text-[#111] transition-[background-color,border-color,color,transform] duration-200 hover:bg-[#111] hover:border-[#111] hover:text-white active:scale-95"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
        <polyline points={dir < 0 ? '15 18 9 12 15 6' : '9 18 15 12 9 6'} />
      </svg>
    </button>
  );
}

export default function Testimonials() {
  const [active, setActive] = useState(0);
  const [run, setRun] = useState(0); // bumps whenever the current thread should play from the top
  const [onScreen, setOnScreen] = useState(false);
  const [paused, setPaused] = useState(false); // pointer or keyboard focus on the phone
  const holdUntil = useRef(0);
  const phoneRef = useRef(null);

  const step = useCallback((d) => {
    setActive((a) => (a + d + REVIEWS.length) % REVIEWS.length);
    setRun((r) => r + 1);
  }, []);
  const hold = useCallback(() => { holdUntil.current = Date.now() + HOLD_MS; }, []);

  // Play the thread when the phone comes into view, and replay it when you come back.
  useEffect(() => {
    const el = phoneRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      setOnScreen(e.isIntersecting);
      if (e.isIntersecting) setRun((r) => r + 1);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Move on to the next text once this one has played and had time to be read.
  useEffect(() => {
    if (!onScreen || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let id;
    const wait = (ms) => {
      id = setTimeout(() => {
        const left = holdUntil.current - Date.now();
        if (left > 0) wait(left);
        else step(1);
      }, ms);
    };
    wait(threadTimeline(REVIEWS[active].msgs).end + DWELL_MS);
    return () => clearTimeout(id);
  }, [active, run, onScreen, paused, step]);

  const current = REVIEWS[active];

  return (
    <section id="reviews" className="bg-white py-[clamp(4rem,8vw,7rem)] overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-[clamp(1.25rem,5vw,3rem)]">

        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-3">
            <span className="w-6 h-px bg-[#D4A0B0]" />
            <span className="label" style={{ color: '#D4A0B0' }}>Client Love</span>
            <span className="w-6 h-px bg-[#D4A0B0]" />
          </div>
          <h2
            className="font-serif mb-3"
            style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 300, color: '#111', lineHeight: 1.1 }}
          >
            Straight from <em style={{ fontStyle: 'italic', color: '#D4A0B0' }}>Their</em> Texts
          </h2>
          <p className="text-[0.85rem] text-[#6d6460] max-w-[420px] mx-auto leading-[1.7]">
            Real messages from real clients. Nothing speaks louder than love in the inbox.
          </p>

          {/* Social proof strip */}
          <div className="flex items-center justify-center flex-wrap gap-x-3 gap-y-2 mt-5">
            <div className="flex items-center gap-1.5">
              <div className="flex gap-0.5">
                {[1, 2, 3, 4, 5].map(i => (
                  <svg key={i} viewBox="0 0 24 24" fill="#D4A0B0" className="w-3.5 h-3.5">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </div>
              <span className="text-[0.72rem] font-semibold text-[#111]">5.0</span>
            </div>
            <span className="w-1 h-1 rounded-full bg-[#e0d6cf]" />
            <span className="text-[0.72rem] text-[#6d6460]">Loved by brides &amp; clients</span>
            <span className="w-1 h-1 rounded-full bg-[#e0d6cf]" />
            <span className="text-[0.72rem] text-[#6d6460]">Bay Area &amp; beyond</span>
          </div>
        </div>

        {/* The phone with its arrows, then the review form (side by side from md up) */}
        <div className="grid md:grid-cols-2 gap-10 md:gap-12 items-center">

          <div
            className="flex flex-col items-center"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            <div ref={phoneRef} className="w-full">
              <TestimonialPhone review={current} run={run} onSwipe={step} onHold={hold} />
            </div>

            <div className="mt-8 w-full max-w-[340px] flex items-center justify-between gap-4">
              <NavButton dir={-1} onClick={() => step(-1)} />
              <p className="min-w-0 text-center leading-tight">
                <span className="block text-[1.05rem] text-[#111]">{current.name}</span>
                <span className="block mt-1.5 text-[0.65rem] font-semibold tracking-[0.12em] uppercase text-[#b5a99a]">
                  Text {active + 1} of {REVIEWS.length}
                </span>
              </p>
              <NavButton dir={1} onClick={() => step(1)} />
            </div>
          </div>

          {/* Leave a Review */}
          <div className="relative z-10 bg-white rounded-xl p-6 md:p-8 border border-[#EDD8E0]/60 shadow-[0_8px_40px_rgba(212,160,176,0.12),_0_1px_6px_rgba(0,0,0,0.04)]">
            <div className="mb-5 md:mb-6">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[#D4A0B0] text-sm">✦</span>
                <span className="text-[0.65rem] font-semibold tracking-[0.14em] uppercase text-[#8A4A63]">Share Your Experience</span>
              </div>
              <h3 className="font-serif text-[1.3rem] md:text-[1.5rem] text-[#111]" style={{ fontWeight: 300 }}>
                Leave a <em style={{ fontStyle: 'italic', color: '#D4A0B0' }}>Review</em>
              </h3>
              <p className="hidden md:block text-[0.8rem] text-[#999] mt-1 leading-relaxed">
                Had a great experience? I'd love to hear from you!
              </p>
            </div>
            <LeaveReviewForm />
          </div>
        </div>

        {/* Approved reviews wall — fed by the form above, once moderated */}
        <ApprovedReviews />

        {/* Instagram CTA */}
        <div className="text-center mt-10">
          <a
            href="https://www.instagram.com/makeupbyroko_/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-[0.7rem] font-medium tracking-[0.08em] uppercase text-[#999] hover:text-[#D4A0B0] transition-colors"
          >
            See more reviews on Instagram
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-3.5 h-3.5">
              <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
