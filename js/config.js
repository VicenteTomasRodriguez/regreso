/* ============================================================
   EL REGRESO — archivo de configuración
   Aquí cambias fechas, textos, canciones y fotos.
   No hace falta tocar nada más.
   ============================================================ */
window.CONFIG = {

  titulo: "El Regreso",
  subtitulo: "Cuaderno de bitácora de una distancia que se acaba",

  // Fechas (con zona horaria de Chile: -03:00 en verano)
  salida:  "2026-12-11T12:00:00-03:00",   // el día que te fuiste
  llegada: "2027-03-16T12:00:00-03:00",   // el día que llegas (cámbiala cuando sepas el vuelo)

  // Los dos lugares y sus horas en vivo
  origen:  { nombre: "Bartlett, N.H.", tz: "America/New_York" },
  destino: { nombre: "Viña del Mar",   tz: "America/Santiago" },

  // Las fotos van en la carpeta img/ como f01.jpg ... f20.jpg (grandes) y m01.jpg ... m20.jpg (medianas).
  // Cada reloj usa una foto de fondo distinta (el número es el de la foto).
  fondos: {
    principal: 12,
    semanas: 15,
    dias: 4,
    horas: 16,
    minutos: 20,
    segundos: 13,
    dormidas: 18,
    finesDeSemana: 1,
    domingos: 5,
    progreso: 7
  },

  // Texto bajo cada polaroid del corcho (en el orden de las fotos 1..20).
  // Déjalo vacío ("") para que no lleve texto. Si es null, se usa la fecha de la foto.
  fotosPie: [
    "13 ago 2026", "18 ago 2026", "7 sep 2026", "25 oct 2026", "6 nov 2026",
    "12 jul 2026", "12 jul 2026", "10 oct 2026", "10 oct 2026", "26 oct 2026",
    "26 oct 2026", "26 oct 2026", "26 oct 2026", "26 oct 2026", "26 oct 2026",
    "26 oct 2026", "26 oct 2026", "26 oct 2026", "26 oct 2026", "11 dic 2026"
  ],

  // Ruta del mapa
  ruta: [
    { nombre: "Bartlett", lon: -71.28, lat: 44.08 },
    { nombre: "Boston",   lon: -71.06, lat: 42.36 },
    { nombre: "Santiago", lon: -70.65, lat: -33.45 },
    { nombre: "Viña del Mar", lon: -71.55, lat: -33.02 }
  ],

  /* ----------------------------------------------------------
     HITOS (las cartas selladas). Se abren solas en su fecha.
     "cuando" puede ser uno de:
        { pct: 25 }                  → cuando llevamos el 25 % del camino
        { transcurridos: {dias: 7} } → cuando pasaron 7 días
        { faltan: {dias: 28} }       → cuando faltan 28 días  (también {horas: 100})
     "cancion": { titulo, artista, url }  → url es opcional.
        Si no pones url, abre la búsqueda de la canción en Spotify.
        Pega aquí el link exacto cuando lo tengas.
     ---------------------------------------------------------- */
  hitos: [
    { titulo: "Ya pasó la primera semana",
      cuando: { transcurridos: { dias: 7 } },
      mensaje: "Siete días menos. Lo más difícil de empezar ya quedó atrás.",
      cancion: { titulo: "La Graciosa", artista: "Quevedo" } },

    { titulo: "Llevamos un 10 %",
      cuando: { pct: 10 },
      mensaje: "Un décimo del camino recorrido. Cada día que pasa es uno que ya no falta.",
      cancion: { titulo: "BIMEL", artista: "Álvaro Díaz" } },

    { titulo: "Llevamos un 25 %",
      cuando: { pct: 25 },
      mensaje: "Un cuarto del viaje. Ya casi se siente cuesta abajo.",
      cancion: { titulo: "Al Golpito", artista: "Quevedo" } },

    { titulo: "Faltan 10 semanas",
      cuando: { faltan: { dias: 70 } },
      mensaje: "Diez semanas. Dicho así suena a poquito, ¿no?",
      cancion: { titulo: "Por Qué Será", artista: "Lucho RK" } },

    { titulo: "Llevamos un 33 %",
      cuando: { pct: 33.33 },
      mensaje: "Un tercio completo. Lo que queda es menos que lo que ya vivimos separados.",
      cancion: { titulo: "Galdar", artista: "Quevedo" } },

    { titulo: "Faltan 8 semanas",
      cuando: { faltan: { dias: 56 } },
      mensaje: "Dos meses justos. Empieza a oler a reencuentro.",
      cancion: { titulo: "Tu Jardín con Enanitos", artista: "Melendi" } },

    { titulo: "¡Llevamos la mitad!",
      cuando: { pct: 50 },
      mensaje: "El punto medio. Desde hoy, cada día es uno más cerca de mí y uno menos lejos de ti.",
      cancion: { titulo: "Romeo y Julieta", artista: "Eladio Carrión, Quevedo" } },

    { titulo: "Faltan 6 semanas",
      cuando: { faltan: { dias: 42 } },
      mensaje: "Seis semanas. Ya se pueden contar con los dedos de las manos... y un poco más.",
      cancion: { titulo: "Aire", artista: "Lucho RK" } },

    { titulo: "Llevamos un 66 %",
      cuando: { pct: 66.66 },
      mensaje: "Dos tercios del camino. La meta ya se ve desde aquí.",
      cancion: { titulo: "Mil Vidas", artista: "Mora" } },

    { titulo: "Faltan 4 semanas",
      cuando: { faltan: { dias: 28 } },
      mensaje: "Un mes. Cuatro semanas. Treinta noches o menos.",
      cancion: { titulo: "La NASA", artista: "Sech, Jay Wheeler" } },

    { titulo: "Llevamos un 75 %",
      cuando: { pct: 75 },
      mensaje: "Tres cuartos recorridos. Ya casi, ya casi, ya casi.",
      cancion: { titulo: "Contigo", artista: "Lucho RK" } },

    { titulo: "Faltan 100 horas",
      cuando: { faltan: { horas: 100 } },
      mensaje: "Cien horas. Ahora sí, la cuenta regresiva de verdad.",
      cancion: { titulo: "La Propuesta", artista: "Rels B" } },

    { titulo: "Faltan 3 días",
      cuando: { faltan: { dias: 3 } },
      mensaje: "Tres días. Ve preparando los abrazos, que van a ser muchos.",
      cancion: { titulo: "INAROW62", artista: "Álvaro Díaz" } },

    { titulo: "Falta 1 día",
      cuando: { faltan: { dias: 1 } },
      mensaje: "Mañana. Mañana. ¡MAÑANA!",
      cancion: { titulo: "WELTiTA", artista: "Bad Bunny" } },

    { titulo: "¡Hoy llego!",
      cuando: { faltan: { dias: 0 } },
      tipo: "cupon",
      mensaje: "Se acabó la distancia.",
      cancion: { titulo: "M.A.I", artista: "Milo J" },
      cupon: {
        titulo: "Cupón de besos",
        detalle: "Válido por 100 besos",
        condicion: "Canjeable al aterrizar. Sin fecha de vencimiento. No acumulable con abrazos (pero sí compatible)."
      } }
  ]
};
