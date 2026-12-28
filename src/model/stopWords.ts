/** Words that are not names, even with a capital letter. */
export const STOP_WORDS = new Set(
  `
  the a an and but so she he it they then when as if in on at of to i we you his her
  their this that there what why how who after before while with for not no yes oh
  now just one all my me our your its them him us or by from is was
  `
    .trim()
    .split(/\s+/),
);
