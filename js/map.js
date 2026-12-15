/* Mapa tipo carta náutica antigua: dibuja América, la ruta y el aeroplano. */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const LON0 = -90, LON1 = -30, LAT0 = 50, LAT1 = -45, K = 8.2;
  const W = (LON1 - LON0) * K, H = (LAT0 - LAT1) * K;
  const px = (lon) => (lon - LON0) * K;
  const py = (lat) => (LAT0 - lat) * K;

  // Costa simplificada de América (lon, lat). Se recorta con el borde del mapa.
  const TIERRA = [
    [-67,45],[-70,43.7],[-70.7,42.4],[-70,41.7],[-72,41.2],[-74,40.5],[-74,39.5],[-75.5,38],[-75.5,35.2],
    [-77.5,34],[-79.5,33],[-81,31.5],[-81.4,30.3],[-80.5,28],[-80.1,25.8],[-81.2,25.2],[-82.2,26.7],
    [-82.8,28.5],[-84,30],[-86,30.3],[-89,30.2],[-89.4,29],[-91,29.3],[-94,29.6],[-97,27.8],[-97.4,25.5],
    [-97.7,22],[-96,19],[-94,18.2],[-91,18.8],[-90.5,21],[-87,21.5],[-87.5,18.5],[-88.3,16],[-84,15.9],
    [-83.2,15],[-83.7,11.5],[-83.5,10],[-82,9],[-80,9.2],[-79,9.5],[-77.5,8.5],[-75.5,10.8],[-72,12],
    [-71.5,11],[-68,10.5],[-64,10.6],[-60,8],[-55,5.8],[-51,4],[-50,0],[-48.5,-1],[-44,-2.5],[-40,-2.8],
    [-35,-5.5],[-35,-7],[-37,-11],[-39,-15],[-41,-22],[-44.5,-23],[-48.5,-27],[-53,-34],[-57,-36],
    [-62,-39],[-65,-41],[-68,-46],[-72,-47],[-73.5,-42],[-73.5,-37],[-71.5,-33],[-71.5,-30],
    [-70.5,-23],[-70.3,-18.4],[-75,-14],[-77,-12],[-81,-6],[-80,-2],[-79.5,1],[-77.5,4],[-77.3,7.5],
    [-78.5,8.5],[-80.5,7.5],[-83,8.3],[-85.7,10],[-87.5,13],[-91,14],[-94,16],[-100,17],[-120,20],
    [-120,52],[-58,52],[-56,51],[-55.5,49.5],[-53,46.7],[-56,47.3],[-60,46.3],[-61.5,45],[-64,44],[-66,43.7]
  ];

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function construir(svg, ruta) {
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = "";
    const defs = el("defs", {}, svg);
    const clip = el("clipPath", { id: "recorte" }, defs);
    el("rect", { x: 0, y: 0, width: W, height: H }, clip);
    const hatch = el("pattern", { id: "rayado", width: 6, height: 6, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
    el("line", { x1: 0, y1: 0, x2: 0, y2: 6, stroke: "#8a5f1a", "stroke-width": 1, opacity: .35 }, hatch);

    const g = el("g", { "clip-path": "url(#recorte)" }, svg);

    // Cuadrícula de latitud/longitud
    const rejilla = el("g", { stroke: "#6b4713", "stroke-width": .6, opacity: .35, "stroke-dasharray": "2 4" }, g);
    for (let lon = -90; lon <= -30; lon += 10) el("line", { x1: px(lon), y1: 0, x2: px(lon), y2: H }, rejilla);
    for (let lat = 50; lat >= -40; lat -= 10) el("line", { x1: 0, y1: py(lat), x2: W, y2: py(lat) }, rejilla);
    for (let lon = -80; lon <= -40; lon += 10) {
      const t = el("text", { x: px(lon) + 3, y: H - 6, "font-size": 9, fill: "#5a4126" }, g);
      t.textContent = Math.abs(lon) + "°O";
    }
    for (let lat = 40; lat >= -40; lat -= 10) {
      const t = el("text", { x: W - 4, y: py(lat) - 3, "font-size": 9, fill: "#5a4126", "text-anchor": "end" }, g);
      t.textContent = Math.abs(lat) + "°" + (lat >= 0 ? "N" : "S");
    }

    // Tierra con ondas de agua alrededor
    const pts = TIERRA.map(([lo, la]) => px(lo).toFixed(1) + "," + py(la).toFixed(1)).join(" ");
    [[16, .10], [11, .14], [6, .20]].forEach(([w, o]) =>
      el("polygon", { points: pts, fill: "none", stroke: "#8a5f1a", "stroke-width": w, "stroke-linejoin": "round", opacity: o }, g));
    el("polygon", { points: pts, fill: "#d3b373", stroke: "none" }, g);
    el("polygon", { points: pts, fill: "url(#rayado)", stroke: "none" }, g);
    el("polygon", { points: pts, fill: "none", stroke: "#3a2610", "stroke-width": 1.6, "stroke-linejoin": "round" }, g);

    // Nombres de océanos y tierras
    const rot = (x, y, a, txt, size, op) => {
      const t = el("text", { x, y, "font-size": size, fill: "#4a3016", opacity: op, "text-anchor": "middle", "font-style": "italic", transform: `rotate(${a} ${x} ${y})`, "letter-spacing": 4 }, g);
      t.textContent = txt;
    };
    rot(px(-45), py(30), -8, "OCÉANO ATLÁNTICO", 15, .6);
    rot(px(-83.5), py(-20), -90, "OCÉANO PACÍFICO", 13, .6);
    rot(px(-60), py(-12), 0, "BRASIL", 15, .5);
    rot(px(-70), py(-1), 0, "AMÉRICA DEL SUR", 11, .45);
    rot(px(-80), py(38), 0, "ESTADOS UNIDOS", 12, .5);

    // Rosa de los vientos
    const rx = W - 78, ry = H - 140;
    const rosa = el("g", { transform: `translate(${rx} ${ry})`, opacity: .85 }, g);
    el("circle", { r: 40, fill: "none", stroke: "#3a2610", "stroke-width": 1.2 }, rosa);
    el("circle", { r: 33, fill: "none", stroke: "#3a2610", "stroke-width": .6, "stroke-dasharray": "2 3" }, rosa);
    el("polygon", { points: "0,-46 6,-6 0,0 -6,-6", fill: "#b07d00", stroke: "#3a2610", "stroke-width": 1 }, rosa);
    el("polygon", { points: "0,46 6,6 0,0 -6,6", fill: "#3a2610" }, rosa);
    el("polygon", { points: "46,0 6,-6 0,0 6,6", fill: "#3a2610" }, rosa);
    el("polygon", { points: "-46,0 -6,-6 0,0 -6,6", fill: "#3a2610" }, rosa);
    const n = el("text", { y: -52, "font-size": 13, "text-anchor": "middle", fill: "#3a2610", "font-weight": "bold" }, rosa);
    n.textContent = "N";

    // Ruta
    const P = ruta.map((r) => [px(r.lon), py(r.lat)]);
    const bulto = 95; // cuánto se curva el vuelo hacia el Atlántico
    const cx = (P[1][0] + P[2][0]) / 2 + bulto, cy = (P[1][1] + P[2][1]) / 2;
    const d = `M${P[0][0]},${P[0][1]} L${P[1][0]},${P[1][1]} Q${cx},${cy} ${P[2][0]},${P[2][1]} L${P[3][0]},${P[3][1]}`;
    const resto = el("path", { id: "rutaResto", d, fill: "none", stroke: "#3a2610", "stroke-width": 2.2, "stroke-dasharray": "2 7", "stroke-linecap": "round" }, g);
    const hecho = el("path", { d, fill: "none", stroke: "#e0a40c", "stroke-width": 4, "stroke-linecap": "round", filter: "drop-shadow(0 0 3px rgba(255,194,26,.9))" }, g);
    const total = resto.getTotalLength();
    hecho.setAttribute("stroke-dasharray", `0 ${total}`);

    // Ciudades
    const ciudad = (i, dx, dy, anchor, nombre) => {
      const [x, y] = P[i];
      el("circle", { cx: x, cy: y, r: 5, fill: "#f2b705", stroke: "#3a2610", "stroke-width": 1.8 }, g);
      const t = el("text", { x: x + dx, y: y + dy, "font-size": 12.5, fill: "#2a1b0d", "text-anchor": anchor, "font-weight": "bold" }, g);
      t.textContent = nombre;
    };
    ciudad(0, 12, -6, "start", "Bartlett, N.H.");
    ciudad(1, 12, 15, "start", "Boston");
    ciudad(2, 12, 4, "start", "Santiago (aeropuerto)");
    ciudad(3, -12, 4, "end", "Viña del Mar");

    // Aeroplano
    const avion = el("g", { class: "avion" }, g);
    const pulso = el("circle", { r: 14, fill: "#ffc21a", opacity: .6, class: "pulso" }, avion);
    el("polygon", {
      points: "16,0 4,-2 -2,-14 -6,-14 -4,-2 -13,-2 -16,-7 -19,-7 -17,0 -19,7 -16,7 -13,2 -4,2 -6,14 -2,14 4,2",
      fill: "#2a1b0d", stroke: "#ffd54a", "stroke-width": 1.2, "stroke-linejoin": "round"
    }, avion);

    construir.estado = { resto, hecho, avion, total };
  }

  function actualizar(p) {
    const e = construir.estado;
    if (!e) return;
    p = Math.max(0, Math.min(1, p));
    const L = e.total * p;
    e.hecho.setAttribute("stroke-dasharray", `${L} ${e.total}`);
    const a = e.resto.getPointAtLength(L);
    const b = e.resto.getPointAtLength(Math.min(e.total, L + 2));
    const c = e.resto.getPointAtLength(Math.max(0, L - 2));
    const ang = (Math.atan2(b.y - c.y, b.x - c.x) * 180) / Math.PI;
    e.avion.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${ang}) scale(1.05)`);
  }

  window.Mapa = { construir: (svg, ruta) => construir(svg, ruta), actualizar };
})();
