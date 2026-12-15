/* El Regreso — lógica de relojes, hitos, corcho y celebración. */
(function () {
  "use strict";
  const C = window.CONFIG;
  const DIA = 864e5, HORA = 36e5, MIN = 6e4;
  const $ = (s, r = document) => r.querySelector(s);
  const pad = (n, l = 2) => String(n).padStart(l, "0");

  /* ---------- Tiempo (con ?now=2027-02-01T12:00 para probar) ---------- */
  const salida = new Date(C.salida).getTime();
  const llegada = new Date(C.llegada).getTime();
  const override = new URLSearchParams(location.search).get("now");
  const desfase = override ? new Date(override).getTime() - Date.now() : 0;
  const ahora = () => Date.now() + desfase;

  function guardar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function leer(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

  /* ---------- Engranajes decorativos ---------- */
  function engranaje(r, dientes, alto) {
    let d = "";
    const paso = (Math.PI * 2) / dientes;
    for (let i = 0; i < dientes; i++) {
      const a = i * paso;
      const pts = [[a, r], [a + paso * .18, r], [a + paso * .28, r + alto], [a + paso * .58, r + alto], [a + paso * .68, r]];
      pts.forEach(([ang, rad], j) => { d += (i === 0 && j === 0 ? "M" : "L") + (Math.cos(ang) * rad).toFixed(1) + "," + (Math.sin(ang) * rad).toFixed(1); });
    }
    return d + "Z";
  }
  (function gears() {
    const cont = $(".gears");
    const mk = (cls, r, n, h) => {
      const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const size = (r + h) * 2 + 4;
      s.setAttribute("viewBox", `${-size / 2} ${-size / 2} ${size} ${size}`);
      s.setAttribute("class", cls);
      s.innerHTML = `<path d="${engranaje(r, n, h)}"/><circle r="${r * .72}"/><circle r="${r * .16}"/>` +
        [0, 1, 2, 3, 4, 5].map(i => `<line x1="0" y1="0" x2="${(Math.cos(i * Math.PI / 3) * r * .72).toFixed(1)}" y2="${(Math.sin(i * Math.PI / 3) * r * .72).toFixed(1)}"/>`).join("");
      cont.appendChild(s);
    };
    mk("g1", 80, 18, 16); mk("g2", 60, 14, 13); mk("g3", 78, 16, 15);
  })();

  /* ---------- Números mecánicos (odómetro) ---------- */
  function Numero(minDigitos) {
    minDigitos = minDigitos || 1;
    const el = document.createElement("span");
    el.className = "dg";
    let firma = "", cols = [];
    function fmt(n) {
      let s = String(Math.max(0, Math.floor(n))).padStart(minDigitos, "0");
      return s;
    }
    function set(n, separar) {
      const s = fmt(n);
      const f = s.length + "|" + !!separar;
      if (f !== firma) {
        firma = f; el.innerHTML = ""; cols = [];
        for (let i = 0; i < s.length; i++) {
          const resto = s.length - i;
          if (separar && i > 0 && resto % 3 === 0) { const p = document.createElement("i"); p.textContent = "."; p.style.cssText = "font-style:normal;align-self:flex-end;margin:0 1px;opacity:.8"; el.appendChild(p); }
          const col = document.createElement("span"); col.className = "dg-col";
          const tira = document.createElement("span"); tira.className = "dg-tira";
          for (let k = 0; k < 10; k++) { const t = document.createElement("span"); t.textContent = k; tira.appendChild(t); }
          tira.style.transform = `translateY(${-(+s[i]) * 1.15}em)`;
          col.appendChild(tira); el.appendChild(col); cols.push(tira);
        }
        el.style.fontSize = s.length > 5 ? (5.4 / s.length).toFixed(2) + "em" : "";
      } else {
        cols.forEach((t, i) => { t.style.transform = `translateY(${-(+s[i]) * 1.15}em)`; });
      }
    }
    return { el, set };
  }

  /* ---------- Cálculos de calendario ---------- */
  function sumarMeses(fecha, k) {
    const d = new Date(fecha), dia = d.getDate();
    d.setDate(1); d.setMonth(d.getMonth() + k);
    const ult = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(dia, ult));
    return d;
  }
  function partes(ms) {
    const ahoraD = new Date(ahora()), fin = new Date(llegada);
    if (ms <= 0) return { m: 0, d: 0, h: 0, mi: 0, s: 0 };
    let m = 0;
    while (sumarMeses(ahoraD, m + 1) <= fin) m++;
    let resto = llegada - sumarMeses(ahoraD, m).getTime();
    const d = Math.floor(resto / DIA); resto -= d * DIA;
    const h = Math.floor(resto / HORA); resto -= h * HORA;
    const mi = Math.floor(resto / MIN); resto -= mi * MIN;
    return { m, d, h, mi, s: Math.floor(resto / 1000) };
  }
  function diaLocal(ts, tz) { // número de día en la zona dada
    const p = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date(ts));
    const g = (t) => +p.find(x => x.type === t).value;
    return Date.UTC(g("year"), g("month") - 1, g("day")) / DIA;
  }
  function contarDias(desde, hasta, dow) { // días de la semana "dow" en [desde, hasta)
    let n = 0;
    for (let d = desde; d < hasta; d++) if (new Date(d * DIA).getUTCDay() === dow) n++;
    return n;
  }
  const fmtFecha = (ts, tz) => new Intl.DateTimeFormat("es-CL", { timeZone: tz || C.destino.tz, day: "numeric", month: "short", year: "numeric" }).format(new Date(ts)).replace(/\./g, "");
  const fmtCorto = (ts) => new Intl.DateTimeFormat("es-CL", { timeZone: C.destino.tz, day: "numeric", month: "short" }).format(new Date(ts)).replace(/\./g, "");
  const pctStr = (p) => (p * 100).toFixed(1).replace(".", ",");
  const unidad = (n, s, p) => n + " " + (n === 1 ? s : p);

  /* ---------- Cabecera ---------- */
  document.title = C.titulo;
  $("#titulo").textContent = C.titulo;
  $("#subtitulo").textContent = C.subtitulo;
  $("#origenNombre").textContent = C.origen.nombre;
  $("#destinoNombre").textContent = C.destino.nombre;
  const horaFmt = (tz) => new Intl.DateTimeFormat("es-CL", { timeZone: tz, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
  const fOri = horaFmt(C.origen.tz), fDes = horaFmt(C.destino.tz);
  $("#fechasLinea").textContent =
    "Salida: " + fmtFecha(salida) + "  ·  Llegada: " + fmtFecha(llegada) + ", " +
    new Intl.DateTimeFormat("es-CL", { timeZone: C.destino.tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(llegada)) + " (hora de Chile)";

  /* ---------- Reloj principal ---------- */
  $("#principalFoto").style.backgroundImage = `url(img/f${pad(C.fondos.principal)}.jpg)`;
  const grupos = [["m", "Meses", 1], ["d", "Días", 2], ["h", "Horas", 2], ["mi", "Minutos", 2], ["s", "Segundos", 2]];
  const principal = {};
  grupos.forEach(([k, et, md]) => {
    const g = document.createElement("div"); g.className = "grupo";
    const n = Numero(md); principal[k] = n;
    const l = document.createElement("span"); l.className = "grupo-et"; l.textContent = et;
    g.append(n.el, l); $("#principalDigitos").appendChild(g);
  });

  /* ---------- Rejilla de relojes ---------- */
  const rejilla = $("#rejilla");
  const tiles = [];
  function tile(clave, etiqueta, opts) {
    const art = document.createElement("article"); art.className = "reloj marco";
    const foto = document.createElement("div"); foto.className = "foto-fondo";
    foto.style.backgroundImage = `url(img/m${pad(C.fondos[clave])}.jpg)`;
    const cuerpo = document.createElement("div"); cuerpo.className = "reloj-cuerpo";
    const et = document.createElement("span"); et.className = "placa"; et.textContent = etiqueta;
    let num = null, sub = document.createElement("span"); sub.className = "reloj-sub";
    if (opts && opts.anillo) {
      cuerpo.innerHTML = `<svg class="anillo" viewBox="0 0 130 130"><circle class="base" cx="65" cy="65" r="54"/><circle class="valor" cx="65" cy="65" r="54" transform="rotate(-90 65 65)" stroke-dasharray="339.3" stroke-dashoffset="339.3"/><text class="anillo-txt" x="65" y="65">0%</text></svg>`;
      cuerpo.append(sub, et);
    } else {
      const w = document.createElement("div"); w.className = "reloj-num";
      num = Numero(1); w.appendChild(num.el);
      cuerpo.append(w, sub, et);
    }
    art.append(foto, cuerpo); rejilla.appendChild(art);
    return { num, sub, cuerpo };
  }
  const T = {
    semanas: tile("semanas", "Semanas"),
    dias: tile("dias", "Días"),
    horas: tile("horas", "Horas"),
    minutos: tile("minutos", "Minutos"),
    segundos: tile("segundos", "Segundos"),
    dormidas: tile("dormidas", "Dormidas que faltan"),
    findes: tile("finesDeSemana", "Fines de semana"),
    domingos: tile("domingos", "Domingos"),
    progreso: tile("progreso", "Camino recorrido", { anillo: true })
  };

  /* ---------- Mapa ---------- */
  Mapa.construir($("#mapa"), C.ruta);

  /* ---------- Hitos ---------- */
  function momentoHito(h) {
    const c = h.cuando || {};
    if (c.pct != null) return salida + (c.pct / 100) * (llegada - salida);
    if (c.transcurridos) return salida + (c.transcurridos.dias || 0) * DIA + (c.transcurridos.horas || 0) * HORA;
    if (c.faltan) return llegada - (c.faltan.dias || 0) * DIA - (c.faltan.horas || 0) * HORA;
    return llegada;
  }
  const hitos = C.hitos.map((h, i) => Object.assign({}, h, { id: "h" + i, ts: momentoHito(h) })).sort((a, b) => a.ts - b.ts);
  const vistas = new Set((leer("vistas") || "").split(",").filter(Boolean));
  const cartasEl = $("#cartas");
  hitos.forEach((h) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "sobre cerrada";
    b.innerHTML = `<span class="sello">${h.tipo === "cupon" ? "✉" : "♥"}</span><span class="sobre-pie"><span class="sobre-titulo"></span><span class="sobre-estado"></span></span>`;
    $(".sobre-titulo", b).textContent = h.titulo;
    b.addEventListener("click", () => abrirHito(h, b));
    h.el = b; h.estadoEl = $(".sobre-estado", b);
    cartasEl.appendChild(b);
  });

  function cuentaCorta(ms) {
    const d = Math.floor(ms / DIA), hh = Math.floor((ms % DIA) / HORA), mm = Math.floor((ms % HORA) / MIN);
    if (d >= 1) return d + "d " + hh + "h";
    if (hh >= 1) return hh + "h " + mm + "min";
    return mm + "min " + Math.floor((ms % MIN) / 1000) + "s";
  }
  function refrescarHitos(t) {
    hitos.forEach((h) => {
      const abierta = t >= h.ts;
      h.abierta = abierta;
      h.el.classList.toggle("cerrada", !abierta);
      h.el.classList.toggle("abierta", abierta);
      h.el.classList.toggle("nueva", abierta && !vistas.has(h.id));
      h.estadoEl.textContent = abierta ? "Abierta · toca para leer" : "Se abre en " + cuentaCorta(h.ts - t) + " (" + fmtCorto(h.ts) + ")";
    });
  }

  const dlgCarta = $("#carta"), papel = $("#cartaPapel");
  function urlCancion(c) {
    return c.url || "https://open.spotify.com/search/" + encodeURIComponent(c.titulo + " " + c.artista);
  }
  function qrSvg(texto) {
    const q = qrcode(0, "M"); q.addData(texto); q.make();
    return q.createSvgTag({ scalable: true, margin: 0, cellSize: 4 })
      .replace(/fill="black"/g, 'fill="#2a1b0d"').replace(/fill="white"/g, 'fill="transparent"');
  }
  function abrirHito(h, boton) {
    if (!h.abierta) {
      boton.classList.remove("sacude"); void boton.offsetWidth; boton.classList.add("sacude");
      return;
    }
    vistas.add(h.id); guardar("vistas", [...vistas].join(",")); boton.classList.remove("nueva");
    papel.innerHTML = "";
    const x = document.createElement("button"); x.className = "x"; x.textContent = "✕"; x.setAttribute("aria-label", "Cerrar");
    x.onclick = () => dlgCarta.close();
    const ad = document.createElement("p"); ad.className = "adorno"; ad.textContent = "✦ ✦ ✦";
    const t = document.createElement("h3"); t.textContent = h.titulo;
    const m = document.createElement("p"); m.className = "msg"; m.textContent = h.mensaje || "";
    papel.append(x, ad, t, m);
    if (h.cupon) {
      const cu = document.createElement("div"); cu.className = "cupon";
      cu.innerHTML = '<div class="c1"></div><div class="c2"></div><div class="c3"></div><div class="c4"></div>';
      $(".c1", cu).textContent = "Cupón canjeable";
      $(".c2", cu).textContent = h.cupon.titulo; $(".c3", cu).textContent = h.cupon.detalle; $(".c4", cu).textContent = h.cupon.condicion;
      papel.appendChild(cu);
    }
    if (h.cancion) {
      const url = urlCancion(h.cancion);
      const bl = document.createElement("div"); bl.className = "cancion";
      bl.innerHTML = '<div class="tit"></div><div class="art"></div><div class="qr"></div><small>Escanéame con el celular</small><a class="boton" target="_blank" rel="noopener">Abrir en Spotify</a>';
      $(".tit", bl).textContent = "♫ " + h.cancion.titulo; $(".art", bl).textContent = h.cancion.artista;
      $(".qr", bl).innerHTML = qrSvg(url); $("a", bl).href = url;
      papel.appendChild(bl);
    }
    dlgCarta.showModal();
  }
  dlgCarta.addEventListener("click", (e) => { if (e.target === dlgCarta) dlgCarta.close(); });

  /* ---------- Corcho ---------- */
  const corcho = $("#corcho"), visor = $("#visor");
  for (let i = 1; i <= 20; i++) {
    const b = document.createElement("button"); b.type = "button"; b.className = "polaroid";
    b.style.setProperty("--r", (((i * 37) % 11) - 5) * 0.9 + "deg");
    b.style.setProperty("--y", (((i * 53) % 7) - 3) * 3 + "px");
    const img = document.createElement("img"); img.loading = "lazy"; img.decoding = "async"; img.alt = "Foto nuestra " + i; img.src = `img/m${pad(i)}.jpg`;
    let intentos = 0; // si una foto falla al cargar, la reintenta sola
    img.addEventListener("error", () => { if (intentos++ < 4) setTimeout(() => { img.src = `img/m${pad(i)}.jpg?r=${intentos}`; }, 600 * intentos); });
    const pie = document.createElement("span"); pie.textContent = (C.fotosPie && C.fotosPie[i - 1]) || "";
    b.append(img, pie);
    b.onclick = () => { $("#visorImg").src = `img/f${pad(i)}.jpg`; $("#visorPie").textContent = pie.textContent; visor.showModal(); };
    corcho.appendChild(b);
  }
  $("#visorCerrar").onclick = () => visor.close();
  visor.addEventListener("click", (e) => { if (e.target === visor || e.target.tagName === "FIGURE") visor.close(); });

  /* ---------- Actualización cada segundo ---------- */
  function tick() {
    const t = ahora();
    const ms = Math.max(0, llegada - t);
    const p = Math.max(0, Math.min(1, (t - salida) / (llegada - salida)));

    $("#origenHora").textContent = fOri.format(new Date(t));
    $("#destinoHora").textContent = fDes.format(new Date(t));

    const q = partes(ms);
    principal.m.set(q.m); principal.d.set(q.d); principal.h.set(q.h); principal.mi.set(q.mi); principal.s.set(q.s);

    const dias = Math.floor(ms / DIA), horas = Math.floor(ms / HORA), mins = Math.floor(ms / MIN);
    T.semanas.num.set(Math.floor(dias / 7)); T.semanas.sub.textContent = "y " + unidad(dias % 7, "día", "días");
    T.dias.num.set(dias); T.dias.sub.textContent = "y " + unidad(horas % 24, "hora", "horas");
    T.horas.num.set(horas, true); T.horas.sub.textContent = "y " + unidad(mins % 60, "minuto", "minutos");
    T.minutos.num.set(mins, true); T.minutos.sub.textContent = "y " + unidad(Math.floor(ms / 1000) % 60, "segundo", "segundos");
    T.segundos.num.set(Math.floor(ms / 1000), true); T.segundos.sub.textContent = "uno por uno, sin saltarse ninguno";

    const dn = diaLocal(t, C.destino.tz), dl = diaLocal(llegada, C.destino.tz);
    const noches = ms > 0 ? Math.max(0, dl - dn) : 0;
    T.dormidas.num.set(noches); T.dormidas.sub.textContent = noches === 1 ? "una sola noche más" : "noches hasta abrazarnos";
    const sab = ms > 0 ? contarDias(dn, dl, 6) : 0, dom = ms > 0 ? contarDias(dn, dl, 0) : 0;
    T.findes.num.set(sab); T.findes.sub.textContent = "sábados por pasar";
    T.domingos.num.set(dom); T.domingos.sub.textContent = "domingos por pasar";

    const anillo = $(".valor", T.progreso.cuerpo);
    anillo.setAttribute("stroke-dashoffset", (339.3 * (1 - p)).toFixed(1));
    $(".anillo-txt", T.progreso.cuerpo).textContent = pctStr(p) + "%";
    const recorridos = Math.min((llegada - salida) / DIA, Math.max(0, (t - salida) / DIA));
    T.progreso.sub.textContent = Math.floor(recorridos) + " de " + Math.round((llegada - salida) / DIA) + " días";

    $("#barraRelleno").style.width = (p * 100).toFixed(2) + "%";
    $("#barraTexto").textContent = pctStr(p) + " % del camino recorrido";

    Mapa.actualizar(p);
    $("#mapaPct").textContent = pctStr(p) + " %";
    $("#mapaDato").textContent = ms > 0 ? "Faltan " + unidad(dias, "día", "días") + " para aterrizar" : "¡Aterrizó!";

    refrescarHitos(t);
    if (ms <= 0) fiesta();
  }

  /* ---------- Celebración ---------- */
  let fiestaActiva = false;
  function fiesta() {
    if (fiestaActiva || leer("fiestaVista") === "1" && !override) return;
    fiestaActiva = true;
    const box = $("#fiesta"), cv = $("#confeti"), cx = cv.getContext("2d");
    box.hidden = false;
    const ajustar = () => { cv.width = innerWidth; cv.height = innerHeight; };
    ajustar(); addEventListener("resize", ajustar);
    const col = ["#ffc21a", "#ffd54a", "#e9c45f", "#f6f0e0", "#b8862b", "#ff8a3d"];
    const ps = Array.from({ length: 160 }, () => ({ x: Math.random() * innerWidth, y: -Math.random() * innerHeight, v: 2 + Math.random() * 4, w: 6 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: col[Math.floor(Math.random() * col.length)], s: Math.random() * 2 }));
    let raf;
    (function dibujar() {
      cx.clearRect(0, 0, cv.width, cv.height);
      ps.forEach((q) => {
        q.y += q.v; q.x += Math.sin(q.y / 40 + q.s) * 1.2; q.r += q.vr;
        if (q.y > cv.height + 20) { q.y = -20; q.x = Math.random() * cv.width; }
        cx.save(); cx.translate(q.x, q.y); cx.rotate(q.r); cx.fillStyle = q.c; cx.fillRect(-q.w / 2, -q.w / 4, q.w, q.w / 2); cx.restore();
      });
      raf = requestAnimationFrame(dibujar);
    })();
    box.onclick = () => { cancelAnimationFrame(raf); box.hidden = true; guardar("fiestaVista", "1"); };
  }

  tick();
  setInterval(tick, 1000);
})();
