// Consultas a Open-Meteo (clima y elevación)
export async function getClima(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m`;
  const r = await fetch(url);
  if (!r.ok) throw new Error("Error consultando el clima");
  const d = await r.json();
  return {
    temperatura_c: d.current.temperature_2m,
    humedad_pct: d.current.relative_humidity_2m,
  };
}

export async function getElevacion(lat, lon) {
  const r = await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lon}`);
  if (!r.ok) throw new Error("Error consultando la elevación");
  const d = await r.json();
  return d.elevation[0];
}
