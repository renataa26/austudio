import type { Settings } from '../types';
import { to12h } from '../format';
import { BatteryIcon, SignalIcon, WifiIcon } from './TT';
import { useSimulation } from './SimulationEditor';

/** iOS-style status bar that sits on top of the phone screens. */
export function StatusBar({
  settings,
  light = true,
  story,
}: {
  settings?: Settings;
  light?: boolean;
  story?: { settings: Settings };
}) {
  const sim = useSimulation()?.sim;
  const original = settings ?? story?.settings;
  const s = original && sim?.overrides ? { ...original, clock: sim.clock || original.clock, battery: sim.battery, operator: sim.operator, wifi: sim.wifi } : original;
  if (sim?.status === false) return <div className="h-[54px]" />;
  light = sim?.theme === 'dark' ? true : sim?.theme === 'light' ? false : light;
  if (!s) return null;
  const color = light ? '#fff' : '#111';
  return (
    <div
      className="relative z-40 flex h-[54px] items-end justify-between px-[30px] pb-[10px]"
      style={{ color, fontFamily: 'var(--color-ios-font)' }}
    >
      <span className="text-[16px] font-semibold tabular-nums tracking-[-0.02em]">{to12h(s.clock)}</span>
      <span className="flex items-center gap-[6px]">
        <span className="text-[11px] font-semibold tracking-tight">{s.operator}</span>
        <SignalIcon light={light} />
        {s.wifi && <WifiIcon light={light} />}
        <BatteryIcon pct={s.battery} light={light} />
      </span>
    </div>
  );
}
