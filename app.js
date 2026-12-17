"use strict";
const KEY = "ahorro-diario-registros-v1";

function cargar() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch (e) { return []; }
}
function guardar(r) { localStorage.setItem(KEY, JSON.stringify(r)); }
function hoyISO() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function dinero(n) { return "$" + n.toFixed(2); }

let registros = cargar();

function renderGrafico() {
  const cont = document.getElementById("grafico");
  if (!registros.length) {
    cont.innerHTML = '<p class="muted">Guarda tu primer depósito y aquí verás cómo crece 📈</p>';
    return;
  }
  const porDia = {};
  for (const r of registros) porDia[r.fecha] = (porDia[r.fecha] || 0) + r.monto;
  const fechas = Object.keys(porDia).sort();
  const inicio = new Date(fechas[0] + "T12:00:00");
  const hoy = new Date(hoyISO() + "T12:00:00");
  const puntos = [];
  let acumulado = 0;
  for (let d = new Date(inicio); d <= hoy; d.setDate(d.getDate() + 1)) {
    const iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    acumulado += porDia[iso] || 0;
    puntos.push({ fecha: new Date(d), total: acumulado });
  }
  if (puntos.length < 2) {
    cont.innerHTML = '<p class="muted">Guarda tu primer depósito y aquí verás cómo crece 📈</p>';
    return;
  }
  const W = 460, H = 220, padL = 52, padR = 14, padT = 16, padB = 34;
  const maxY = Math.max(...puntos.map(p => p.total)) * 1.1 || 1;
  const x = i => padL + (W - padL - padR) * i / (puntos.length - 1);
  const y = v => H - padB - (H - padT - padB) * v / maxY;
  const linea = puntos.map((p, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(p.total).toFixed(1)).join(" ");
  const area = linea + " L" + x(puntos.length - 1).toFixed(1) + " " + (H - padB) + " L" + padL + " " + (H - padB) + " Z";
  const fmtFecha = d => d.toLocaleDateString("es", { day: "numeric", month: "short" });
  let ejes = "";
  for (let i = 0; i <= 4; i++) {
    const v = maxY * i / 4, yy = y(v);
    ejes += '<line x1="' + padL + '" y1="' + yy + '" x2="' + (W - padR) + '" y2="' + yy + '" stroke="#2a2a35" stroke-width="1"/>' +
      '<text x="' + (padL - 6) + '" y="' + (yy + 4) + '" fill="#b8b2a0" font-size="11" text-anchor="end">$' + Math.round(v) + "</text>";
  }
  const idxFechas = [...new Set([0, Math.floor((puntos.length - 1) / 2), puntos.length - 1])];
  for (const i of idxFechas) {
    ejes += '<text x="' + x(i) + '" y="' + (H - 12) + '" fill="#b8b2a0" font-size="11" text-anchor="middle">' + fmtFecha(puntos[i].fecha) + "</text>";
  }
  const ultimo = puntos[puntos.length - 1];
  cont.innerHTML =
    '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Gráfico de ahorro acumulado">' +
    ejes +
    '<path d="' + area + '" fill="#e8c15a" opacity="0.15"/>' +
    '<path d="' + linea + '" fill="none" stroke="#e8c15a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<circle cx="' + x(puntos.length - 1) + '" cy="' + y(ultimo.total) + '" r="5" fill="#e8c15a"/>' +
    '<text x="' + (x(puntos.length - 1) - 4) + '" y="' + (y(ultimo.total) - 10) + '" fill="#e8c15a" font-size="13" font-weight="700" text-anchor="end">' + dinero(ultimo.total) + "</text>" +
    "</svg>";
}

function render() {
  const hoy = hoyISO();
  const dia = new Date().getDate();
  const total = registros.reduce((s, r) => s + r.monto, 0);
  const mesActual = hoy.slice(0, 7);
  const totalMes = registros.filter(r => r.fecha.slice(0, 7) === mesActual).reduce((s, r) => s + r.monto, 0);
  document.getElementById("totalAcumulado").textContent = dinero(total);
  document.getElementById("totalMes").textContent = dinero(totalMes);

  const yaHoy = registros.some(r => r.fecha === hoy && r.tipo === "dia");
  document.getElementById("hoyTitulo").textContent = "Hoy es día " + dia;
  document.getElementById("hoyTexto").textContent = yaHoy
    ? "Ya guardaste los " + dinero(dia) + " de hoy. Puedes agregar extra si quieres."
    : "Hoy te toca guardar " + dinero(dia) + ".";
  const btn = document.getElementById("btnHoy");
  btn.textContent = yaHoy ? "✓ Depósito de hoy listo" : "Guardar " + dinero(dia) + " de hoy";
  btn.disabled = yaHoy;

  renderGrafico();

  const cont = document.getElementById("historial");
  if (!registros.length) {
    cont.innerHTML = '<p class="muted">Todavía no hay depósitos. Empieza hoy 💪</p>';
    return;
  }
  const ordenados = [...registros].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);
  let html = "", mesPrevio = "";
  for (const r of ordenados) {
    const mes = r.fecha.slice(0, 7);
    if (mes !== mesPrevio) {
      if (mesPrevio) html += "</div>";
      const nombreMes = new Date(r.fecha + "T12:00:00").toLocaleDateString("es", { month: "long", year: "numeric" });
      const sumaMes = registros.filter(x => x.fecha.slice(0, 7) === mes).reduce((s, x) => s + x.monto, 0);
      html += '<div class="mes"><h3>' + nombreMes + " · " + dinero(sumaMes) + "</h3>";
      mesPrevio = mes;
    }
    const fechaTxt = new Date(r.fecha + "T12:00:00").toLocaleDateString("es", { weekday: "short", day: "numeric", month: "short" });
    html += '<div class="item"><span><span class="fecha">' + fechaTxt + "</span> · " +
      (r.tipo === "dia" ? "Día " + Number(r.fecha.slice(8, 10)) : "Extra") +
      '</span><span><span class="monto">' + dinero(r.monto) + '</span>' +
      '<button class="borrar" data-id="' + r.id + '" aria-label="Borrar registro">✕</button></span></div>';
  }
  html += "</div>";
  cont.innerHTML = html;
  cont.querySelectorAll(".borrar").forEach(b => b.addEventListener("click", () => {
    if (confirm("¿Borrar este registro?")) {
      registros = registros.filter(r => r.id !== Number(b.dataset.id));
      guardar(registros);
      render();
    }
  }));
}

document.getElementById("btnHoy").addEventListener("click", () => {
  registros.push({ id: Date.now(), fecha: hoyISO(), monto: new Date().getDate(), tipo: "dia" });
  guardar(registros);
  render();
});
document.getElementById("btnExtra").addEventListener("click", () => {
  const input = document.getElementById("extraInput");
  const monto = parseFloat(input.value);
  if (!monto || monto <= 0) { alert("Escribe una cantidad mayor que cero."); return; }
  registros.push({ id: Date.now(), fecha: hoyISO(), monto: Math.round(monto * 100) / 100, tipo: "extra" });
  guardar(registros);
  input.value = "";
  render();
});

render();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
