/**
 * The bars of the browser above and below the page. Safari tints them with the page background, other
 * browsers with theme-color. They follow the section on the canvas, and the menu as long as it is open.
 * Inline and important, because dark mode extensions repaint the background from the stylesheet.
 */
let section = "";
let menu = "";
let given: string | undefined;

const paint = () => {
  const colour = menu || section;
  for (const e of [document.documentElement, document.body]) {
    if (colour) e.style.setProperty("background-color", colour, "important");
    else e.style.removeProperty("background-color");
  }
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) return;
  given ??= meta.content;
  meta.content = colour || given;
};

/** Both take a CSS colour, or "" to let go of the bars again. */
export const tintSection = (colour: string) => {
  if (colour === section) return;
  section = colour;
  paint();
};
export const tintMenu = (colour: string) => {
  menu = colour;
  paint();
};
