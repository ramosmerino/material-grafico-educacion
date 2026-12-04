export interface HelpTopic {
  id: string;
  /** Título de la pregunta en la página de ayuda. */
  title: string;
  /** Completa «¿No entiendes …? Haz click aquí» en el pie de la guía. */
  ask: string;
  /** Respuesta en lenguaje simple, un párrafo por elemento. */
  answer: string[];
  /** Consejo práctico, opcional. */
  tip?: string;
}

export const HELP_TOPICS: HelpTopic[] = [
  {
    id: 'formato',
    title: '¿Qué es un formato de archivo?',
    ask: 'qué es un formato',
    answer: [
      'Un formato es la «forma» en que se guarda un archivo en el computador. Igual que una receta puede estar escrita en un cuaderno, en una tarjeta o en una hoja suelta, una imagen o un documento puede guardarse de distintas maneras.',
      'Los formatos se reconocen por las letras que van al final del nombre, después de un punto. Por ejemplo: diploma.png, ficha.pdf, cartel.zip. Esas letras se llaman «extensión».',
      'Cada formato sirve para algo distinto: PNG y JPG son para imágenes, PDF es para imprimir y ZIP sirve para juntar muchos archivos en uno.',
    ],
    tip: 'Si no sabes cuál elegir: para imprimir, usa PDF. Para enviar por WhatsApp o correo, usa PNG.',
  },
  {
    id: 'pdf',
    title: '¿Qué es un PDF?',
    ask: 'qué es un PDF',
    answer: [
      'Un PDF es un documento listo para imprimir. Se ve exactamente igual en todos los computadores, celulares e impresoras, sin que se muevan las letras ni los dibujos.',
      'Se abre con el navegador (Chrome, Edge, Safari) o con programas como Adobe Reader. Normalmente basta con hacer doble clic en el archivo.',
      'En esta aplicación, el botón «Descargar PDF para imprimir» crea un PDF con todas las hojas juntas, cada una del tamaño correcto.',
    ],
    tip: 'Un PDF es difícil de modificar. Si quieres cambiar algo, vuelve a la aplicación, haz el cambio y descarga el PDF de nuevo.',
  },
  {
    id: 'png',
    title: '¿Qué es un PNG?',
    ask: 'qué es PNG',
    answer: [
      'PNG es un formato de imagen. Es una «foto» del diploma, la tarjeta o la hoja que se ve muy nítida y no pierde calidad.',
      'Sirve para enviar por WhatsApp o correo, para mostrar en una pantalla o para pegar dentro de otro documento (como Word o PowerPoint).',
      'Los PNG pueden tener fondo transparente, es decir, sin color de fondo. Por eso se recomiendan para insignias y logos.',
    ],
    tip: 'Para imprimir con mejor resultado, usa el PDF. El PNG es mejor para compartir y mostrar.',
  },
  {
    id: 'jpg',
    title: '¿Qué es un JPG?',
    ask: 'qué es JPG',
    answer: [
      'JPG (o JPEG) es otro formato de imagen. Es el que usan casi todas las fotos de celulares y cámaras.',
      'Ocupa menos espacio que un PNG, pero no puede tener fondo transparente y pierde un poquito de calidad cada vez que se guarda.',
      'La aplicación acepta tanto JPG como PNG cuando subes una imagen.',
    ],
  },
  {
    id: 'zip',
    title: '¿Qué es un ZIP?',
    ask: 'qué es un ZIP',
    answer: [
      'Un ZIP es como una caja o carpeta cerrada que guarda muchos archivos juntos en uno solo. Así descargas todos los diplomas de una vez, en vez de uno por uno.',
      'Para ver lo que hay dentro hay que abrirlo: en Windows, clic derecho y «Extraer todo»; en Mac, doble clic. Después aparece una carpeta con todos los archivos.',
    ],
    tip: 'Si solo quieres imprimir, no necesitas el ZIP: usa el PDF.',
  },
  {
    id: 'tamano-hoja',
    title: '¿Qué significa el tamaño de hoja (A4, A5, Carta)?',
    ask: 'qué significa el tamaño de hoja',
    answer: [
      'Las hojas de papel vienen en tamaños estándar con nombres como A4, A5 o Carta.',
      'A4 es la hoja de oficina más común: mide 21 × 29,7 cm. A5 es la mitad de una A4: 14,8 × 21 cm, ideal para tarjetas e invitaciones. Carta es parecida a la A4 pero un poco más ancha y corta: 21,6 × 27,9 cm.',
      'Esta aplicación prepara los diplomas, fichas, laberintos y carteles en hojas A4, y las tarjetas en A5. Al imprimir, la impresora puede ajustar el PDF si tu papel es de otro tamaño.',
    ],
    tip: 'Si tu impresora solo tiene hojas Carta, imprime el PDF A4 eligiendo «Ajustar a la página». Quedará casi igual.',
  },
  {
    id: 'imprimir',
    title: '¿Cómo imprimo un PDF?',
    ask: 'cómo imprimir un PDF',
    answer: [
      '1. Descarga el PDF con el botón de la aplicación y ábrelo con doble clic.',
      '2. Presiona las teclas Ctrl y P a la vez (en Mac: Cmd y P). Se abre la ventana de impresión.',
      '3. Elige tu impresora y el tamaño de papel. Busca la opción «Tamaño real» o «100 %». Evita «Ajustar» si quieres que todo mida lo planificado, como en los carteles.',
      '4. Presiona «Imprimir».',
      'En los carteles de varias hojas, recorta el borde blanco de cada hoja y pégalas siguiendo los números que aparecen abajo.',
    ],
    tip: 'Antes de imprimir muchas hojas, imprime solo la primera para comprobar que se ve bien.',
  },
  {
    id: 'plantilla',
    title: '¿Qué es una plantilla?',
    ask: 'qué es una plantilla',
    answer: [
      'Una plantilla es un diseño que guardas para volver a usarlo. Por ejemplo, el diploma de tu curso: la forma, los colores, las letras y la posición de cada texto.',
      'Cuando lo necesites de nuevo, abres la plantilla, cambias lo que haga falta (el año o la lista de alumnos) y generas los diplomas sin diseñar otra vez.',
      '«Guardar como copia» sirve para partir de una plantilla que ya tienes y crear una versión nueva, sin perder la original.',
    ],
  },
  {
    id: 'guardar',
    title: '¿Qué significa guardar y dónde queda mi trabajo?',
    ask: 'cómo se guarda tu trabajo',
    answer: [
      'Al pulsar «Guardar», tu trabajo queda dentro del navegador de este computador (Chrome, Edge, Safari…). No se envía a internet ni a ninguna otra persona.',
      'Eso significa que lo guardado aparece solo en este computador y en este navegador. Si abres la aplicación en otro computador, o en otro navegador, no lo verás.',
      'Si borras el historial o los «datos del sitio» del navegador, lo guardado también se borra.',
    ],
    tip: 'Descarga siempre el PDF final de lo que necesites imprimir. El PDF queda como archivo tuyo y no depende del navegador.',
  },
  {
    id: 'descargar',
    title: '¿Qué es descargar y dónde queda el archivo?',
    ask: 'qué es descargar',
    answer: [
      'Descargar es pasar un archivo desde la página al computador, para poder abrirlo, imprimirlo o enviarlo.',
      'Cuando pulsas un botón de descarga, el navegador guarda el archivo, normalmente en la carpeta «Descargas». Casi siempre aparece un aviso o un ícono con una flecha hacia abajo, arriba o abajo de la ventana. Haz clic ahí para abrirlo.',
      'Si no lo encuentras, abre la carpeta «Descargas» del computador y busca el archivo más reciente.',
    ],
  },
  {
    id: 'transparencia',
    title: '¿Qué es un fondo transparente?',
    ask: 'qué es un fondo transparente',
    answer: [
      'Una imagen con fondo transparente no tiene color alrededor del dibujo. Es como un dibujo hecho en papel de calco: se ve lo que hay detrás.',
      'Las imágenes con fondo blanco se ven como un cuadro blanco sobre un diploma de color. Las de fondo transparente se integran sin ese cuadro. Suele pasar con insignias y logos en formato PNG.',
      'En las firmas no necesitas hacer nada: el blanco del papel se vuelve transparente automáticamente.',
    ],
    tip: 'Para firmar, usa lápiz oscuro sobre papel blanco liso y toma la foto con buena luz.',
  },
  {
    id: 'resolucion',
    title: '¿Qué significa que una imagen sea «grande» o de buena calidad?',
    ask: 'qué es el tamaño de una imagen',
    answer: [
      'Una imagen está hecha de muchísimos puntitos de color, llamados píxeles. Mientras más puntitos tiene, más nítida se ve cuando se imprime grande.',
      'Si una imagen tiene pocos puntitos y la agrandas, se ve borrosa o «cuadriculada». Por eso, para carteles grandes conviene subir una imagen grande.',
      'Las fotos tomadas con el celular suelen servir. Las que llegan por WhatsApp se achican y pierden calidad: si puedes, usa la foto original.',
    ],
  },
  {
    id: 'tipografia',
    title: '¿Qué es la tipografía?',
    ask: 'qué es la tipografía',
    answer: [
      'La tipografía es el tipo o estilo de letra: redonda, con adornos, cursiva (ligada como a mano), etc.',
      'Todas las letras de la aplicación vienen incluidas. No necesitas instalar nada y se ven igual con o sin internet.',
      'El tamaño de la letra se mide en «px» (píxeles). Un número mayor significa una letra más grande.',
    ],
  },
  {
    id: 'arrastrar',
    title: '¿Cómo arrastro y cambio el tamaño de algo?',
    ask: 'cómo arrastrar y cambiar el tamaño',
    answer: [
      'Arrastrar es mantener presionado el botón del mouse sobre un elemento (o el dedo, en una pantalla táctil), mover el mouse y soltar donde quieres dejarlo.',
      'Al hacer un clic sobre un elemento del diseño, queda seleccionado y aparece un borde con puntitos blancos. Arrastra uno de esos puntitos para hacerlo más grande o más pequeño.',
      'A la derecha aparece el panel con más opciones del elemento seleccionado: color, letra, posición y más.',
    ],
  },
  {
    id: 'deshacer',
    title: '¿Cómo deshago un error?',
    ask: 'qué es deshacer y rehacer',
    answer: [
      '«Deshacer» vuelve atrás el último cambio, como borrar con goma lo último que hiciste. «Rehacer» lo vuelve a poner si te arrepientes de haber deshecho.',
      'También puedes usar el teclado: Ctrl y Z para deshacer, Ctrl y Y para rehacer (en Mac: Cmd y Z).',
    ],
    tip: 'No se pierde nada por probar: siempre puedes deshacer.',
  },
  {
    id: 'campo',
    title: '¿Qué es un campo?',
    ask: 'qué es un campo',
    answer: [
      'Un campo es un espacio del diseño donde va un dato: el nombre del alumno, la educadora, el año o un texto.',
      'Hay campos que cambian en cada diploma (como el nombre del alumno) y campos que son iguales en todos (como «Diploma de graduación»).',
      '«Mostrar en el diseño» permite esconder un campo sin borrarlo, por si lo necesitas más adelante.',
    ],
  },
  {
    id: 'orientacion',
    title: '¿Qué es vertical y horizontal?',
    ask: 'qué es vertical y horizontal',
    answer: [
      'Vertical es una hoja «de pie», como un retrato: más alta que ancha. Horizontal es una hoja «acostada», como un paisaje: más ancha que alta.',
      'Elige la que mejor se acomode a lo que vas a imprimir. La vista previa te muestra cómo queda.',
    ],
  },
  {
    id: 'porcentaje',
    title: '¿Qué significan los porcentajes de posición y tamaño?',
    ask: 'qué son los porcentajes de posición',
    answer: [
      'La posición y el tamaño se miden como un porcentaje del diploma completo. 0 % es el borde izquierdo (o de arriba) y 100 % es el borde derecho (o de abajo).',
      'Si el «Ancho» de un texto es 50 %, ese texto ocupa la mitad del ancho del diploma.',
    ],
    tip: 'Es más fácil arrastrar con el mouse. Usa los números solo para ajustes muy finos.',
  },
  {
    id: 'capas',
    title: '¿Qué significa «delante» y «detrás»?',
    ask: 'qué significa delante y detrás',
    answer: [
      'Los adornos se acomodan como hojas sueltas apiladas: lo que está encima tapa lo que está debajo.',
      '«Traer al frente» pone el adorno encima de los demás. «Enviar atrás» lo pone debajo.',
    ],
  },
  {
    id: 'copiar-pegar',
    title: '¿Cómo copio y pego una lista de nombres?',
    ask: 'cómo copiar y pegar',
    answer: [
      'Si ya tienes la lista en Word, Excel u otro documento, no necesitas escribirla de nuevo.',
      '1. Selecciona los nombres (una columna, un nombre por fila) manteniendo presionado el mouse. 2. Presiona Ctrl y C para copiar (Cmd y C en Mac). 3. Haz clic en la casilla de la aplicación y presiona Ctrl y V para pegar (Cmd y V en Mac).',
      'Cada nombre debe quedar en su propia línea.',
    ],
  },
  {
    id: 'mayusculas',
    title: '¿Qué es mayúsculas, minúsculas y Proper Case?',
    ask: 'qué es Proper Case',
    answer: [
      'MAYÚSCULAS: todas las letras grandes (MARÍA GONZÁLEZ). minúsculas: todas pequeñas (maría gonzález).',
      'Proper Case significa que cada palabra empieza con mayúscula y el resto va en minúscula (María González). Palabras como «de», «del» y «los» quedan en minúscula (María de los Ángeles).',
      'Es la mejor opción si la lista de nombres viene escrita de cualquier manera.',
    ],
  },
  {
    id: 'generar',
    title: '¿Qué significa generar los diplomas?',
    ask: 'qué es generar',
    answer: [
      'Generar es pedirle al computador que cree de una vez todos los diplomas: uno por cada alumno de la lista, con el diseño que preparaste.',
      'Todo ocurre en tu computador. Ningún nombre ni imagen se envía por internet.',
      'Cuando termina, los ves en una galería para revisarlos, corregir alguno si hace falta y descargarlos.',
    ],
  },
  {
    id: 'vista-previa',
    title: '¿Qué es la vista previa?',
    ask: 'qué es la vista previa',
    answer: [
      'La vista previa es un dibujo de cómo va a quedar tu hoja, antes de imprimirla o descargarla. Se actualiza sola cada vez que cambias algo.',
      'Revísala con calma: busca textos cortados, errores de ortografía y elementos mal ubicados. Es más fácil corregir aquí que después de imprimir.',
    ],
  },
];

export const GENERAL_ASK = 'algo de esta pantalla';

const BY_ID = new Map(HELP_TOPICS.map((t) => [t.id, t]));
export const getTopic = (id: string): HelpTopic | undefined => BY_ID.get(id);
