import { PARAMS, type ParamDef, type PresetParamId } from '../../midi/map';
import type { WorkingState } from '../../model/state';
import { HIDDEN_OPTIONS_ID } from '../domIds';
import { Footswitch } from '../Footswitch';
import { Knob } from '../Knob';
import { Toggle3 } from '../Toggle3';

// Temporary: until the real panels land (SPEC.md §5.4, §5.5), every Preset control is generated from the MIDI map.
// Dips and Performance Controls have their own panels.

type Props = { state: WorkingState; setParam(id: PresetParamId, value: number): void };

type Section = { group: ParamDef['group']; title: string; id?: string };

const SECTIONS: Section[] = [
  { group: 'knob', title: 'Knobs' },
  { group: 'toggle', title: 'Toggles' },
  { group: 'footswitch', title: 'Footswitches' },
  { group: 'hidden', title: 'Hidden Options', id: HIDDEN_OPTIONS_ID },
];

const paramsIn = (group: ParamDef['group']) =>
  (Object.values(PARAMS) as ParamDef[]).filter((p) => p.group === group) as (ParamDef & { id: PresetParamId })[];

function Control({ param, state, setParam }: Props & { param: ParamDef & { id: PresetParamId } }) {
  const value = state[param.id];
  const onChange = (v: number) => setParam(param.id, v);
  if (param.kind === 'continuous') return <Knob param={param} value={value} size="small" onChange={onChange} />;
  if (param.group === 'footswitch') return <Footswitch param={param} value={value} onChange={onChange} />;
  return <Toggle3 param={param} value={value} variant="segmented" size="small" showLegend onChange={onChange} />;
}

/** Every Preset control but the dips, group by group as the MIDI map lists them. */
export function MapPanel({ state, setParam }: Props) {
  return (
    <div className="map-panel">
      {SECTIONS.map(({ group, title, id }) => {
        const headingId = `map-${group}-heading`;
        return (
          <section key={group} id={id} className="card map-section" aria-labelledby={headingId}>
            <h2 id={headingId} className="card-title">
              {title}
            </h2>
            <div className="map-controls">
              {paramsIn(group).map((p) => (
                <Control key={p.id} param={p} state={state} setParam={setParam} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
