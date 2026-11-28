import { ENYASU, LOAN } from "./episode";
import { LOAN_PACING } from "./loan.pacing";
import { LOAN_SHOTS } from "./loan.shots";
import { ENYASU_PACING } from "./enyasu.pacing";
import { ENYASU_SHOTS } from "./enyasu.shots";
import { PACING as DENKIDAI_PACING } from "./pacing";
import { Shot, SHOTS as DENKIDAI_SHOTS } from "./shots";

/** The shot list and pause table of the episode being built. */
export const SHOTS: Shot[] = LOAN ? LOAN_SHOTS : ENYASU ? ENYASU_SHOTS : DENKIDAI_SHOTS;
export const PACING: Record<string, { before?: number; after?: number }> =
  LOAN ? LOAN_PACING : ENYASU ? ENYASU_PACING : DENKIDAI_PACING;
