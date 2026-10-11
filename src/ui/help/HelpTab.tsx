import { HelpGuide } from './HelpGuide';

/** Help (SPEC.md §5.10): the Getting connected guide. Hovering a control shows its own help. */
export function HelpTab() {
  return (
    <div className="help-tab">
      <p className="help-hint">Point at any control, or move to it with Tab, to see what it does. Press ? to open or close Help.</p>
      <HelpGuide />
    </div>
  );
}
