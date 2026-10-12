import { describe, expect, it } from 'vitest';
import { PARAMS, type ParamId } from '../midi/map';
import { initialEditorState, type EditorState } from './core';
import { describeControl } from './help';

function withWorking(working: Partial<EditorState['working']>): EditorState {
  const state = initialEditorState();
  return { ...state, working: { ...state.working, ...working } };
}

describe('describeControl', () => {
  it('gives a knob its name, CC, current value as a percentage and description', () => {
    expect(describeControl('dynamics', withWorking({ dynamics: 127 }))).toEqual({
      name: 'Dynamics',
      cc: 14,
      value: 127,
      meaning: '100%',
      description: PARAMS.dynamics.help,
    });
  });

  it('shows a toggle, Hidden Option or switch value by its label', () => {
    expect(describeControl('mode', withWorking({ mode: 1 })).meaning).toBe('Shifty');
    expect(describeControl('envelopeType', withWorking({ envelopeType: 2 })).meaning).toBe('Combo');
    expect(describeControl('shiftyResponse', withWorking({ shiftyResponse: 3 })).meaning).toBe('Envelope');
    expect(describeControl('dusty', withWorking({ dusty: 127 })).meaning).toBe('On');
    expect(describeControl('sweep', withWorking({ sweep: 127 })).meaning).toBe('T');
  });

  it('shows EQ relative to its noon detent', () => {
    expect(describeControl('eq', withWorking({ eq: 64 })).meaning).toBe('Noon');
    expect(describeControl('eq', withWorking({ eq: 70 })).meaning).toBe('Noon +6');
    expect(describeControl('eq', withWorking({ eq: 54 })).meaning).toBe('Noon −10');
  });

  it('reads Performance Controls from the Performance Controls', () => {
    const state = initialEditorState();
    const help = describeControl('dynamicsMax', { ...state, performance: { ...state.performance, dynamicsMax: 127 } });
    expect(help).toMatchObject({ name: 'Dynamics Max', cc: 106, value: 127, meaning: 'On', description: PARAMS.dynamicsMax.help });
  });

  it('describes every param', () => {
    const state = initialEditorState();
    for (const id of Object.keys(PARAMS) as ParamId[]) {
      const help = describeControl(id, state);
      expect(help.name, id).not.toBe('');
      expect(help.meaning, id).not.toBe('');
      expect(help.description, id).not.toBe('');
    }
  });
});
