import { useState } from "react";
import { Button } from "../../ui/Button.tsx";
import { Dialog } from "../../ui/Dialog.tsx";

export function About() {
  const [isOpen, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button kind="quiet" title="About Story Shape" onClick={() => setOpen(true)}>
        About
      </Button>
      {isOpen && (
        <Dialog
          title="Story Shape"
          onClose={close}
          actions={<Button onClick={close}>Close</Button>}
        >
          <p>Created by Nardle, built with the help of Claude (Anthropic).</p>
        </Dialog>
      )}
    </>
  );
}
