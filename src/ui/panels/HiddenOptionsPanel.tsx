import { PARAMS, type ParamDef, type PresetParamId } from '../../midi/map';
import type { WorkingState } from '../../model/state';
import { HIDDEN_OPTIONS_ID } from '../domIds';
import { Knob } from '../Knob';
import { Toggle3 } from '../Toggle3';

// Until the Hidden Options grid lands (SPEC.md §5.5), the Hidden Options are listed in MIDI map order.

type Props = { state: WorkingState; setParam(id: PresetParamId, value: number): void };

const HIDDEN = (Object.values(PARAMS) as ParamDef[]).filter((p) => p.group === 'hidden') as (ParamDef & { id: PresetParamId })[];

/**
 * The settings reached on the pedal by holding both footswitches (SPEC.md §3.5), with Ramp Speed: over MIDI it is its own
 * control, grouped with them as in the MIDI map (SPEC.md §4.3).
 */
export function HiddenOptionsPanel({ state, setParam }: Props) {
  return (
    <section id={HIDDEN_OPTIONS_ID} className="card hidden-options-card" aria-labelledby="hidden-options-heading">
      <h2 id="hidden-options-heading" className="card-title">
        Hidden Options
      </h2>
      <div className="hidden-options-controls">
        {HIDDEN.map((param) => {
          const onChange = (v: number) => setParam(param.id, v);
          return param.kind === 'continuous' ? (
            <Knob key={param.id} param={param} value={state[param.id]} size="small" onChange={onChange} />
          ) : (
            <Toggle3
              key={param.id}
              param={param}
              value={state[param.id]}
              variant="segmented"
              size="small"
              showLegend
              onChange={onChange}
            />
          );
        })}
      </div>
    </section>
  );
}
