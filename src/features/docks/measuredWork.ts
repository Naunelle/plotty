/** Keeps --work-top at where the view starts on the page, for the height of what is beside it. */
export function measuredWork(work: HTMLElement | null) {
  if (!work) return;
  const observer = new ResizeObserver(() => {
    document.documentElement.style.setProperty("--work-top", `${work.offsetTop}px`);
  });
  observer.observe(work);
  observer.observe(document.body);
  return () => observer.disconnect();
}
