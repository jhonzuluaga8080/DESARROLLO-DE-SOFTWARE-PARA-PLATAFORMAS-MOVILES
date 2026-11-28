import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./style.css";
import { Geolocation } from "@capacitor/geolocation";
import { Motion } from "@capacitor/motion";
import { supabase } from "./supabase.js";
import { getClima, getElevacion } from "./api.js";

const $ = (s) => document.querySelector(s);
const app = $("#app");
const state = { user: null, map: null, pos: null, clima: null, elev: null, accel: null, tempMarker: null };
let retryFn = null;

/* ---------- Utilidades UI ---------- */
function toast(msg, retry) {
  retryFn = retry || null;
  $("#toast-msg").textContent = msg;
  $("#toast-retry").style.display = retry ? "inline-block" : "none";
  $("#toast").classList.add("show");
  if (!retry) setTimeout(() => $("#toast").classList.remove("show"), 3000);
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pin = (cls) => L.divIcon({ className: "", html: `<div class="pin ${cls}"></div>`, iconSize: [22, 22], iconAnchor: [11, 22] });

/* ---------- Login / Registro ---------- */
function renderAuth() {
  let modo = "login";
  app.innerHTML = `
    <div class="auth">
      <div class="logo">📍</div>
      <h1>Campus Reportes</h1>
      <p class="sub">Reporta lo que necesita atención en el campus</p>
      <input id="email" type="email" placeholder="Correo" autocomplete="email" />
      <input id="pass" type="password" placeholder="Contraseña (mín. 6)" autocomplete="current-password" />
      <button id="auth-btn" class="btn primary">Ingresar</button>
      <button id="auth-toggle" class="link">¿No tienes cuenta? Regístrate</button>
      <p id="auth-msg" class="msg"></p>
    </div>`;
  const msg = $("#auth-msg");
  $("#auth-toggle").onclick = () => {
    modo = modo === "login" ? "registro" : "login";
    $("#auth-btn").textContent = modo === "login" ? "Ingresar" : "Crear cuenta";
    $("#auth-toggle").textContent = modo === "login" ? "¿No tienes cuenta? Regístrate" : "¿Ya tienes cuenta? Ingresa";
    msg.textContent = "";
  };
  $("#auth-btn").onclick = async () => {
    const email = $("#email").value.trim();
    const password = $("#pass").value;
    if (!email || password.length < 6) return (msg.textContent = "Ingresa correo y contraseña (mín. 6 caracteres).");
    msg.textContent = "Procesando...";
    const fn = modo === "login" ? supabase.auth.signInWithPassword : supabase.auth.signUp;
    const { data, error } = await fn.call(supabase.auth, { email, password });
    if (error) return (msg.textContent = error.message);
    if (modo === "registro" && !data.session) {
      msg.textContent = "Cuenta creada. Revisa tu correo para confirmarla e ingresa.";
      return;
    }
    // onAuthStateChange se encarga de mostrar el mapa
  };
}

/* ---------- Pantalla principal (mapa) ---------- */
function renderMain() {
  app.innerHTML = `
    <div id="map"></div>
    <div class="topbar"><span>📍 Campus Reportes</span><button id="logout" class="chip">Salir</button></div>
    <div class="fabs">
      <button id="locate" class="btn primary">🎯 Ubicarme</button>
      <button id="new" class="btn accent">＋ Nuevo reporte</button>
    </div>
    <div id="sheet" class="sheet"></div>
    <div id="toast" class="toast"><span id="toast-msg"></span><button id="toast-retry" class="chip">Reintentar</button></div>`;
  $("#toast-retry").onclick = () => { $("#toast").classList.remove("show"); retryFn && retryFn(); };
  $("#logout").onclick = () => supabase.auth.signOut();
  $("#locate").onclick = ubicarme;
  $("#new").onclick = abrirReporte;

  state.map = L.map("map", { zoomControl: false }).setView([3.4516, -76.532], 15);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(state.map);
  cargarReportes();
}

function agregarMarcador(r) {
  const fecha = new Date(r.created_at).toLocaleString("es-CO");
  L.marker([r.latitud, r.longitud], { icon: pin("red") }).addTo(state.map).bindPopup(`
    <b>${esc(r.categoria)}</b><br>${esc(r.descripcion)}<br>
    <small>🕒 ${fecha}<br>🌡️ ${r.temperatura_c} °C · 💧 ${r.humedad_pct} %${r.elevacion_m != null ? `<br>⛰️ ${r.elevacion_m} m` : ""}</small>`);
}

async function cargarReportes() {
  const { data, error } = await supabase.from("reportes").select("*").order("created_at");
  if (error) return toast("No se pudieron cargar los reportes", cargarReportes);
  data.forEach(agregarMarcador);
}

/* ---------- Ubicarme + clima ---------- */
async function ubicarme() {
  try {
    const p = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 });
    state.pos = { lat: p.coords.latitude, lon: p.coords.longitude };
  } catch (e) {
    return toast("No se pudo obtener la ubicación (revisa el permiso).", ubicarme);
  }
  state.map.setView([state.pos.lat, state.pos.lon], 17);
  if (state.tempMarker) state.tempMarker.remove();
  state.tempMarker = L.marker([state.pos.lat, state.pos.lon], { icon: pin("blue") }).addTo(state.map).bindPopup("Estás aquí").openPopup();
  await consultarClima();
  if ($("#sheet").classList.contains("open")) pintarSheet();
}

