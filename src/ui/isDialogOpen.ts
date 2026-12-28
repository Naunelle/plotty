/** Whether a dialog covers the page. Keys belong to the dialog then, and not to what is behind it. */
export const isDialogOpen = (): boolean => document.querySelector("dialog:modal") !== null;
