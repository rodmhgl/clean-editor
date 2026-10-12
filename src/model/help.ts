import { PARAMS, type ParamDef, type ParamId } from '../midi/map';
import { valueOf, type EditorState } from './core';

// What the help shows for a control (SPEC.md §5.10): its name, CC, current value and meaning, and a
// plain-language description.

export type ControlHelp = {
  name: string;
  cc: number;
  /** The raw value the editor holds. */
  value: number;
  /** What that value means, e.g. "41%", "Noon +6", "Shifty", "On". */
  meaning: string;
  description: string;
};

const percent = (param: ParamDef, value: number) => `${Math.round(((value - param.min) / (param.max - param.min)) * 100)}%`;

function meaningOf(param: ParamDef, value: number): string {
  if (param.kind === 'continuous') {
    if (param.detent !== undefined) {
      const offset = value - param.detent;
      return offset === 0 ? 'Noon' : `Noon ${offset > 0 ? '+' : '−'}${Math.abs(offset)}`;
    }
    return percent(param, value);
  }
  return param.values?.find((v) => v.value === value)?.label ?? String(value);
}

/** Help for a control, read against the editor's current state. */
export function describeControl(id: ParamId, state: EditorState): ControlHelp {
  const param: ParamDef = PARAMS[id];
  const value = valueOf(state, id);
  return { name: param.label, cc: param.cc, value, meaning: meaningOf(param, value), description: param.help };
}
