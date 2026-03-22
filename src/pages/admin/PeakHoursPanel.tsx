import { useEffect, useState, useCallback } from 'react';
import { Clock, ChevronDown } from 'lucide-react';
import { supabase } from '../../lib/supabase';

type DateRange = 'today' | 'week' | 'month' | 'all';
type ViewMode = 'count' | 'revenue';

interface HourData {
  hour: string;
  rawHour: number;
  count: number;
  revenue: number;
  breakdown: { regular: number; special: number; member_discount: number };
  revenueBreakdown: { regular: number; special: number; member_discount: number };
}

interface Location {
  id: string;
  name: string;
}

const SERVICE_HOURS = Array.from({ length: 16 }, (_, i) => i + 8);
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAYS_ORDERED = [1, 2, 3, 4, 5, 6, 0];
const BAR_MAX = 88;

function formatHour(h: number) {
  if (h === 0) return '12am';
  if (h === 12) return '12pm';
  return h < 12 ? `${h}am` : `${h - 12}pm`;
}

function getDateStart(range: DateRange): string | null {
  const now = new Date();
  if (range === 'today') {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  }
  if (range === 'week') {
    const d = new Date(now);
    d.setDate(d.getDate() - 7);
    return d.toISOString();
  }
  if (range === 'month') {
    const d = new Date(now);
    d.setDate(d.getDate() - 30);
    return d.toISOString();
  }
  return null;
}

