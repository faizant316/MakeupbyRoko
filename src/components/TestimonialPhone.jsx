import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import s from './TestimonialPhone.module.css';

// How a thread plays out: each text "arrives" after a typing bubble, like a live
// chat. A text stays the newest for long enough to start reading it before the
// next one starts typing.
const FIRST_MS = 350;
const TYPING_MS = 1000;
const readMs = (text) => Math.min(2800, 700 + text.length * 8);

/** When each text of a thread lands, and when the whole thread has played. */
export function threadTimeline(msgs) {
  const at = [];
  let t = FIRST_MS;
  msgs.forEach((m, j) => {
    if (j) t += readMs(msgs[j - 1]) + TYPING_MS;
    at.push(t);
  });
  return { at, end: t + readMs(msgs[msgs.length - 1]) };
}

// Layout effect on the client so a new thread is cleared before it paints;
// plain effect on the server, where layout effects don't run.
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const PERSON = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="9" r="4.6" />
    <path d="M2.8 24c.9-5.2 4.6-8.4 9.2-8.4s8.3 3.2 9.2 8.4z" />
  </svg>
);

/**
 * A client's real text, shown as an iMessage thread on an iPhone.
 * `run` replays the thread from the top each time it changes; at 0 the thread
 * waits (on the server it renders in full, so the words are in the HTML).
 */
export default function TestimonialPhone({ review, run, onSwipe, onHold }) {
  const { name, msgs } = review;
  const [shown, setShown] = useState(msgs.length);
  const [typing, setTyping] = useState(false);
  const threadRef = useRef(null);
  const touch = useRef(null);
  const userScrolled = useRef(false);

  // Play the thread: hide it until it's on screen, then text by text.
  useIsoLayoutEffect(() => {
    userScrolled.current = false;
    setTyping(false);
    if (reducedMotion()) { setShown(msgs.length); return; }
    setShown(0);
    if (!run) return;
    const ids = [];
    threadTimeline(msgs).at.forEach((t, j) => {
      if (j) ids.push(setTimeout(() => setTyping(true), t - TYPING_MS));
      ids.push(setTimeout(() => { setTyping(false); setShown(j + 1); }, t));
    });
    return () => ids.forEach(clearTimeout);
  }, [msgs, run]);

  // Keep the newest text in view. A text taller than the screen lines up at its
  // first line; a short one sits at the bottom, like iMessage. Leaves the thread
  // alone once someone scrolls it themselves.
  useEffect(() => {
    const el = threadRef.current;
    if (!el || userScrolled.current) return;
    const newest = el.lastElementChild;
    if (!newest || shown === 0) { el.scrollTop = 0; return; }
    const max = el.scrollHeight - el.clientHeight;
    const top = Math.max(0, Math.min(newest.offsetTop - el.clientWidth * 0.04, max));
    el.scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [shown, typing]);

  const held = () => { userScrolled.current = true; onHold?.(); };
  const onTouchStart = (e) => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
  const onTouchEnd = (e) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) onSwipe?.(dx < 0 ? 1 : -1);
    else if (Math.abs(dy) > 10) held();
  };

  const last = msgs.length - 1;

  return (
    <div className={s.phone}>
      <div className={s.glow} />
      <div className={s.shade} />

      <div className={`${s.body} phone-float`}>
        <div
          className={s.screen}
          role="group"
          aria-label={`Text from a client: ${name}`}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <div className={s.status} aria-hidden="true">
            <span>9:41</span>
            <span className={s.icons}>
              <svg viewBox="0 0 18 12"><rect y="8" width="3" height="4" rx=".8" /><rect x="5" y="5.5" width="3" height="6.5" rx=".8" /><rect x="10" y="3" width="3" height="9" rx=".8" /><rect x="15" width="3" height="12" rx=".8" /></svg>
              <svg viewBox="0 0 16 12"><path d="M8 11.4 5.5 8.8a3.5 3.5 0 0 1 5 0zM3.2 6.5a6.8 6.8 0 0 1 9.6 0l-1.5 1.6a4.6 4.6 0 0 0-6.6 0zM.9 4.1a10 10 0 0 1 14.2 0l-1.5 1.6a7.9 7.9 0 0 0-11.2 0z" /></svg>
              <svg viewBox="0 0 27 12"><rect x=".5" y=".5" width="23" height="11" rx="3.3" fill="none" stroke="#000" strokeOpacity=".4" /><rect x="2" y="2" width="19" height="8" rx="2" /><path d="M25 4.2v3.6a2 2 0 0 0 0-3.6z" fillOpacity=".4" /></svg>
            </span>
          </div>

          <div className={s.head} aria-hidden="true">
            <svg className={s.back} viewBox="0 0 24 24"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span className={s.avatar}>{PERSON}</span>
            <span className={s.name}>{name}</span>
          </div>

          <div
            ref={threadRef}
            className={s.thread}
            data-lenis-prevent
            onWheel={held}
          >
            <p className={s.day}><b>iMessage</b>Today</p>
            {msgs.slice(0, shown).map((text, j) => (
              <p
                key={j}
                className={[s.msg, j === shown - 1 && s.tail, j === last && s.hearted].filter(Boolean).join(' ')}
              >
                {text}
                {j === last && (
                  <span className={s.tap} aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M12 20.6s-8-4.8-8-10.6A4.4 4.4 0 0 1 12 7.4 4.4 4.4 0 0 1 20 10c0 5.8-8 10.6-8 10.6z" fill="currentColor" /></svg>
                  </span>
                )}
              </p>
            ))}
            {typing && (
              <div className={s.typing} aria-hidden="true"><span /><span /><span /></div>
            )}
          </div>

          <div className={s.input} aria-hidden="true">
            <span className={s.plus}>+</span>
            <span className={s.field}>iMessage</span>
          </div>
        </div>

        <img
          src="/iphone-frame.webp"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className={s.frame}
          draggable={false}
        />
      </div>
    </div>
  );
}
