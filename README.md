# Que tanto me conoces

Cuestionario de cumpleaños de Deiv para el teléfono. Página estática, sin servidor ni dependencias.

## Cómo funciona
1. Cada persona escribe su nombre y responde las 14 preguntas. Puede volver atrás mientras responde.
2. Al terminar no se ve si acertó. Queda una pantalla de espera con un repaso de solo lectura.
3. Cuando todos terminan, se revisan las preguntas juntos.
4. Al mantener presionada la D de arriba durante 5 segundos aparece el puntaje: árbol para cada acierto y relámpago para cada fallo.

Las respuestas se guardan solo en el teléfono de cada persona (`localStorage`). Para empezar de cero en un teléfono, abre la página con `#reiniciar` al final de la dirección.

## Archivos
| Archivo | Qué es |
|---|---|
| `index.html` | La app: preguntas, estilos y lógica. Las preguntas están en la constante `Q`. |
| `glyphs.js` | Letras del cuaderno y monograma D, generados desde `Identidad_Visual`. |
| `propuesta.html` | Propuesta visual de las cuatro pantallas. |
| `tools/build_glyphs.py` | Regenera `glyphs.js` si cambian las letras (espera `../Identidad_Visual`). |

## Probar en local
```
python3 -m http.server 8765
```
y abrir `http://127.0.0.1:8765`.
