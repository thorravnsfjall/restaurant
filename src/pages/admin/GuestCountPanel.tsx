import { useEffect, useState, useCallback, useRef } from 'react';
import { Users, ChevronDown, Plus, Minus, Check } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

interface Location {
  id: string;
  name: string;
}

const ENTRY_HOURS = Array.from({ length: 16 }, (_, i) => i + 8);
const HISTORY_DAYS = 7;
const BAR_MAX = 72;

function formatHour(h: number) {
  if (h === 0) return '12am';
  if (h === 12) return '12pm';
  return h < 12 ? `${h}am` : `${h - 12}pm`;
}

function formatDateLabel(iso: string) {
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
}

function getLastNDates(n: number): string[] {
  const dates: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    dates.push(d.toISOString().split('T')[0]);
  }
  return dates;
}

export function GuestCountPanel() {
  const { user } = useAuth();
  const today = new Date().toISOString().split('T')[0];

  const [selectedDate, setSelectedDate] = useState(today);
  const [locationId, setLocationId] = useState<string>('');
  const [locations, setLocations] = useState<Location[]>([]);
  const [counts, setCounts] = useState<Record<number, number>>({});
  const [savingHour, setSavingHour] = useState<number | null>(null);
  const [savedHour, setSavedHour] = useState<number | null>(null);
  const [historyGrid, setHistoryGrid] = useState<Record<string, Record<number, number>>>({});
  const [historyDates] = useState<string[]>(getLastNDates(HISTORY_DAYS));
  const [loading, setLoading] = useState(false);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    supabase.from('locations').select('id, name').then(({ data }) => {
      setLocations(data ?? []);
      if (data && data.length > 0) setLocationId(data[0].id);
    });
  }, []);

  const loadCounts = useCallback(async () => {
    if (!locationId) return;
    setLoading(true);

    const [{ data: dayData }, { data: histData }] = await Promise.all([
      supabase.from('guest_counts')
        .select('hour, count')
        .eq('counted_date', selectedDate)
        .eq('location_id', locationId),
      supabase.from('guest_counts')
        .select('counted_date, hour, count')
        .eq('location_id', locationId)
        .in('counted_date', historyDates),
    ]);

    const countMap: Record<number, number> = {};
    (dayData ?? []).forEach(r => { countMap[r.hour] = r.count; });
    setCounts(countMap);

    const grid: Record<string, Record<number, number>> = {};
    historyDates.forEach(d => { grid[d] = {}; });
    (histData ?? []).forEach(r => {
      if (grid[r.counted_date]) grid[r.counted_date][r.hour] = r.count;
    });
    setHistoryGrid(grid);
    setLoading(false);
  }, [selectedDate, locationId, historyDates]);

  useEffect(() => { loadCounts(); }, [loadCounts]);

  const handleChange = async (hour: number, delta: number) => {
    if (!locationId) return;
    const current = counts[hour] ?? 0;
    const newCount = Math.max(0, current + delta);

    setCounts(prev => ({ ...prev, [hour]: newCount }));
    setSavingHour(hour);

    await supabase.from('guest_counts').upsert(
      {
        location_id: locationId,
        counted_date: selectedDate,
        hour,
        count: newCount,
        created_by: user?.id ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'location_id,counted_date,hour' }
    );

    setSavingHour(null);
    setSavedHour(hour);
    if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
    savedTimerRef.current = setTimeout(() => setSavedHour(null), 1400);

    setHistoryGrid(prev => ({
      ...prev,
      [selectedDate]: { ...(prev[selectedDate] ?? {}), [hour]: newCount },
    }));
  };

  const totalToday = ENTRY_HOURS.reduce((s, h) => s + (counts[h] ?? 0), 0);
  const peakHour = ENTRY_HOURS.reduce(
    (best, h) => (counts[h] ?? 0) > (counts[best] ?? 0) ? h : best,
    ENTRY_HOURS[0]
  );
  const maxCount = Math.max(...ENTRY_HOURS.map(h => counts[h] ?? 0), 1);
  const maxHistCell = Math.max(
    ...historyDates.flatMap(d => ENTRY_HOURS.map(h => historyGrid[d]?.[h] ?? 0)),
    1
  );

  return (
    <div className="bg-charcoal border border-white/8 p-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Users size={14} className="text-agave" />
            <h2 className="font-sans text-xs uppercase tracking-widest text-ivory/50">Guest Count Tracker</h2>
          </div>
          <p className="font-sans text-[11px] text-ivory/20">
            Manually log guests on the floor by hour
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            max={today}
            onChange={e => setSelectedDate(e.target.value)}
            className="bg-midnight/60 border border-white/10 text-ivory/60 font-sans text-[10px] px-3 py-1.5 focus:outline-none focus:border-amber/40 cursor-pointer"
          />

          {locations.length > 1 && (
            <div className="relative">
              <select
                value={locationId}
                onChange={e => setLocationId(e.target.value)}
                className="appearance-none bg-midnight/60 border border-white/10 text-ivory/60 font-sans text-[10px] uppercase tracking-widest pl-3 pr-7 py-1.5 focus:outline-none focus:border-amber/40 cursor-pointer"
              >
                {locations.map(l => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
              <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 text-ivory/30 pointer-events-none" />
            </div>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-36">
          <div className="w-6 h-6 border-2 border-agave border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <>
          <div className="overflow-x-auto pb-2 mb-6">
            <div className="flex gap-2" style={{ minWidth: `${ENTRY_HOURS.length * 68}px` }}>
              {ENTRY_HOURS.map(h => {
                const count = counts[h] ?? 0;
                const isSaving = savingHour === h;
                const isSaved = savedHour === h;
                const isPeak = count > 0 && count === Math.max(...ENTRY_HOURS.map(hh => counts[hh] ?? 0));

                return (
                  <div
                    key={h}
                    className={`flex flex-col items-center border transition-colors ${
                      isPeak
                        ? 'border-agave/50 bg-agave/8'
                        : 'border-white/8 bg-midnight/40'
                    }`}
                    style={{ width: '62px', minWidth: '62px' }}
                  >
                    <div className="w-full px-2 pt-2 pb-1 border-b border-white/6 text-center">
                      <span className={`font-sans text-[9px] uppercase tracking-wider ${isPeak ? 'text-agave' : 'text-ivory/30'}`}>
                        {formatHour(h)}
                      </span>
                    </div>

                    <div className="flex-1 flex items-center justify-center py-3 relative">
                      {isSaving && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-3 h-3 border border-agave/50 border-t-transparent rounded-full animate-spin" />
                        </div>
                      )}
                      {isSaved && !isSaving && (
                        <div className="absolute top-1 right-1">
                          <Check size={8} className="text-agave/70" />
                        </div>
                      )}
                      <span
                        className={`font-serif text-2xl transition-all ${
                          isSaving ? 'opacity-30' : isPeak ? 'text-agave' : count > 0 ? 'text-ivory' : 'text-ivory/20'
                        }`}
                      >
                        {count}
                      </span>
                    </div>

                    <div className="flex w-full border-t border-white/6">
                      <button
                        onClick={() => handleChange(h, -1)}
                        disabled={count === 0 || isSaving}
                        className="flex-1 flex items-center justify-center py-2 text-ivory/30 hover:text-ivory hover:bg-white/5 disabled:opacity-20 disabled:cursor-not-allowed transition-colors border-r border-white/6"
                      >
                        <Minus size={10} />
                      </button>
                      <button
                        onClick={() => handleChange(h, 1)}
                        disabled={isSaving}
                        className="flex-1 flex items-center justify-center py-2 text-ivory/30 hover:text-agave hover:bg-agave/5 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                      >
                        <Plus size={10} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {totalToday > 0 && (
            <>
              <div className="overflow-x-auto pb-1 mb-2">
                <div className="flex items-end gap-1 min-w-[520px]" style={{ height: `${BAR_MAX + 18}px` }}>
                  {ENTRY_HOURS.map(h => {
                    const val = counts[h] ?? 0;
                    const barH = val > 0 ? Math.max((val / maxCount) * BAR_MAX, 4) : 2;
                    const isPeak = val > 0 && val === maxCount;
                    return (
                      <div
                        key={h}
                        className="flex-1 flex flex-col items-center gap-1"
                        style={{ minWidth: '28px' }}
                      >
                        <div className="w-full flex flex-col justify-end" style={{ height: `${BAR_MAX}px` }}>
                          {val === 0 ? (
                            <div className="w-full rounded-sm bg-white/5" style={{ height: '2px' }} />
                          ) : (
                            <div
                              className={`w-full rounded-sm ${isPeak ? 'bg-agave' : 'bg-agave/40'}`}
                              style={{ height: `${barH}px` }}
                            />
                          )}
                        </div>
                        <span className={`font-sans text-[8px] uppercase leading-none ${isPeak ? 'text-agave' : 'text-ivory/20'}`}>
                          {formatHour(h)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <p className="font-sans text-[10px] text-ivory/20 mb-6">
                Hourly guest distribution · {formatDateLabel(selectedDate)}
              </p>
            </>
          )}

          <div className="mb-7">
            <p className="font-sans text-[10px] uppercase tracking-widest text-ivory/20 mb-3">
              7-Day Guest Heatmap
            </p>
            <div className="flex gap-2">
              <div className="flex flex-col gap-[3px]" style={{ paddingTop: '16px', width: '70px' }}>
                {historyDates.map(d => (
                  <div key={d} className="flex items-center justify-end" style={{ height: '14px' }}>
                    <span className={`font-sans text-[8px] uppercase ${d === selectedDate ? 'text-agave' : 'text-ivory/25'}`}>
                      {formatDateLabel(d)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex-1 min-w-0 overflow-x-auto">
                <div className="flex gap-[3px] mb-1 min-w-[360px]">
                  {ENTRY_HOURS.map(h => (
                    <div key={h} className="flex-1 text-center" style={{ minWidth: 0 }}>
                      <span className="font-sans text-[7px] text-ivory/20 leading-none">
                        {h % 2 === 0 ? formatHour(h) : ''}
                      </span>
                    </div>
                  ))}
                </div>
                {historyDates.map(d => (
                  <div key={d} className="flex gap-[3px] mb-[3px] min-w-[360px]">
                    {ENTRY_HOURS.map(h => {
                      const val = historyGrid[d]?.[h] ?? 0;
                      const intensity = maxHistCell > 0 ? val / maxHistCell : 0;
                      const opacity = intensity === 0 ? 0.05 : 0.15 + intensity * 0.85;
                      const isSelectedDate = d === selectedDate;
                      return (
                        <div
                          key={h}
                          className={`flex-1 rounded-sm transition-colors ${
                            isSelectedDate ? 'ring-[0.5px] ring-agave/30' : ''
                          }`}
                          style={{
                            height: '14px',
                            minWidth: 0,
                            backgroundColor: `rgba(85, 107, 79, ${opacity})`,
                          }}
                          title={`${formatDateLabel(d)} ${formatHour(h)}: ${val} guests`}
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
                label: 'Total Today',
                value: totalToday > 0 ? totalToday.toLocaleString() : '—',
                sub: totalToday > 0 ? `guests logged · ${formatDateLabel(selectedDate)}` : 'start counting above',
                color: 'text-agave',
              },
              {
                label: 'Peak Hour',
                value: totalToday > 0 ? formatHour(peakHour) : '—',
                sub: totalToday > 0 ? `${counts[peakHour] ?? 0} guests` : 'no data',
                color: 'text-agave',
              },
              {
                label: 'Avg / Hour',
                value: totalToday > 0
                  ? (totalToday / ENTRY_HOURS.filter(h => (counts[h] ?? 0) > 0).length || 1).toFixed(1)
                  : '—',
                sub: 'active hours only',
                color: 'text-ivory',
              },
              {
                label: '7-Day Total',
                value: historyDates
                  .reduce((s, d) => s + ENTRY_HOURS.reduce((hs, h) => hs + (historyGrid[d]?.[h] ?? 0), 0), 0)
                  .toLocaleString(),
                sub: 'guests this week',
                color: 'text-ivory',
              },
            ].map(({ label, value, sub, color }) => (
              <div key={label} className="bg-midnight/50 px-3 py-3">
                <p className="font-sans text-[10px] uppercase tracking-widest text-ivory/25 mb-1">{label}</p>
                <p className={`font-serif text-2xl ${color}`}>{value}</p>
                <p className="font-sans text-[10px] text-ivory/25 mt-0.5">{sub}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
