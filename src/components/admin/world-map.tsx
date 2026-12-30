'use client';

import { useMemo } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';

type Hotspot = {
  code: string;
  name: string;
  lon: number;
  lat: number;
  share?: number;
};

const WIDTH = 420;
const HEIGHT = 215;

export default function WorldMap({
  hotspots = [],
  compact = false,
}: {
  hotspots?: Hotspot[];
  compact?: boolean;
}) {
  const { paths, markers } = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    const geo = feature(topo, topo.objects.countries);
    const projection = geoNaturalEarth1().fitExtent(
      [
        [6, 6],
        [WIDTH - 6, HEIGHT - 6],
      ],
      geo,
    );
    const pathGen = geoPath().projection(projection);
    const computedPaths = geo.features
      .map((f, idx) => ({
        key: String(f.id ?? idx),
        d: pathGen(f) || '',
      }))
      .filter((p) => p.d.length > 0);

    const computedMarkers = hotspots
      .map((h) => {
        const pt = projection([h.lon, h.lat]);
        if (!pt) return null;
        return { ...h, x: pt[0], y: pt[1] };
      })
      .filter((m): m is Hotspot & { x: number; y: number } => m !== null);

    return { paths: computedPaths, markers: computedMarkers };
  }, [hotspots]);

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      style={{
        width: '100%',
        height: compact ? 132 : 185,
        display: 'block',
        overflow: 'visible',
      }}
      role="img"
      aria-label="Global markets world map"
    >
      <defs>
        <radialGradient id="zc-hotspot-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="1" />
          <stop offset="45%" stopColor="#e5b752" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#e5b752" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g>
        {paths.map((p) => (
          <path
            key={p.key}
            d={p.d}
            fill="#2c261d"
            stroke="rgba(229, 183, 82, 0.24)"
            strokeWidth="0.55"
          />
        ))}
      </g>

      <g>
        {markers.map((m) => (
          <g key={m.code}>
            <circle cx={m.x} cy={m.y} r={14} fill="url(#zc-hotspot-glow)" />
            <circle cx={m.x} cy={m.y} r={3.6} fill="#f7d67e" stroke="#141008" strokeWidth="1" />
            <title>
              {m.name}
              {m.share !== undefined ? ` — ${m.share}%` : ''}
            </title>
          </g>
        ))}
      </g>
    </svg>
  );
}
