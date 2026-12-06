// Investigacion de expresiones regulares: validaciones y probador libre.
// No se utilizan atributos required, pattern ni type="email".
var CAMPOS = [
  { id: "correo", n: "Correo electrónico", re: /^[\w.%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/, ej: "alex@udb.edu.sv", ay: "usuario@dominio.ext" },
  { id: "tel", n: "Teléfono de El Salvador", re: /^[267]\d{3}-?\d{4}$/, ej: "7123-4567", ay: "8 dígitos, inicia con 2, 6 o 7; guion opcional" },
  { id: "dui", n: "DUI (formato)", re: /^\d{8}-\d$/, ej: "01234567-8", ay: "8 dígitos, guion y dígito verificador" },
  { id: "carnet", n: "Carnet universitario (ejemplo)", re: /^[A-Z]{2}\d{6}$/, ej: "AB123456", ay: "2 letras mayúsculas + 6 dígitos" },
  { id: "pass", n: "Contraseña segura", re: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/, ej: "Clave#2026", ay: "mín. 8 caracteres con minúscula, mayúscula, número y símbolo", pw: true },
  { id: "url", n: "Sitio web (URL)", re: /^https?:\/\/[\w-]+(\.[\w-]+)+(\/\S*)?$/, ej: "https://github.com", ay: "debe iniciar con http:// o https://" }
];

var box = document.getElementById("campos");
CAMPOS.forEach(function (c) {
  var d = document.createElement("div");
  d.className = "row";
  d.innerHTML = '<label for="' + c.id + '">' + c.n + '</label>' +
    '<input type="' + (c.pw ? "password" : "text") + '" id="' + c.id + '" placeholder="Ej: ' + c.ej + '" autocomplete="off">' +
    '<div class="msg" id="m_' + c.id + '" aria-live="polite"></div><code>' + c.re.toString().replace(/</g, "&lt;") + '</code>';
  box.appendChild(d);
  document.getElementById(c.id).addEventListener("input", function () { valida(c); });
});

function valida(c) {
  var input = document.getElementById(c.id);
  var mensaje = document.getElementById("m_" + c.id);
  var valor = input.value.trim();
  if (valor === "") {
    input.className = "";
    mensaje.className = "msg";
    mensaje.textContent = "";
    return null;
  }
  var valido = c.re.test(valor);
  input.className = valido ? "ok" : "bad";
  mensaje.className = "msg " + (valido ? "ok" : "bad");
  mensaje.textContent = valido ? "✔ Formato válido" : "✘ Formato inválido: " + c.ay;
  return valido;
}

document.getElementById("btnTodo").addEventListener("click", function () {
  var bien = 0, mal = 0, vacios = 0;
  CAMPOS.forEach(function (c) {
    var resultado = valida(c);
    if (resultado === null) vacios++;
    else if (resultado) bien++;
    else mal++;
  });
  var resumen = document.getElementById("resumen");
  resumen.className = "msg " + (mal || vacios ? "bad" : "ok");
  resumen.textContent = bien + " válidos, " + mal + " inválidos, " + vacios + " vacíos.";
});

function esc(texto) {
  return texto.replace(/[&<>"']/g, function (caracter) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[caracter];
  });
}

// Respeta exactamente las banderas seleccionadas; sin g muestra solo la primera coincidencia.
function probar() {
  var patron = document.getElementById("pat").value;
  var texto = document.getElementById("txt").value;
  var banderas = "";
  document.querySelectorAll(".flags input:checked").forEach(function (opcion) { banderas += opcion.value; });

  var error = document.getElementById("err");
  var salida = document.getElementById("res");
  var lista = document.getElementById("lista");
  var contador = document.getElementById("cnt");
  error.textContent = "";
  error.className = "msg";
  lista.innerHTML = "";
  salida.textContent = "";
  contador.textContent = "0";

  if (patron === "") {
    salida.textContent = texto;
    error.textContent = "Escribe una expresión regular para comenzar.";
    return;
  }

  var regex;
  try {
    regex = new RegExp(patron, banderas);
  } catch (e) {
    error.className = "msg bad";
    error.textContent = "Expresión inválida: " + e.message;
    return;
  }

  var html = "", ultimo = 0, cantidad = 0, coincidencia;
  while ((coincidencia = regex.exec(texto)) !== null) {
    // Evita ciclos infinitos cuando el patrón puede coincidir con una cadena vacía.
    if (coincidencia[0] === "") {
      regex.lastIndex++;
      if (regex.lastIndex > texto.length) break;
      continue;
    }
    cantidad++;
    html += esc(texto.slice(ultimo, coincidencia.index)) + "<mark>" + esc(coincidencia[0]) + "</mark>";
    ultimo = coincidencia.index + coincidencia[0].length;

    var item = document.createElement("li");
    item.textContent = '"' + coincidencia[0] + '" en posición ' + coincidencia.index +
      (coincidencia.length > 1 ? " · grupos: " + coincidencia.slice(1).map(function (grupo) { return grupo === undefined ? "—" : grupo; }).join(", ") : "");
    lista.appendChild(item);
    if (!regex.global) break;
  }

  salida.innerHTML = html + esc(texto.slice(ultimo));
  contador.textContent = String(cantidad);
  error.className = "msg " + (cantidad ? "ok" : "bad");
  error.textContent = cantidad ? "Se encontraron " + cantidad + " coincidencia(s)." : "No se encontraron coincidencias.";
}

["pat", "txt"].forEach(function (id) { document.getElementById(id).addEventListener("input", probar); });
document.querySelectorAll(".flags input").forEach(function (opcion) { opcion.addEventListener("change", probar); });
probar();

function tab(numero) {
  document.getElementById("p1").className = numero === 1 ? "" : "hide";
  document.getElementById("p2").className = numero === 2 ? "" : "hide";
  document.getElementById("t1").className = numero === 1 ? "on" : "";
  document.getElementById("t2").className = numero === 2 ? "on" : "";
}
document.getElementById("t1").addEventListener("click", function () { tab(1); });
document.getElementById("t2").addEventListener("click", function () { tab(2); });