async function consultarClima() {
  state.clima = null; state.elev = null;
  try {
    const { lat, lon } = state.pos;
    [state.clima, state.elev] = await Promise.all([getClima(lat, lon), getElevacion(lat, lon)]);
  } catch (e) {
    toast("Falló la consulta del clima.", async () => { await consultarClima(); if ($("#sheet").classList.contains("open")) pintarSheet(); });
  }
}

/* ---------- Crear reporte (3 pasos) ---------- */
function abrirReporte() {
  state.accel = null;
  $("#sheet").classList.add("open");
  pintarSheet();
}

function pintarSheet() {
  const s = $("#sheet");
  const prevCat = $("#cat")?.value || "";
  const prevDesc = $("#desc")?.value || "";
  const clima = state.clima
    ? `🌡️ ${state.clima.temperatura_c} °C · 💧 ${state.clima.humedad_pct} % · ⛰️ ${state.elev ?? "—"} m`
    : "Sin datos de clima";
  s.innerHTML = `
    <div class="sheet-head"><h2>Nuevo reporte</h2><button id="close" class="chip">✕</button></div>
    <div class="step ${state.pos ? "ok" : ""}">
      <b>1. Ubicación</b>
      <p>${state.pos ? `${state.pos.lat.toFixed(5)}, ${state.pos.lon.toFixed(5)}<br>${clima}` : "Toca Ubicarme para capturarla."}</p>
      <button id="s-loc" class="btn small">🎯 ${state.pos ? "Actualizar" : "Ubicarme"}</button>
    </div>
    <div class="step ${state.accel ? "ok" : ""}">
      <b>2. Movimiento</b>
      <p id="accel-view">${state.accel ? `x ${state.accel.x} · y ${state.accel.y} · z ${state.accel.z}` : "Sin lectura."}</p>
      <button id="s-acc" class="btn small">📳 Capturar movimiento</button>
    </div>
    <div class="step">
      <b>3. Hallazgo</b>
      <select id="cat">
        <option value="">Categoría...</option>
        <option>Obstáculo</option><option>Infraestructura</option><option>Otro</option>
      </select>
      <textarea id="desc" rows="2" placeholder="Descripción breve"></textarea>
    </div>
    <button id="save" class="btn accent full">Guardar reporte</button>`;
  $("#cat").value = prevCat;
  $("#desc").value = prevDesc;
  $("#close").onclick = () => s.classList.remove("open");
  $("#s-loc").onclick = ubicarme;
  $("#s-acc").onclick = capturarMovimiento;
  $("#save").onclick = guardar;
}

async function capturarMovimiento() {
  const view = $("#accel-view");
  const btn = $("#s-acc");
  btn.disabled = true;
  let ultima = null;
  let handle;
  try {
    handle = await Motion.addListener("accel", (e) => {
      const a = e.accelerationIncludingGravity || e.acceleration;
      if (!a || a.x == null) return;
      ultima = { x: +a.x.toFixed(3), y: +a.y.toFixed(3), z: +a.z.toFixed(3) };
      view.textContent = `x ${ultima.x} · y ${ultima.y} · z ${ultima.z}`;
    });
  } catch (e) {
    btn.disabled = false;
    return toast("No se pudo acceder al acelerómetro.", capturarMovimiento);
  }
  view.textContent = "Mueve el teléfono...";
  await new Promise((r) => setTimeout(r, 3000));
  await handle.remove(); // detener la escucha
  btn.disabled = false;
  if (!ultima) return toast("No se recibieron datos del acelerómetro.", capturarMovimiento);
  state.accel = ultima;
  pintarSheet();
}

async function guardar() {
  const categoria = $("#cat").value;
  const descripcion = $("#desc").value.trim();
  if (!state.pos || !state.clima || !state.accel || !categoria || !descripcion) {
    return toast("Completa los 3 pasos antes de guardar.");
  }
  const fila = {
    user_id: state.user.id,
    categoria, descripcion,
    latitud: state.pos.lat, longitud: state.pos.lon,
    accel_x: state.accel.x, accel_y: state.accel.y, accel_z: state.accel.z,
    temperatura_c: state.clima.temperatura_c, humedad_pct: state.clima.humedad_pct,
    elevacion_m: state.elev,
  };
  const { data, error } = await supabase.from("reportes").insert(fila).select().single();
  if (error) return toast("Falló el guardado.", guardar);
  agregarMarcador(data);
  $("#sheet").classList.remove("open");
  state.accel = null;
  toast("✅ Reporte guardado");
}

/* ---------- Arranque ---------- */
function mostrar(session) {
  state.user = session?.user || null;
  if (state.user) renderMain();
  else renderAuth();
}
supabase.auth.getSession().then(({ data }) => mostrar(data.session));
let ultimoId = null;
supabase.auth.onAuthStateChange((_ev, session) => {
  const id = session?.user?.id || null;
  if (id !== ultimoId) { ultimoId = id; mostrar(session); }
});
