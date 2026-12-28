/** Keeps --header-height as tall as the page's header, for what sticks below it. */
export function measuredHeader(header: HTMLElement | null) {
  if (!header) return;
  const observer = new ResizeObserver(() => {
    document.documentElement.style.setProperty("--header-height", `${header.offsetHeight}px`);
  });
  observer.observe(header);
  return () => observer.disconnect();
}
