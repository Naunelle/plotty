/** What a scene is to a thread that runs through it. */
export const ROLE_NAMES = new Map([
  ["setup", "Start"],
  ["step", "Step"],
  ["payoff", "End"],
]);
