/* The places outside the board where an idea can be dropped. */

/** Goes on the element that is such a place. */
export const dropProps = (place: string, over: string | null) => ({
  "data-idea-drop": place,
  "data-over": over === place,
});

export const PARKED = "parked";
export const NEW_SCENE = "new";

const SCENE = "scene:";
export const scenePlace = (id: string) => SCENE + id;
export const sceneIn = (place: string) => place.slice(SCENE.length);

/** The place under the pointer. What lies over it hides it. */
export const placeAt = (x: number, y: number): string | null =>
  document.elementFromPoint(x, y)?.closest("[data-idea-drop]")?.getAttribute("data-idea-drop") ??
  null;
