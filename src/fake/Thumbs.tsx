import { useMemo } from 'react';
import { PRESETS, THEMES, defaultScene, deviceSize } from './data';
import type { Scene } from './data';
import { ScreenContent } from './Screens';

/* Thumbnail layar HP (dipakai landing, galeri, dan daftar project) */

export function PreviewThumb({ presetId }: { presetId: string }) {
  const p = PRESETS.find((x) => x.id === presetId)!;
  const s = useMemo(() => {
    const sc = defaultScene(p.format, p.platform);
    sc.title = p.name;
    p.apply(sc);
    sc.display.dark = THEMES[sc.platform].dark || p.format === 'story' || p.format === 'screens';
    return sc;
  }, [p]);
  return <ThumbScreen scene={s} />;
}

export function ThumbScreen({ scene, k = 0.28 }: { scene: Scene; k?: number }) {
  const size = deviceSize(scene.device.model);
  const h = Math.round(size.h * 375 / size.w);
  return (
    <div style={{ width: 375 * k, height: h * k, position: 'relative', flex: 'none' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 375, height: h, transform: `scale(${k})`, transformOrigin: 'top left', overflow: 'hidden', borderRadius: 18 * k, boxShadow: '0 0 0 1px var(--line)' }}>
        <ScreenContent s={scene} />
      </div>
    </div>
  );
}
