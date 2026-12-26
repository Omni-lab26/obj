import { BUFFETT, BUFFETT3, BUFFETT4, BUFFETT5, ENYASU, LOAN, SCENEDEMO } from "./episode";
import { BUFFETT_PACING } from "./buffett.pacing";
import { BUFFETT_SHOTS } from "./buffett.shots";
import { BUFFETT3_PACING } from "./buffett3.pacing";
import { BUFFETT3_SHOTS } from "./buffett3.shots";
import { BUFFETT4_PACING } from "./buffett4.pacing";
import { BUFFETT4_SHOTS } from "./buffett4.shots";
import { BUFFETT5_PACING } from "./buffett5.pacing";
import { BUFFETT5_SHOTS } from "./buffett5.shots";
import { SCENEDEMO_PACING } from "./scenedemo.pacing";
import { SCENEDEMO_SHOTS } from "./scenedemo.shots";
import { LOAN_PACING } from "./loan.pacing";
import { LOAN_SHOTS } from "./loan.shots";
import { ENYASU_PACING } from "./enyasu.pacing";
import { ENYASU_SHOTS } from "./enyasu.shots";
import { PACING as DENKIDAI_PACING } from "./pacing";
import { Shot, SHOTS as DENKIDAI_SHOTS } from "./shots";

/** The shot list and pause table of the episode being built. */
export const SHOTS: Shot[] = BUFFETT5
  ? BUFFETT5_SHOTS
  : BUFFETT4
  ? BUFFETT4_SHOTS
  : BUFFETT3
  ? BUFFETT3_SHOTS
  : BUFFETT
  ? BUFFETT_SHOTS
  : SCENEDEMO
    ? SCENEDEMO_SHOTS
    : LOAN
    ? LOAN_SHOTS
    : ENYASU
      ? ENYASU_SHOTS
      : DENKIDAI_SHOTS;
export const PACING: Record<string, { before?: number; after?: number }> =
  BUFFETT5
    ? BUFFETT5_PACING
    : BUFFETT4
    ? BUFFETT4_PACING
    : BUFFETT3
    ? BUFFETT3_PACING
    : BUFFETT
    ? BUFFETT_PACING
    : SCENEDEMO
      ? SCENEDEMO_PACING
      : LOAN
      ? LOAN_PACING
      : ENYASU
        ? ENYASU_PACING
        : DENKIDAI_PACING;
