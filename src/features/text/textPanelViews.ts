/** Text is a page for writing itself, and Ideas has no scenes. */
const WITHOUT = ["Text", "Ideas"];

/** Whether the text of a scene can be opened beside this view. */
export const takesTextPanel = (view: string) => !WITHOUT.includes(view);
