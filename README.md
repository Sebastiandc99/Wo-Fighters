# Wo Fighters

Juego arcade para navegador, inspirado en la dinámica de KP Fighter y creado como proyecto independiente.

## Probar esta copia descargable

Descomprime el ZIP, abre una terminal dentro de la carpeta `Wo-Fighters` y ejecuta `python3 -m http.server 8000` (en Windows, `python -m http.server 8000`). Abre `http://localhost:8000` en el navegador. El servidor local permite cargar también los sonidos.

## Juego

- Ángel: **Carga Suspendida** (L / botón Poder, 30% de barra, daño base 23) y **Gancho Maestro** (abajo + L / abajo + Poder, 100%, daño base 34).
- Primitivo: **Descarga Express** (L / Poder, 30%, daño base 22) y **Lanzamiento de Contenedor** (abajo + L / abajo + Poder, 100%, daño base 35).
- Peluche: **Hormigonazo** (L / Poder, 30%, daño base 2, inmoviliza 3 s) y **Colado Masivo** (abajo + L / abajo + Poder, 100%, daño base 34).
- Tren Valencia: **Arco Voltaico** (L / Poder, 30%, daño base 24) y **Tormenta Eléctrica** (abajo + L / abajo + Poder, 100%, daño base 34).
- El especial reproduce una secuencia cinematográfica, detiene los controles de ambos personajes y aplica el impacto al final.
- Torneo individual, dos jugadores locales, tres escenarios, controles de teclado y pantalla táctil, cámara, música, voces de rounds y KO.
- La resistencia altera el daño final igual que en la base original. Online y ranking de KP Fighter no se conectan a este juego.
- Cada luchador tiene 16 poses laterales: espera, golpes, poder, barrida, pasos de marcha, agacharse, defensa, salto, aterrizaje, uppercut, patada aérea y giro. Usan las mismas transiciones y mezcla de animaciones de KP Fighter.
- Selección con el fondo original de KP Fighter, recuadros y vista previa transparente. Se elige con clic o flechas; pasar el mouse o enfocar con Tab no cambia la elección.
- Poses revisadas a partir de las referencias originales de Ángel y Primitivo.

## Reglas arcade (edición 3D)

La edición 3D suma una capa de combate inspirada en Mortal Kombat y Street
Fighter. La versión clásica conserva sus reglas. Todo está en `game.js`, detrás
de `edition`, y en `arena/rincon.js`; las pruebas están en `tests/arcade.test.cjs`.

| Acción | 1P | 2P | Celular | Mando |
| --- | --- | --- | --- | --- |
| Agarre (rompe la defensa) | H, o J + K | 6, o 7 + 8 | AGARRE | LB |
| Segundo poder (30%, con sonido propio) | adelante + L | adelante + 9 | adelante + PODER | adelante + Y |
| Golpe propio | adelante + J | adelante + 7 | adelante + GOLPE | adelante + X |
| Paso rápido | A A / D D | ← ← / → → | dos toques de palanca | dos toques |
| Fatality, al ver «¡TERMINALO!» | S + L | ↓ + 9 | abajo + PODER | abajo + Y |
| Remate corto, al ver «¡TERMINALO!» | L | 9 | PODER | Y |

