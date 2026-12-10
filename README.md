# Juegos del cumple de Deiv

Sala de minijuegos para el teléfono. Página estática, sin servidor ni dependencias. Se abre en el menú.

## Juegos
- **Que tanto me conoces** (`#quiz`): 17 preguntas en un carrusel horizontal (inicio, cuestionario, resultado). Se puede volver atrás mientras se responde; al terminar hay un repaso de solo lectura. El puntaje aparece al mantener presionada la D de arriba durante 3 segundos (árbol por acierto, relámpago por fallo). Las preguntas están en `js/quiz.js`.
- **Impostor** (`#impostor`): un teléfono que pasa de mano en mano. Todos ven la palabra menos el impostor (uno o dos), que puede recibir una pista. Las palabras están en `js/impostor.js`.
- **Quién soy** (`#quien`): cada quien en su teléfono. Todos ponen el mismo código y el mismo número de jugadores, y cada uno un número distinto; así los personajes no se repiten sin necesidad de servidor. Los personajes están en `js/quien.js`.
- **Yo nunca nunca** (`#nunca`): un teléfono en el centro. Mazos Tranqui y Picante; la carta se lanza con el dedo o con el botón Otra, y no se repite hasta acabar el mazo. Las frases están en `js/nunca.js`; la mecánica de cartas, en `js/cartas.js`.
- **Quién es más probable** (`#probable`): un teléfono en el centro. Sale la carta, se toca Contar y a la cuenta de 3 todos señalan. Las frases están en `js/probable.js`.

Todo se guarda solo en cada teléfono (`localStorage`). Para reiniciar el quiz en un teléfono, abre la página con `#reiniciar`.

## Archivos
| Archivo | Qué es |
|---|---|
| `index.html` | Menú y vistas de los juegos. |
| `css/app.css` | Estilos y animaciones. |
| `js/core.js` | Letras, puntos, vibración, partículas, confeti y navegación. |
| `js/quiz.js`, `js/impostor.js`, `js/quien.js` | Cada juego. |
| `glyphs.js` | Letras del cuaderno y monograma D, generados desde `Identidad_Visual` con `tools/build_glyphs.py`. |
| `propuesta.html` | Propuesta visual inicial. |

## Probar en local
```
python3 -m http.server 8765
```
y abrir `http://127.0.0.1:8765`.
