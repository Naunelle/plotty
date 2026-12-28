import { useSetting } from "../state/useSetting.ts";
import { smartQuotesSetting } from "../storage/settings.ts";

/** Whether typed quotes and dashes become curly quotes and long dashes. */
export const useSmartQuotes = () => useSetting(smartQuotesSetting);