- El impacto congela la acción 70 ms (puño), 100 ms (patada) o 140 ms (gancho y remate).
- Rodar se recarga en 1,35 s. Golpear a quien ataca o falla suma 20% de daño.
- Cualquier golpe conectado se puede cancelar con un poder. Tras un gancho entra un solo golpe extra.
- La CPU del torneo reacciona en 170 ms o más y cubre 74% como máximo.
- Los súper poderes abren con el retrato del personaje, mueven la cámara y cierran con una explosión (`arena/supers.js`).
- Un súper solo se puede cubrir en los primeros 0,45 s, mientras pasa el retrato, y hay que mantener la guardia hasta el golpe. Después ya no se alcanza. La animación dura lo mismo que en la edición clásica; lo corto es la ventana para cubrirse (`GUARD_WINDOW` en `arena/supers.js`).
- Lo que un personaje lleva en la mano sale de `edition.hand` y se tapa con sus propios dedos con `edition.grip` (`arena/rincon.js`).
- El hormigón de Peluche hace resbalar al rival hasta él y lo deja abierto a un gancho.
- Los segundos poderes se animan en `arena/alts.js` con objetos modelados y renderizados en 3D (bola de demolición, valla de obra, conos, jabalina, viga, valija, ropa, humo, hormigón y piedras). Los modelos están en `scripts/props3d` (Blender 4.5, `pip install bpy`): `PROPS_OUT=carpeta python powers.py` los renderiza y `python pack.py carpeta` arma `arena/props-v1.webp` y `arena/props.js`. El humo, el polvo y los escombros del resto de los golpes usan los mismos objetos.
- La bola de demolición de Ángel baja del cielo a su lado y barre horizontalmente hasta pegar o salir de la pantalla. Alcanza a cualquier distancia, también a quien está agachado; se bloquea cubriéndose y se esquiva saltando.
- Las fatalities, los remates y los impactos suenan con grabaciones reales mezcladas: fruta y carne para los golpes, apio y morrón para los huesos, voladuras de cantera, choques, vidrio, madera y chapa. Las arma `scripts/build-gore-audio.py`; los poderes y los objetos de cada escena, `scripts/build-power-audio.py` (con `scripts/foley.py`). Los golpes que se repiten tienen dos o tres tomas que se turnan, y un limitador suave en `game.js` evita que saturen cuando suenan varios juntos. Los bloqueos, los saltos, la campana y los menús también son grabaciones (`SFX_CUES`); los tonos sintéticos quedan solo en la edición clásica. Los eléctricos (poderes, súper y desplazamiento de Tren, y los de Linares) se arman con grabaciones reales de rayos en `scripts/build-lightning-audio.py`; las tres caídas al piso, con grabaciones reales de un cuerpo que cae, en `scripts/build-fall-audio.py`; el gong de la pantalla de VS, en `scripts/build-announcer-audio.py`; la voz de «¡TERMINALO!» es un audio de Sebastian. La música de las fatalities y los remates, «Persecución», arranca con el último golpe, sigue durante «¡TERMINALO!» y la escena, y su acorde final cae con el cartel; la arma `scripts/build-fatality-music.py`. Origen y licencias: `scripts/grabaciones/CREDITOS.md`, `scripts/rayos/CREDITOS.md`, `scripts/caidas/CREDITOS.md` y `scripts/voz/CREDITOS.md`.
- Balance de la edición 3D: la cadena de Germán hace 8 de daño base e inmoviliza 2 s; el cable de Linares hace 28.
- Los rayos se dibujan en `arena/electric.js`: arcos fractales con profundidad.
- El K.O. que decide la pelea, también con un súper, abre la etapa «¡TERMINALO!»: el golpe se congela, el fondo se oscurece un poco, cae el cartel con la voz «Finish him» y recién entonces aparecen las dos opciones, con seis segundos y medio para elegir. Antes de que aparezcan los botones no hacen nada (la fatality pedida con el cartel en pantalla queda anotada). La CPU hace una fatality la mitad de las veces.
- Las diez fatalities están en `arena/scenes-fatal.js` y los diez remates cortos en `arena/scenes-short.js`; el motor común (sangre, piezas sueltas, cuerpos que se doblan, esqueleto) es `arena/gore.js` y la etapa «¡TERMINALO!», `arena/fatality.js`. El remate de Peluche, «Hormigón armado», tira al rival a la tolva de un camión mixer: el camión, el tambor que gira por fuera y por dentro y el hormigón se renderizan con `scripts/props3d/mixer.py`, `pack-mixer.py` los arma en `arena/mixer-v1.webp` y `arena/mixer.js`, y esa imagen solo se carga cuando pelea Peluche. Las dos de Primitivo son «Entrega inmediata» (un camión con tres contenedores que la grúa suelta uno por uno sobre el rival) y «Carga pesada» (el autoelevador que maneja él: lo levanta, cierra las uñas, lo parte en dos y le pasa por encima): el camión, los contenedores enteros y aplastados, el gancho y el autoelevador se renderizan con `scripts/props3d/cargo.py`, `pack-cargo.py` los arma en `arena/cargo-v1.webp` y `arena/cargo.js`, y solo se cargan cuando pelea Primitivo. Los objetos 3D salen de `scripts/props3d/finale.py` y los sonidos de `scripts/build-gore-audio.py` y `scripts/build-power-audio.py`. La sangre se apaga desde la pausa (SANGRE: NO) y queda guardada. Las caras nunca se lastiman.
- Agacharse no esquiva los poderes: hay que cubrirse. Agachado y cubierto se bloquean todos los que se pueden bloquear.
- Cada escenario tiene tres ambientes que se turnan de una pelea a otra, con su propia luz, máquinas, gente y animales (`arena/backdrop.js`): generadores (mediodía, viento zonda, guardia nocturna), planta (turno de producción, montaje de cañerías, tormenta eléctrica) y salinas (cosecha de sal, flamencos al amanecer, noche estrellada). No cambian ninguna regla. Las luces salen de las imágenes originales con `scripts/props3d/masks.py` y `scripts/props3d/ambients.py`; los objetos, de `scripts/props3d/field.py`.
- En el torneo individual el escenario elegido es el de la primera pelea; cada rival siguiente espera en el próximo escenario. La revancha contra el mismo rival no lo cambia, y el menú vuelve a mostrar el elegido.
- La pantalla de VS (`arena/versus.js`) usa recortes de los retratos originales, hechos con `scripts/build-versus-art.py`, sobre el escenario elegido.
- Segundo poder de Germán, «Corte de calle»: patea una valla de obra que barre el piso empujando los conos y tira al rival. Cubrirse la frena y saltar la esquiva. Sus sonidos salen de grabaciones reales con `scripts/build-barrier-audio.py` (fuentes en `scripts/grabaciones/CREDITOS.md`).
- Darío pide el colectivo por radio (0,46 s) y entra desde el borde de la pantalla; si lo golpean mientras llama, no viene. Su segundo poder es una valija que va y vuelve (`arena/luggage.js`) y puede pegar en cada pasada.
- PRÁCTICA: sin reloj, con vida y energía recargables; el rival se cambia desde la pausa.
- Rendimiento en el celular: `arena/artwork.js` descomprime las imágenes de la próxima pelea antes de empezar y fuera del hilo del juego; durante la presentación se preparan las poses, el humo y las explosiones (`preparations`). Una imagen nueva que se dibuje en la pelea se agrega a `pictures`. La energía avanza de a 1% en el celular, y si una pantalla de 120 Hz pierde cuadros el juego pasa a 60 parejos (`skipsFrame`).

