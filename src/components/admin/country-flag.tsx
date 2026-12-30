'use client';

export function CountryFlag({
  code,
  name,
  width = 28,
  height = 21,
  className = '',
}: {
  code: string;
  name: string;
  width?: number;
  height?: number;
  className?: string;
}) {
  const safeCode = (code || '').toLowerCase().replace(/[^a-z]/g, '');
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/flags/${safeCode}.svg`}
      alt={`${name} flag`}
      width={width}
      height={height}
      loading="lazy"
      decoding="async"
      className={`zc-flag-img ${className}`.trim()}
      style={{ width, height }}
    />
  );
}
