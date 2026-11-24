import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';

// Un archivo JSON por día:  tracking/tracking-2026-10-27.json  →  [ {sesión}, {sesión}, ... ]
const DIR = Directory.Data;
const FOLDER = 'tracking';

const pad = (n) => String(n).padStart(2, '0');
export const dayKey = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const pathOf = (day) => `${FOLDER}/tracking-${day}.json`;

// Sesiones guardadas de un día ([] si no hay archivo)
export const loadDay = async (day) => {
  try {
    const result = await Filesystem.readFile({ path: pathOf(day), directory: DIR, encoding: Encoding.UTF8 });
    return JSON.parse(result.data);
  } catch (e) {
    return [];
  }
};

// Agrega una sesión al archivo del día en que empezó
export const saveSession = async (session) => {
  const day = dayKey(session.startedAt);
  const sessions = await loadDay(day);
  sessions.push(session);
  await Filesystem.writeFile({
    path: pathOf(day),
    data: JSON.stringify(sessions),
    directory: DIR,
    encoding: Encoding.UTF8,
    recursive: true,
  });
};

// Días que tienen historial (más recientes primero)
export const listDays = async () => {
  try {
    const result = await Filesystem.readdir({ path: FOLDER, directory: DIR });
    return result.files
      .map((f) => (typeof f === 'string' ? f : f.name))
      .map((name) => name.match(/^tracking-(\d{4}-\d{2}-\d{2})\.json$/)?.[1])
      .filter(Boolean)
      .sort()
      .reverse();
  } catch (e) {
    return [];
  }
};