## Verificación

`node --test tests/wo.test.cjs tests/peluche.test.cjs tests/physics-parity.test.cjs tests/melee.test.cjs tests/endurance.test.cjs tests/super-show.test.cjs tests/tren.test.cjs tests/concrete-hold.test.cjs tests/joystick.test.cjs tests/mobile-performance.test.cjs` prueba poderes con dibujo por fotograma, controles de teclado y táctiles para ambos jugadores, rendimiento móvil, cinemáticas de la CPU, cambio de ronda y selección. Las pruebas heredadas de KP Fighter incluyen personajes y ranking que no forman parte de este juego.

GitHub Pages: https://sebastiandc99.github.io/Wo-Fighters/

## Combos de golpes y patadas

Cada uno de los ocho personajes tiene dos cadenas de 3–5 golpes con los
botones actuales. La selección y la pausa enseñan las secuencias; el combate
muestra el número de golpes, el daño real y el nombre del combo completado.
Los personajes fuertes usan enlaces pesados y los ágiles combinaciones más
rápidas. Fallar, cubrirse o recibir un golpe corta la continuación; los remates
permiten salir de la presión sin cadenas infinitas. [Secuencias y balance](COMBOS.md).

Motor de referencia: `Sebastiandc99/KPFighter@7272d498a80a738c1c16ebcb026f052625dcfb4e`. Se conservan aceleración, frenado, colisiones y tiempos de ataque. El gancho ahora tiene su propia caída completa, por pedido del usuario. Ángel usa la movilidad de Jairo y Primitivo la de Sergio; mantienen sus poderes y atributos de daño propios.

## Revisión visual

Primitivo es más alto y robusto, pelado debajo del casco y completamente afeitado. Ángel es considerablemente más bajo. Los tamaños de colisión acompañan las nuevas proporciones. Los poderes tienen imágenes transparentes propias: montacargas con ruedas animadas, contenedor con trayectoria de lanzamiento e impacto, carga de vigas y gancho de izaje. La marca corporativa se retiró de los gráficos que la contenían.


## Peluche — supervisor civil

