import { smartText } from "../model/smartText.ts";
import { useSetting } from "../state/useSetting.ts";
import { smartQuotesSetting } from "../storage/settings.ts";
import type { TypingRule } from "./usePage.ts";

const asTyped: TypingRule = () => null;

/** Whether typed quotes and dashes become curly quotes and long dashes. */
export function useSmartQuotes() {
  const [isOn, setOn] = useSetting(smartQuotesSetting);
  return { isOn, toggle: () => setOn(!isOn), onType: isOn ? smartText : asTyped };
}

export type SmartQuotes = ReturnType<typeof useSmartQuotes>;
