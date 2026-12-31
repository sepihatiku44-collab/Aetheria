export type Dialogue = { name: string; message: string };
export type GameEvents = { dialogue: Dialogue | null; location: string };
type EventName = keyof GameEvents;
const listeners = new Map<EventName, Set<(value: any) => void>>();
export function publish<K extends EventName>(name: K, value: GameEvents[K]): void {
  listeners.get(name)?.forEach(fn => fn(value));
}
export function subscribe<K extends EventName>(name: K, fn: (value: GameEvents[K]) => void): () => void {
  const set = listeners.get(name) ?? new Set();
  set.add(fn); listeners.set(name, set);
  return () => { set.delete(fn); if (!set.size) listeners.delete(name); };
}