export function PeakHoursPanel() {
  const [dateRange, setDateRange] = useState<DateRange>('month');
  const [locationId, setLocationId] = useState<string>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('count');
  const [locations, setLocations] = useState<Location[]>([]);
  const [hourData, setHourData] = useState<HourData[]>([]);
  const [dayHourGrid, setDayHourGrid] = useState<number[][]>([]);
  const [dayHourRevGrid, setDayHourRevGrid] = useState<number[][]>([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [ordersByType, setOrdersByType] = useState({ regular: 0, special: 0, member_discount: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from('locations').select('id, name').then(({ data }) => {
      setLocations(data ?? []);
    });
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    let query = supabase
      .from('orders')
      .select('created_at, order_type, total_amount, location_id');

    const start = getDateStart(dateRange);
    if (start) query = query.gte('created_at', start);
    if (locationId !== 'all') query = query.eq('location_id', locationId);

    const { data: orders } = await query;

    const hourCountMap: Record<number, { regular: number; special: number; member_discount: number }> = {};
    const hourRevenueMap: Record<number, { regular: number; special: number; member_discount: number }> = {};
    const gridCount: number[][] = Array.from({ length: 7 }, () => new Array(24).fill(0));
    const gridRevenue: number[][] = Array.from({ length: 7 }, () => new Array(24).fill(0));
    const typeCount = { regular: 0, special: 0, member_discount: 0 };
    let totRev = 0;

    (orders ?? []).forEach(o => {
      const d = new Date(o.created_at);
      const h = d.getHours();
      const day = d.getDay();
      const type = (['regular', 'special', 'member_discount'].includes(o.order_type)
        ? o.order_type
        : 'regular') as keyof typeof typeCount;
      const amount = parseFloat(String(o.total_amount)) || 0;

      if (!hourCountMap[h]) hourCountMap[h] = { regular: 0, special: 0, member_discount: 0 };
      if (!hourRevenueMap[h]) hourRevenueMap[h] = { regular: 0, special: 0, member_discount: 0 };
      hourCountMap[h][type] += 1;
      hourRevenueMap[h][type] += amount;
      gridCount[day][h] += 1;
      gridRevenue[day][h] += amount;
      typeCount[type] += 1;
      totRev += amount;
    });

    const builtHourData: HourData[] = SERVICE_HOURS.map(h => {
      const bd = hourCountMap[h] ?? { regular: 0, special: 0, member_discount: 0 };
      const br = hourRevenueMap[h] ?? { regular: 0, special: 0, member_discount: 0 };
      return {
        hour: formatHour(h),
        rawHour: h,
        count: bd.regular + bd.special + bd.member_discount,
        revenue: br.regular + br.special + br.member_discount,
        breakdown: bd,
        revenueBreakdown: br,
      };
    });

    setHourData(builtHourData);
    setDayHourGrid(gridCount);
    setDayHourRevGrid(gridRevenue);
    setTotalOrders((orders ?? []).length);
    setTotalRevenue(totRev);
    setOrdersByType(typeCount);
    setLoading(false);
  }, [dateRange, locationId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const maxVal = Math.max(
    ...(viewMode === 'count' ? hourData.map(h => h.count) : hourData.map(h => h.revenue)),
    1
  );

  const maxCellCount = Math.max(
    ...DAYS_ORDERED.flatMap(d => SERVICE_HOURS.map(h => dayHourGrid[d]?.[h] ?? 0)),
    1
  );
  const maxCellRevenue = Math.max(
    ...DAYS_ORDERED.flatMap(d => SERVICE_HOURS.map(h => dayHourRevGrid[d]?.[h] ?? 0)),
    1
  );

  const peakHour = hourData.length > 0
    ? hourData.reduce((a, b) =>
        (viewMode === 'count' ? b.count > a.count : b.revenue > a.revenue) ? b : a,
        hourData[0]
      )
    : null;

  const dayTotals = DAYS_ORDERED.map(d =>
    SERVICE_HOURS.reduce((s, h) => s + (dayHourGrid[d]?.[h] ?? 0), 0)
  );
  const peakDayIdx = dayTotals.indexOf(Math.max(...dayTotals));
  const peakDay = DAYS_SHORT[DAYS_ORDERED[peakDayIdx]];
  const avgPerDay = totalOrders > 0 ? (totalOrders / 7).toFixed(1) : '0';

  return (
    <div className="bg-charcoal border border-white/8 p-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Clock size={14} className="text-amber" />
            <h2 className="font-sans text-xs uppercase tracking-widest text-ivory/50">Order Peak Hours</h2>
          </div>
          <p className="font-sans text-[11px] text-ivory/20">
            {loading
              ? 'Loading...'
              : totalOrders > 0
                ? `${totalOrders.toLocaleString()} orders · $${totalRevenue.toFixed(0)} total`
                : 'No orders for this period — showing empty chart'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-px bg-midnight/60 p-1">
            {(['today', 'week', 'month', 'all'] as DateRange[]).map(r => (
              <button
                key={r}
                onClick={() => setDateRange(r)}
                className={`font-sans text-[10px] uppercase tracking-widest px-2.5 py-1 transition-colors ${
                  dateRange === r ? 'bg-amber text-midnight font-semibold' : 'text-ivory/40 hover:text-ivory/70'
                }`}
              >
                {r === 'today' ? 'Today' : r === 'week' ? '7d' : r === 'month' ? '30d' : 'All'}
              </button>
            ))}
          </div>

          {locations.length > 0 && (
            <div className="relative">
              <select
                value={locationId}
                onChange={e => setLocationId(e.target.value)}
                className="appearance-none bg-midnight/60 border border-white/10 text-ivory/60 font-sans text-[10px] uppercase tracking-widest pl-3 pr-7 py-1.5 focus:outline-none focus:border-amber/40 cursor-pointer"
              >
                <option value="all">All Locations</option>
                {locations.map(l => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
              <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 text-ivory/30 pointer-events-none" />
            </div>
          )}

          <div className="flex items-center gap-px bg-midnight/60 p-1">
            {(['count', 'revenue'] as ViewMode[]).map(v => (
              <button
                key={v}
                onClick={() => setViewMode(v)}
                className={`font-sans text-[10px] uppercase tracking-widest px-2.5 py-1 transition-colors ${
                  viewMode === v ? 'bg-amber text-midnight font-semibold' : 'text-ivory/40 hover:text-ivory/70'
                }`}
              >
                {v === 'count' ? 'Orders' : 'Revenue'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-36">
          <div className="w-6 h-6 border-2 border-amber border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          <div className="overflow-x-auto pb-1">
            <div className="flex items-end gap-1 min-w-[520px]" style={{ height: `${BAR_MAX + 20}px` }}>
              {hourData.map(({ hour, rawHour, count, revenue, breakdown, revenueBreakdown }) => {
                const val = viewMode === 'count' ? count : revenue;
                const barH = val > 0 ? Math.max((val / maxVal) * BAR_MAX, 4) : 2;
                const isPeak = val > 0 && val === maxVal;
                const bd = viewMode === 'count' ? breakdown : revenueBreakdown;
                const total = bd.regular + bd.special + bd.member_discount;
                const discH = total > 0 ? (bd.member_discount / total) * barH : 0;
                const specH = total > 0 ? (bd.special / total) * barH : 0;
                const regH = total > 0 ? (bd.regular / total) * barH : 0;

                return (
                  <div
                    key={rawHour}
                    className="flex-1 flex flex-col items-center gap-1"
                    title={`${hour}: ${viewMode === 'count' ? `${count} orders` : `$${revenue.toFixed(0)}`}`}
                    style={{ minWidth: '28px' }}
                  >
                    <div className="w-full flex flex-col justify-end" style={{ height: `${BAR_MAX}px` }}>
                      {val === 0 ? (
                        <div className="w-full rounded-sm bg-white/6" style={{ height: '2px' }} />
                      ) : (
                        <div className="w-full overflow-hidden rounded-sm" style={{ height: `${barH}px` }}>
                          <div
                            className={`w-full ${isPeak ? 'bg-agave' : 'bg-agave/50'}`}
                            style={{ height: `${discH}px` }}
                          />
                          <div
                            className={`w-full ${isPeak ? 'bg-gold' : 'bg-gold/55'}`}
                            style={{ height: `${specH}px` }}
                          />
                          <div
                            className={`w-full ${isPeak ? 'bg-amber' : 'bg-amber/45'}`}
                            style={{ height: `${regH}px` }}
                          />
                        </div>
                      )}
                    </div>
                    <span
                      className={`font-sans text-[8px] uppercase leading-none ${
                        isPeak ? 'text-amber font-semibold' : 'text-ivory/20'
                      }`}
                    >
                      {hour}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-5 mt-3 mb-6">
            {[
              { color: 'bg-amber/70', label: 'Regular' },
              { color: 'bg-gold/70', label: 'Special' },
              { color: 'bg-agave/70', label: 'Member Discount' },
            ].map(({ color, label }) => (
              <div key={label} className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-sm ${color}`} />
                <span className="font-sans text-[10px] text-ivory/30">{label}</span>
              </div>
            ))}
          </div>

          <div className="mb-7">
            <p className="font-sans text-[10px] uppercase tracking-widest text-ivory/20 mb-3">
              Activity by Day &amp; Hour (8am – 11pm)
            </p>
            <div className="flex gap-2">
              <div className="flex flex-col gap-[3px]" style={{ paddingTop: '16px', width: '28px' }}>
                {DAYS_ORDERED.map(d => (
                  <div key={d} className="flex items-center justify-end" style={{ height: '14px' }}>
                    <span className="font-sans text-[8px] text-ivory/25 uppercase">{DAYS_SHORT[d]}</span>
                  </div>
                ))}
              </div>

              <div className="flex-1 min-w-0 overflow-x-auto">
                <div className="flex gap-[3px] mb-1 min-w-[360px]">
                  {SERVICE_HOURS.map(h => (
                    <div key={h} className="flex-1 text-center" style={{ minWidth: 0 }}>
                      <span className="font-sans text-[7px] text-ivory/20 leading-none">
                        {h % 2 === 0 ? formatHour(h) : ''}
                      </span>
                    </div>
                  ))}
                </div>
                {DAYS_ORDERED.map(dayIdx => (
                  <div key={dayIdx} className="flex gap-[3px] mb-[3px] min-w-[360px]">
                    {SERVICE_HOURS.map(h => {
                      const val = viewMode === 'count'
                        ? (dayHourGrid[dayIdx]?.[h] ?? 0)
                        : (dayHourRevGrid[dayIdx]?.[h] ?? 0);
                      const maxV = viewMode === 'count' ? maxCellCount : maxCellRevenue;
                      const intensity = maxV > 0 ? val / maxV : 0;
                      const opacity = intensity === 0 ? 0.05 : 0.15 + intensity * 0.85;
                      return (
                        <div
                          key={h}
                          className="flex-1 rounded-sm"
                          style={{
                            height: '14px',
                            minWidth: 0,
                            backgroundColor: `rgba(196, 106, 26, ${opacity})`,
                          }}
                          title={`${DAYS_SHORT[dayIdx]} ${formatHour(h)}: ${
                            viewMode === 'count' ? `${val} orders` : `$${(val as number).toFixed(0)}`
                          }`}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-5 border-t border-white/8">
            {[
              {
                label: 'Peak Hour',
                value: peakHour && (viewMode === 'count' ? peakHour.count > 0 : peakHour.revenue > 0)
                  ? peakHour.hour : '—',
                sub: peakHour && (viewMode === 'count' ? peakHour.count > 0 : peakHour.revenue > 0)
                  ? viewMode === 'count' ? `${peakHour.count} orders` : `$${peakHour.revenue.toFixed(0)}`
                  : 'no data yet',
              },
              { label: 'Busiest Day', value: dayTotals[peakDayIdx] > 0 ? peakDay : '—', sub: dayTotals[peakDayIdx] > 0 ? `${dayTotals[peakDayIdx]} orders` : 'no data yet' },
              { label: 'Avg / Day', value: avgPerDay, sub: 'orders daily' },
              {
                label: 'Order Mix',
                value: ordersByType.member_discount.toString(),
                sub: `member disc. · ${ordersByType.special} special`,
              },
            ].map(({ label, value, sub }) => (
              <div key={label} className="bg-midnight/50 px-3 py-3">
                <p className="font-sans text-[10px] uppercase tracking-widest text-ivory/25 mb-1">{label}</p>
                <p className="font-serif text-2xl text-amber">{value}</p>
                <p className="font-sans text-[10px] text-ivory/25 mt-0.5">{sub}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
