// Where to crop each service cover photo so the face sits in the frame.
//
// Every cover is a tall portrait (2:3 or 3:4) shown in a wide box: 16:9 on the
// bridal cards, 4:3 on the row cards, a 40vh strip at the top of the phone
// detail sheet. A box that shape only has room for about the top-to-bottom of a
// face, so one shared rule ("top", "35% down") always cut someone off: the
// Luxury, Full Day and Photoshoot chins were all below the frame on a phone
// (reported 2026-11-11). Each photo has its face in a different place, so each
// one gets its own vertical position, tuned by eye at 360, 390 and 430 wide.
//
// Keyed by file name, not service title, on purpose. When Roko uploads a new
// cover in admin it gets a new name and falls back to DEFAULT, instead of
// inheriting a crop that was tuned for a different picture. A new photo whose
// face gets cut needs one line here.
//
// Only the vertical value matters: these photos are narrower than every box
// they sit in, so they always fill the width and the left/right edges never
// crop.
const FOCUS = {
  'luxury-bridal-1781236535965': '50% 12%',
  'full-day-service': '50% 12%',
  'bridal-trial': '50% 24%',
  'nonbridal-1781236714466': '50% 20%',
  'photoshoot-1781236713189': '50% 32%',
};

const DEFAULT = '50% 25%';

/** CSS object-position for a service cover photo URL. */
export function photoFocus(src) {
  if (!src) return DEFAULT;
  const stem = src.split(/[?#]/)[0].split('/').pop().replace(/\.[a-z0-9]+$/i, '');
  return FOCUS[stem] || DEFAULT;
}
