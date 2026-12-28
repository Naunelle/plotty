const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);

/** The key that goes with a shortcut on this computer. */
export const MOD_NAME = isMac ? "Cmd" : "Ctrl";
