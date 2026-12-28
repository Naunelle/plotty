import type { TabPrefs } from "../../model/types.ts";
import { Button } from "../../ui/Button.tsx";
import { usePopup } from "../../ui/usePopup.ts";
import styles from "./Header.module.css";

interface ViewTabsProps {
  tabs: TabPrefs;
  current: string;
  onOpen: (view: string) => void;
}

/** The open view always has a tab, even if the writer hid it. */
export function ViewTabs({ tabs, current, onOpen }: ViewTabsProps) {
  const isHidden = (view: string) => tabs.hidden.includes(view) && view !== current;
  const hidden = tabs.order.filter(isHidden);
  return (
    <>
      {tabs.order
        .filter((view) => !isHidden(view))
        .map((view) => (
          <button
            key={view}
            type="button"
            className={styles.tab}
            aria-current={view === current ? "page" : undefined}
            onClick={() => onOpen(view)}
          >
            {view}
          </button>
        ))}
      {hidden.length > 0 && <MoreViews views={hidden} onOpen={onOpen} />}
    </>
  );
}

function MoreViews({ views, onOpen }: { views: string[]; onOpen: (view: string) => void }) {
  const popup = usePopup<HTMLSpanElement>();
  return (
    <span ref={popup.ref} className={`${styles.group} ${styles.more}`}>
      <Button kind="bar" aria-expanded={popup.isOpen} title="Hidden tabs" onClick={popup.toggle}>
        More ▾
      </Button>
      {popup.isOpen && (
        <ul className={styles.menu}>
          {views.map((view) => (
            <li key={view}>
              <button
                type="button"
                onClick={() => {
                  onOpen(view);
                  popup.close();
                }}
              >
                {view}
              </button>
            </li>
          ))}
        </ul>
      )}
    </span>
  );
}
