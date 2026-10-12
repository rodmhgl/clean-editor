import { useRef, type KeyboardEvent, type PointerEvent } from 'react';
import type { ParamDef } from '../midi/map';
import { helpFor } from './help/ControlHelpTip';
import { CcNumber } from './CcNumber';

type Props = {
  param: ParamDef;
  on: boolean;
  onChange(on: boolean): void;
};

/**
 * A momentary Performance Control (Dynamics Max): on while pressed, like holding the footswitch. Over MIDI it is a
 * level (SPEC.md §4.4), so the editor chooses press-and-hold and releases on every way a press can end.
 */
export function HoldButton({ param, on, onChange }: Props) {
  const pressed = useRef(false);

  const press = () => {
    if (pressed.current) return;
    pressed.current = true;
    onChange(true);
  };
  const release = () => {
    if (!pressed.current) return;
    pressed.current = false;
    onChange(false);
  };

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    press();
  };
  const isHoldKey = (e: KeyboardEvent) => e.key === ' ' || e.key === 'Enter';

  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={param.label}
      className="hold-button"
      {...helpFor(param)}
      onPointerDown={onPointerDown}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
      onLostPointerCapture={release}
      onKeyDown={(e) => {
        if (!isHoldKey(e)) return;
        e.preventDefault();
        press();
      }}
      onKeyUp={(e) => isHoldKey(e) && release()}
      onBlur={release}
    >
      <span className="hold-name">{param.label}</span>
      <span className="hold-cc">
        press &amp; hold
        <CcNumber> · CC {param.cc}</CcNumber>
      </span>
    </button>
  );
}