| Atributo | Valor |
| --- | --- |
| Daño normal (escala de atributos de KP) | 9 |
| Resistencia | 110 |
| Velocidad | 5/10; 250 unidades/s |
| Alcance físico | 4/10; 82% del alcance base de cada golpe |
| Recuperación tras ataques | 0,64 s |
| Hormigonazo | 2 de daño base; inmovilización 3 s; costo 30%; alcance 7/10 (532 unidades) |
| Colado Masivo | 34 de daño base; costo 100%; alcance 8/10 (608 unidades) |

Las barras de vida permanecen normalizadas al 100%; resistencia 110 reduce el daño recibido con el mismo cálculo del motor. El daño normal conserva la escala proporcional de los golpes de KP. El daño de los poderes es el valor base antes de resistencia y defensa.

Hormigonazo mantiene su arco suave y alcance; hace daño mínimo y cubre de gris al rival, inmovilizándolo 3 s sin impedir que reciba golpes. Cubrirse, rodar con invulnerabilidad o saltar a tiempo evita el efecto. Colado Masivo dura 2,65 segundos: señal, manga, descarga, atrapamiento, endurecimiento y rotura a los 1,90 segundos. No consume barra si el rival está fuera del alcance del súper. Ambos jugadores recuperan el control al terminar.

Ángel y Primitivo también tienen sonidos propios en sus dos poderes: cable/izaje y metal para Ángel, motor/montacargas y golpe de contenedor para Primitivo. Los sonidos se pausan y reanudan junto con las animaciones, y se limpian al salir o cambiar de ronda.

58 pruebas automatizadas cubren los cuatro personajes, ambos sentidos, defensa/evasión, daño único, alcance, torneo, teclado/táctil, resolución móvil, carga de imágenes, reloj del sonido y paridad de física de Ángel y Primitivo con KP. Prompts y archivos gráficos: [ART-PELUCHE.md](ART-PELUCHE.md) y [ART-TREN.md](ART-TREN.md).

## Golpes y derribo

Peluche es un poco más bajo que Ángel, tanto en el combate como en la selección. Su escala visual y su cuerpo de colisión se redujeron juntos.

Los puños, patadas y ganchos tienen impactos secos propios, con graves y chasquido breve; el sonido de contacto solamente se reproduce al acertar. Los golpes al aire llevan un soplido corto. Audio original reproducible con `python scripts/build-melee-audio.py`.

Un gancho sin bloquear lanza al rival hacia atrás, lo rota hasta caer de espaldas, mantiene 0,40 s en el suelo y permite levantarse en 0,28 s. Durante el derribo no se puede atacar ni recibir otro golpe; al terminar se recupera el control. Una defensa correcta evita el derribo y un K.O. mantiene al rival caído. `tests/melee.test.cjs` cubre las nueve combinaciones de personajes en ambos sentidos, pausa, bordes, defensa, audio y recuperación con teclado/táctil. La referencia de KP se vuelve a generar desde el motor original usando la tecla de guardia real; el gancho sin bloquear se verifica por separado porque su comportamiento cambió intencionalmente.

## Resistencia y guías de juego

Todos los daños (puños, patadas, ganchos, poderes, súper y daño residual al cubrirse) se multiplican por 0,70, una sola vez antes de la resistencia. Se conserva la barra al 100% y el balance relativo: se necesita aproximadamente un 43% más de daño bruto para vencer. Las rondas duran 90 segundos. Los costos de energía siguen en 30% y 100%.

La selección muestra una ficha lateral con ambos poderes, daño porcentual contra resistencia 100, energía, resistencia, velocidad y fuerza. La pausa incluye controles de teclado y táctiles, ganchos/barridas, poderes y el daño real contra el rival elegido. Los datos se calculan desde los mismos atributos del combate.

## Súper cinematográficos y recarga

Los tres súper suman aura de activación, líneas de velocidad, partículas ascendentes, triple onda expansiva, destello único de impacto y escombros. Ángel ilumina el cable de izaje, Primitivo deja estelas del contenedor y Peluche conserva su descarga y rotura de hormigón. Cada uno mantiene su paleta y objetos reconocibles. El temblor crece antes del golpe y se intensifica al rematar. Los efectos usan el reloj de la pelea: la pausa congela toda la secuencia.

