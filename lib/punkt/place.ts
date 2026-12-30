/**
 * The sections are taller while a scene runs, and lower on a phone on its side. So before that changes, "reading"
 * notes which block is in the window and how far into it the visitor is, and "backTo" returns there: after a link
 * to /#ablauf, for somebody who has scrolled on while the scene was loading, and when a phone is turned.
 * It stands in a file of its own because components/Stage.tsx needs it before PixiJS is loaded.
 */
export type Place = { at: HTMLElement; share: number };

export const reading = (blocks: HTMLElement[]): Place => {
  const at = blocks.filter((e) => e.getBoundingClientRect().top < innerHeight / 2).at(-1) ?? blocks[0];
  const r = at.getBoundingClientRect();
  return { at, share: -r.top / r.height };
};
export const backTo = ({ at, share }: Place) => {
  const r = at.getBoundingClientRect();
  window.scrollBy(0, r.top + share * r.height);
};
