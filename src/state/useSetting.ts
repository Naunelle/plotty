import { useState } from "react";
import type { Setting } from "../storage/settings.ts";

/** Like useState, but remembered on this device. */
export function useSetting<T>(setting: Setting<T>): [T, (value: T) => void] {
  const [value, setValue] = useState(() => setting.load());
  const save = (next: T) => {
    setValue(next);
    setting.save(next);
  };
  return [value, save];
}