Audio v2 original con graves, subida de tensión, capas de impacto y reverberación breve; se genera con `python scripts/build-wo-audio.py --supers`. El golpe cinematográfico ya no interrumpe el sonido del remate.

La energía se obtiene un 25% más despacio en todas las fuentes: recarga pasiva 2,4 puntos/s, defensa 3 puntos y ganancias por daño multiplicadas por 0,75. Desde los 40 puntos iniciales se necesitan 25 s sin combatir para llegar a 100, frente a 18,75 s antes. Costos y daño permanecen iguales.

## Ficha arcade de selección

La ficha lateral usa dos insignias con el arte real de cada poder, cifras de daño/energía y tres barras segmentadas con símbolos de resistencia, velocidad y fuerza. Los nombres completos y valores siguen disponibles en etiquetas accesibles y ayudas al pasar el cursor. La resistencia usa una escala 0–200 (100 en el centro); fuerza y velocidad conservan la escala 0–10. Paletas celeste, naranja y lima para Ángel, Primitivo y Peluche. La guía detallada permanece en pausa.

## Tren Valencia

Cuarto luchador seleccionable y rival de torneo. Altura visual de referencia 1,75 m: Peluche < Ángel < Tren < Primitivo; contextura normal, uniforme amarillo, anteojos y sombrero cónico elevado. Daño normal 8, resistencia 88, velocidad 8/10, alcance físico 6/10 y recuperación 0,52 s. La barra de vida sigue normalizada y los daños conservan el ajuste general ×0,70 para peleas más largas.

Arco Voltaico carga durante 0,19 s y dispara a 1700 unidades/s, con alcance 608 (8/10). La colisión recorre el tramo completo entre fotogramas; se puede saltar, bloquear o evadir. La descarga provoca un retroceso corto, sacudida y chispas.

Tormenta Eléctrica dura 2,80 s, requiere distancia máxima 684 (9/10) y barra completa. La pose eleva ambos brazos, oscurece el escenario, anuncia tres rayos a 0,65/0,95/1,25 s, crea una pausa visual de anticipación y golpea una sola vez a 1,95 s. El rival sale despedido 0,24 s después del impacto; recupera el control al levantarse. La pausa congela sonido y efectos juntos. Audio original: `python3 scripts/build-tren-audio.py`.

## Presentaciones y audio revisados

Peluche y Tren tienen retratos frontales propios para la selección y sus miniaturas: Peluche con brazos cruzados y Tren saludando con el sombrero. El combate sigue usando sus poses laterales. Tren aumenta ligeramente su escala (254) y altura de colisión (200), conservando contextura normal y atributos.

La música sube aproximadamente 2 dB: 0,46 en pelea, 0,52 en selección y 0,22 durante la introducción. Puño y patada usan impactos v2 procesados desde la grabación de contacto ya incluida en el juego: golpe seco para el puño y cuerpo más grave para la patada. Solo suenan al acertar. Se regeneran con `python3 scripts/build-contact-audio.py`. Prompts y archivos: [ART-PRESENTATIONS-V2.md](ART-PRESENTATIONS-V2.md).

## Hormigón, duración de pelea y señas de izaje

El daño general pasa de 0,60 a 0,70: se necesita aproximadamente un 14% menos de golpes equivalentes para terminar una pelea, conservando las resistencias y las rondas de 90 s. Hormigonazo cambia de 22 a 2 puntos base, mantiene costo 30% y alcance 532, y bloquea movimiento, saltos, defensa y ataques durante 3 s. Los golpes posteriores hacen daño sin cancelar ni reiniciar ese plazo. El rival se ve cubierto de hormigón gris y un pequeño contador muestra el tiempo restante; pausa, K.O. y nueva ronda manejan el efecto correctamente.

Gancho Maestro usa dos poses propias de señalero: bajar mientras entra el gancho, subir durante el izaje y bajar para el remate. Los retratos existentes de Peluche y Tren ocupan más espacio en la selección, sin cambiar la altura de combate. Arte de las señas: [ART-ANGEL-SIGNALS.md](ART-ANGEL-SIGNALS.md).

## Palanca virtual en celular

Cada jugador tiene una palanca virtual en lugar de cuatro flechas táctiles. Arrastrarla a los lados camina, arriba salta una vez por gesto, abajo agacha; las diagonales permiten saltar avanzando o agacharse caminando. Se puede mantener abajo mientras se toca Golpe, Patada o Poder para gancho, barrida o súper. El botón de guardia funciona a la vez. El movimiento vuelve al centro al levantar el dedo, cancelar un toque, pausar o abandonar la pelea. En celulares girados, los ejes siguen la orientación del juego. El teclado conserva sus teclas.

