const KEY = 'cipung.reminders';
export const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
export const save = (list) => localStorage.setItem(KEY, JSON.stringify(list));
export function nextDaily(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date(); d.setHours(h, m, 0, 0);
  if (d <= Date.now()) d.setDate(d.getDate() + 1);
  return d.getTime();
}
// snoozeMin > 0 = tunda; 0 = selesai
export function resolve(id, snoozeMin = 0) {
  save(load().flatMap((r) => {
    if (r.id !== id) return [r];
    if (snoozeMin) return [{ ...r, snooze: Date.now() + snoozeMin * 60000 }];
    if (r.type === 'once') return [];
    const next = r.type === 'daily' ? nextDaily(r.at) : Date.now() + r.every * 60000;
    return [{ ...r, next, snooze: null }];
  }));
}
