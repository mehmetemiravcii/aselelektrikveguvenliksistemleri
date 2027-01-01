import dahuaCameraImg from '../assets/images/dahua_bullet_pro_1798818963590.jpg';
import dahuaDomeImg from '../assets/images/dahua_dome_pro_1798818963482.jpg';
import dahuaNvrImg from '../assets/images/dahua_nvr_pro_1798818964482.jpg';
import teknimAlarmImg from '../assets/images/featured_teknim_alarm_1798817185082.jpg';
import poeSwitchImg from '../assets/images/ruijie_poe_pro_1798818964669.jpg';
import legrandBreakerImg from '../assets/images/legrand_switchgear_pro_1798818966030.jpg';
import ledProjectorImg from '../assets/images/featured_led_projector_1798817187876.jpg';
import { StudioPresetKey } from './catalogDefaults';

export const STUDIO_IMAGE_PRESETS: {
  key: StudioPresetKey;
  label: string;
  src: string;
}[] = [
  { key: 'studio:dahua-bullet', label: 'Dahua Dual Light Bullet', src: dahuaCameraImg },
  { key: 'studio:dahua-dome', label: 'Dahua Eyeball Dome', src: dahuaDomeImg },
  { key: 'studio:dahua-nvr', label: 'Dahua 4K NVR Kayıt', src: dahuaNvrImg },
  { key: 'studio:teknim-alarm', label: 'Teknim Alarm Seti', src: teknimAlarmImg },
  { key: 'studio:ruijie-poe', label: '24 Port PoE+ Switch', src: poeSwitchImg },
  { key: 'studio:legrand-switchgear', label: 'Otomat & Kaçak Akım', src: legrandBreakerImg },
  { key: 'studio:led-projector', label: '100W LED Projektör', src: ledProjectorImg },
];

const STUDIO_MAP: Record<string, string> = Object.fromEntries(
  STUDIO_IMAGE_PRESETS.map((preset) => [preset.key, preset.src])
);

export function resolveProductImage(image?: string): string | undefined {
  if (!image) return undefined;
  const trimmed = image.trim();
  if (!trimmed) return undefined;

  if (trimmed.startsWith('studio:')) {
    return STUDIO_MAP[trimmed];
  }

  if (/^\/api\/uploads\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return trimmed;
    }
  } catch {
    return undefined;
  }

  return undefined;
}