En celular, el lienzo dibuja a la resolución base de 960 × 540, evita desenfocar el escenario detrás de los botones y actualiza el marcador a una frecuencia menor que los fotogramas. La simulación usa 60 pasos por segundo en celular y 120 en PC, con tiempos, movimientos y colisiones verificados. Los sonidos de la pelea se preparan durante la introducción, sin cargar sonidos de personajes antiguos desde el menú. Las imágenes de personajes fuera del plantel actual se cargan solo cuando se necesitan.

### Rendimiento móvil

El escenario y su iluminación se preparan una vez a la resolución existente.
Se reutiliza el brillo de los rayos de geometría fija sin cambiar sus fases,
ramas o capas; cada fase actualiza la misma superficie, sin crear imágenes
temporales nuevas. Los rayos que cambian de forma se siguen dibujando completos.
La caché eléctrica tiene un límite de 4 MiB de píxeles y se liberan los cuadros
de rivales anteriores al cambiar de combate. La presentación prepara un cuadro
de animación por frame para evitar el primer tirón durante un golpe.
El joystick mide su posición una vez por gesto y las barras/textos sólo escriben
cambios. No se reduce la resolución, la frecuencia de animación, las partículas,
los efectos ni los sonidos. Las pruebas están en `tests/mobile-performance.test.cjs`.

La carga de audio prepara los golpes comunes y los poderes de los dos luchadores
activos. Una cola decodifica un archivo a la vez, deja 16 ms entre archivos y
prioriza música y anuncios. Los personajes que entran después preparan sus propios
poderes durante la nueva introducción. Los sonidos con el mismo archivo comparten
el buffer, conservando sus volúmenes, recortes y voces independientes. Se evita
reescribir el volumen de música cuando permanece constante, y el estilo móvil se
activa al detectar el dispositivo, antes del primer movimiento de la palanca.

### Desgaste al cubrirse

Los golpes físicos bloqueados (puños, patadas, ganchos y barridas) restan el 5 %
del daño que causarían sin defensa, después de aplicar la resistencia del rival.
El desgaste no inicia combos ni provoca derribo; sólo ocurre si el golpe conecta
con una guardia válida. Puede terminar la ronda si la vida restante es mínima.
Los poderes conservan su daño reducido al bloquearlos.

## Germán — Seguridad e Higiene

Octavo luchador, con casco blanco, camisa amarilla de manga corta, pantalón azul,
radio y anteojos colgados. Daño normal 10, resistencia 116, velocidad 4/10,
alcance físico 6/10 y recuperación de 0,70 s. Conserva la vida normalizada al
100% y el ajuste general de daño ×0,70.

**Zona de Exclusión** lanza una cadena plástica roja y blanca: daño base 22,
costo 30%, alcance 8/10 (608 unidades) e inmovilización completa de 3 s.
La cadena forma tres vueltas helicoidales alrededor del cuerpo; recibir golpes
no libera al rival ni reinicia el plazo. Saltar,
evadir o bloquear evita la inmovilización. **Parada Total** requiere la barra
completa y alcance 8/10; dura 3,25 s, activa STOP, sirena, balizas y perímetro
de exclusión. Dentro del cerco caen tres conos y tres cascos desde arriba
del rival. Su impacto conjunto aplica daño base 34 a los 2,10 s; los objetos
rebotan y se dispersan por el suelo después del golpe.
La defensa reduce el daño del súper al 30%; la pausa congela efectos y audio.
Los ocho súper cortan la música de fondo durante su cinemática, conservando
los sonidos del poder. Después retoman la misma pista desde el punto de corte,
respetando la pausa y la opción de sonido desactivado.

La selección, las guías, los dos combos, el ranking y los controles táctiles
incluyen a Germán. La torre adapta sus pisos a siete rivales, con dificultad
LEYENDA en la final. Se verificaron 124 pruebas de los ocho luchadores, poderes,
combos, defensa, torre, continuaciones, ranking y rendimiento móvil.
Arte y audio reproducibles: [ART-GERMAN.md](ART-GERMAN.md).
