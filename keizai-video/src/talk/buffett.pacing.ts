// Pauses for the "buffett" episode, in seconds before / after a line.
// Empty until the script's ids settle: timeline.ts stops on a pause for a line that does not exist.
export const BUFFETT_PACING: Record<
  string,
  { before?: number; after?: number }
> = {};
