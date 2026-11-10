import React from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

export type AppIconName =
  | 'search'
  | 'clear'
  | 'close'
  | 'locate'
  | 'shield'
  | 'location'
  | 'navigate'
  | 'globe'
  | 'book'
  | 'share'
  | 'map'
  | 'restaurant'
  | 'person'
  | 'warning'
  | 'info'
  | 'leaf'
  | 'drop'
  | 'nut'
  | 'fish'
  | 'soy'
  | 'layers'
  | 'flower'
  | 'refresh';

interface AppIconProps {
  name: AppIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export default function AppIcon({
  name,
  size = 20,
  color = '#252d38',
  strokeWidth = 1.8,
}: AppIconProps) {
  const shared = {
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none' as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessible={false}>
      {name === 'search' && (
        <>
          <Circle cx="10.8" cy="10.8" r="6.8" {...shared} />
          <Path d="m16 16 4.3 4.3" {...shared} />
        </>
      )}
      {name === 'clear' && (
        <>
          <Circle cx="12" cy="12" r="9" {...shared} />
          <Path d="m9 9 6 6m0-6-6 6" {...shared} />
        </>
      )}
      {name === 'close' && <Path d="m6 6 12 12M18 6 6 18" {...shared} />}
      {name === 'locate' && (
        <>
          <Circle cx="12" cy="12" r="7" {...shared} />
          <Circle cx="12" cy="12" r="2.5" {...shared} />
          <Path d="M12 2v2m0 16v2M2 12h2m16 0h2" {...shared} />
        </>
      )}
      {name === 'shield' && (
        <>
          <Path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" {...shared} />
          <Path d="m9 12 2 2 4-4" {...shared} />
        </>
      )}
      {name === 'location' && (
        <>
          <Path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" {...shared} />
          <Circle cx="12" cy="10" r="2.5" {...shared} />
        </>
      )}
      {name === 'navigate' && <Path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13" {...shared} />}
      {name === 'globe' && (
        <>
          <Circle cx="12" cy="12" r="9.5" {...shared} />
          <Ellipse cx="12" cy="12" rx="4" ry="9.5" {...shared} />
          <Path d="M3 12h18M5 6.5h14M5 17.5h14" {...shared} />
        </>
      )}
      {name === 'book' && (
        <>
          <Path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" {...shared} />
          <Path d="M4 5.5V22m5-14h7m-7 4h7" {...shared} />
        </>
      )}
      {name === 'share' && (
        <>
          <Circle cx="18" cy="5" r="2.5" {...shared} />
          <Circle cx="6" cy="12" r="2.5" {...shared} />
          <Circle cx="18" cy="19" r="2.5" {...shared} />
          <Path d="m8.2 10.8 7.6-4.5m-7.6 7 7.6 4.5" {...shared} />
        </>
      )}
      {name === 'map' && (
        <>
          <Path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" {...shared} />
          <Path d="M9 3v15m6-12v15" {...shared} />
        </>
      )}
      {name === 'restaurant' && (
        <>
          <Path d="M5 3v7m-2-7v4a2 2 0 0 0 4 0V3m-2 7v11" {...shared} />
          <Path d="M15 3v18m0-18c2 2 4 5 4 8v2h-4" {...shared} />
        </>
      )}
      {name === 'person' && (
        <>
          <Circle cx="12" cy="8" r="4" {...shared} />
          <Path d="M4 21a8 8 0 0 1 16 0" {...shared} />
        </>
      )}
      {name === 'warning' && (
        <>
          <Path d="M10.3 4.3 2.8 18a2 2 0 0 0 1.8 3h14.8a2 2 0 0 0 1.8-3L13.7 4.3a2 2 0 0 0-3.4 0Z" {...shared} />
          <Path d="M12 9v4m0 4h.01" {...shared} />
        </>
      )}
      {name === 'info' && (
        <>
          <Circle cx="12" cy="12" r="9.5" {...shared} />
          <Path d="M12 11v5m0-8h.01" {...shared} />
        </>
      )}
      {name === 'leaf' && (
        <>
          <Path d="M20 4C11 4 5 7.5 5 14a6 6 0 0 0 6 6c6.5 0 9-7 9-16Z" {...shared} />
          <Path d="M4 21c3-5 7-8 12-11" {...shared} />
        </>
      )}
      {name === 'drop' && <Path d="M12 2.5S5 10 5 15a7 7 0 0 0 14 0c0-5-7-12.5-7-12.5Z" {...shared} />}
      {name === 'nut' && (
        <>
          <Path d="M12 3c4.5 0 8 3.7 8 8.2 0 5.2-4.8 9.8-8 9.8s-8-4.6-8-9.8C4 6.7 7.5 3 12 3Z" {...shared} />
          <Path d="M12 4v16M8.5 5.5c2.3 2.5 2.3 10.5 0 13M15.5 5.5c-2.3 2.5-2.3 10.5 0 13" {...shared} />
        </>
      )}
      {name === 'fish' && (
        <>
          <Path d="M3 12s4-6 11-6c3 0 5.5 2 7 6-1.5 4-4 6-7 6-7 0-11-6-11-6Z" {...shared} />
          <Path d="m3 12-2-3v6l2-3m8-1h.01" {...shared} />
        </>
      )}
      {name === 'soy' && (
        <>
          <Path d="M7 21c-3-1-4-4-2-7 2-3 5-4 8-3 3 1 4 4 2 7-2 3-5 4-8 3Z" {...shared} />
          <Path d="M12 11c-1 2-2 4-3 7m3-7c2 1 3 2 4 4" {...shared} />
          <Path d="M10 10c0-3 2-5 5-6" {...shared} />
        </>
      )}
      {name === 'layers' && (
        <>
          <Path d="m12 3 9 5-9 5-9-5 9-5Z" {...shared} />
          <Path d="m3 12 9 5 9-5m-18 5 9 5 9-5" {...shared} />
        </>
      )}
      {name === 'flower' && (
        <>
          <Circle cx="12" cy="12" r="2.2" {...shared} />
          <Ellipse cx="12" cy="6.3" rx="2.1" ry="3.2" {...shared} />
          <Ellipse cx="17.4" cy="10" rx="2.1" ry="3.2" transform="rotate(72 17.4 10)" {...shared} />
          <Ellipse cx="15.3" cy="16.2" rx="2.1" ry="3.2" transform="rotate(144 15.3 16.2)" {...shared} />
          <Ellipse cx="8.7" cy="16.2" rx="2.1" ry="3.2" transform="rotate(216 8.7 16.2)" {...shared} />
          <Ellipse cx="6.6" cy="10" rx="2.1" ry="3.2" transform="rotate(288 6.6 10)" {...shared} />
        </>
      )}
      {name === 'refresh' && (
        <>
          <Path d="M20 7v5h-5M4 17v-5h5" {...shared} />
          <Path d="M5.7 9A7 7 0 0 1 18 6l2 2m-16 8 2 2a7 7 0 0 0 12.3-3" {...shared} />
        </>
      )}
    </Svg>
  );
}
