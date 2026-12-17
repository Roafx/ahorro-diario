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
