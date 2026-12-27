# Un planeta vivo

Juego de dios en 3D para el navegador, en español. Un planeta entero con clima, criaturas que evolucionan y pueblos con idioma, religión, guerras y crónica propia. Tú lanzas lluvia, rayos, meteoritos, milagros o bestias, y ellos reaccionan.

- 11 mundos: uno original y otros inspirados en series de anime.
- Puedes volar, bajar a pie, retar a rivales, rebobinar la historia y verla como un documental.
- La partida se guarda en tu navegador.
- Pensado para ordenador, con ratón y teclado.

## Jugar

No hay que instalar ni compilar nada. Sirve la carpeta y abre la dirección en el navegador:

```
python3 -m http.server 8000
```

Después entra en <http://localhost:8000>. Hace falta conexión para cargar three.js y las tipografías.

## Código

JavaScript clásico sobre three.js, sin módulos. El orden de carga está en `index.html`.

| Archivos de `js/` | Qué hacen |
| --- | --- |
| `nucleo`, `mundo`, `tierra`, `vida` | Azar, terreno, clima y criaturas |
| `pueblos`, `lengua`, `historia` | Pueblos, idiomas y crónica. `paso()` simula un año |
| `mundos`, `mundos2`, `mundos-vista` | Los mundos y su aspecto |
| `poderes`, `bestias`, `bestias2`, `extras` | Poderes y bestias |
| `vista`, `escena`, `modelos`, `efectos` | Dibujo en 3D |
| `vuelo`, `duelo`, `pie`, `modos` | Volar, rivales, bajar a pie y modos especiales |
| `sonido`, `musica`, `ui`, `principal` | Sonido, interfaz y arranque |

## Aviso

Los mundos de anime son homenajes de fan, sin relación con sus autores ni con los titulares de sus derechos.
