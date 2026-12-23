import { formatCompact, formatPKR } from '../../utils/format';

interface Series {
  name: string;
  /** Tailwind background class. */
  color: string;
}

interface BarChartProps {
  title: string;
  series: Series[];
  /** One group of bars per entry, with one value per series. */
  groups: { label: string; name: string; values: number[] }[];
  /** Write the value above each bar; for charts with few bars. */
  showValues?: boolean;
}

/** The smallest of 1, 2, 2.5, 5 or 10 times a power of ten that fits all values. */
function niceMax(value: number) {
  const power = 10 ** Math.floor(Math.log10(value));
  return ([1, 2, 2.5, 5].find((step) => step * power >= value) ?? 10) * power;
}

/** Vertical bars with exact values on hover or keyboard focus. Screen readers get the same values. */
export function BarChart({ title, series, groups, showValues }: BarChartProps) {
  const max = niceMax(Math.max(1, ...groups.flatMap((g) => g.values)));
  return (
    <figure className="min-w-0">
      <figcaption className="mb-4 flex min-h-6 flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h3 className="text-sm text-muted">{title}</h3>
        {series.length > 1 && (
          <span aria-hidden className="flex gap-4 text-xs text-muted">
            {series.map(({ name, color }) => (
              <span key={name} className="flex items-center gap-1.5">
                <span className={`size-2.5 rounded-sm ${color}`} />
                {name}
              </span>
            ))}
          </span>
        )}
      </figcaption>

      <div className="relative h-44 pl-11">
        {[1, 0.5, 0].map((step) => (
          <div key={step} aria-hidden className="absolute inset-x-0 flex items-center" style={{ bottom: `calc(1.5rem + (100% - 2.75rem) * ${step})` }}>
            <span className="absolute w-9 -translate-y-px text-right text-xs text-muted tabular-nums">
              {formatCompact(max * step)}
            </span>
            <span className="ml-11 h-px flex-1 bg-line" />
          </div>
        ))}
        <div className="relative flex h-full pt-5">
          {groups.map(({ label, name, values }, index) => (
            <div
              key={name}
              tabIndex={0}
              role="img"
              aria-label={`${name}: ${values.map((value, i) => `${series[i].name} ${formatPKR(value)}`).join(', ')}`}
              className="group relative flex min-w-0 flex-1 flex-col rounded-md hover:bg-white/5">
              <div className="flex min-h-0 flex-1 items-end justify-center gap-0.5">
                {values.map((value, i) => (
                  <div
                    key={series[i].name}
                    className={`relative w-full rounded-t ${showValues ? 'max-w-6' : 'max-w-3.5'} ${series[i].color}`}
                    style={{ height: `${(value / max) * 100}%`, minHeight: value > 0 ? 2 : 0 }}
                  >
                    {showValues && (
                      <span className="absolute bottom-full left-1/2 mb-1 -translate-x-1/2 text-xs text-ink tabular-nums">
                        {formatCompact(value)}
                      </span>
                    )}
                  </div>
                ))}
              </div>
              <span className="h-6 pt-1.5 text-center text-xs text-muted">{label}</span>
              <div
                className={`pointer-events-none absolute bottom-full z-10 -mb-3 hidden rounded-lg border border-line bg-raised px-3 py-2 text-xs whitespace-nowrap shadow-xl group-hover:block group-focus-visible:block ${
                  index < groups.length / 2 ? 'left-1/2' : 'right-1/2'
                }`}
              >
                <p className="mb-1 font-medium">{name}</p>
                {values.map((value, i) => (
                  <p key={series[i].name} className="flex items-center gap-2 text-muted">
                    <span className={`size-2 rounded-sm ${series[i].color}`} />
                    {series[i].name}
                    <span className="ml-auto pl-3 text-ink tabular-nums">{formatPKR(value)}</span>
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}
