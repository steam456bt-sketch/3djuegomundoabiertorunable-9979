# App template

Runable copies this Bun and Turborepo project into each new sandbox.

The root package commands are the external contract:

- `bun run dev` starts the web app.
- `bun run dev:desktop` and `bun run dev:mobile` start platform clients.
- `bun run build` builds every package.
- `bun run start` starts or restarts the production server.
- `bun run stop` stops the production server.
- `bun run lint` and `bun run typecheck` validate the project.
- The `db:generate`, `db:migrate`, and `db:push` commands manage the database.

Deployment tools depend on these command names. Their implementations may change, but the names must remain stable.

The web package owns the API, database, and shared web interface. The mobile package is an Expo client. The desktop package is an Electron shell around the web app. Services use the fixed ports defined in `__ports.cjs`, and the web health endpoint is `/api/health`.

Secrets belong in the root `.env` file. Browser values must use the `VITE_` prefix. Commands prefixed with `internal:` are for template maintenance.

## Costa Libre: Puente del Pacífico

Para arrancar el juego web: `bun install` y `bun run dev`. Abre `http://localhost:4200` y elige **Jugar**.

- En el mapa (`M`), usa **Marcar entrada** para encontrar el puente, al este de Marina Poniente. La **Cuña Nocturna** está estacionada junto al acceso, y la **Lima 125** está cerca del punto de inicio. También están en sus concesionarios.
- El puente rojo representa **250 km** con **25 km jugables**. A 300 km/h el cruce tarda aproximadamente cinco minutos. Termina en la Isla del Faro.
- **Xbox:** pulsa **LS** para empezar o dejar de correr. **LB/RB** bajan y suben de marcha. **A** interactúa y **Y** desembarca del yate o bote junto al muelle. Con teclado, mantén **Mayús** para correr, usa **Z/C** para las marchas, **E** para interactuar y **T** para desembarcar (J2: **J/K**, **Enter** y **L**).
- A bordo del yate o bote, interactúa desde el timón para entrar en la cabina. En el yate, la escalera une los tres camarotes de cubierta 1 con la sala y las dos cocinas de cubierta 2. Vuelve a la puerta de cubierta 1 para regresar al timón.

### Ciudad del Faro

El puente desemboca en una segunda ciudad. El atlas (`M`) tiene una pestaña **Ciudad del Faro** y un marcador para el muelle. Acércate a una lancha y pulsa **E** para tomarla gratis; tiene cinco marchas (**Z/C**). Pulsa **T** para bajarte al muelle o al agua. Puedes nadar en el lago.

En el **Gran Hotel Mirador**, ve al ascensor, selecciona un piso con **Z/C** y confirma con **E**. Hay dos suites por planta en los pisos 1–10. En el piso 11, recoge un paracaídas del cofre y pulsa **E** junto al borde para saltar; dirígelo con **WASD**. El cofre tiene cuatro paracaídas por partida.

Pulsa **B** para alternar entre primera y tercera persona, **V** mientras aceleras la moto para hacer un caballito y **X** para alternar entre la noche estrellada y el ciclo natural. Ejecuta las pruebas con `bun test`.

### Aeropuertos y vuelos

- Abre el **atlas** (`M`), elige **Costa Cobalto** o **Ciudad del Faro**, selecciona su aeropuerto y pulsa **Marcar destino**. Ambas terminales tienen dos pisos y miden exactamente **12×** la altura de un NPC; cada jet, **3×**.
- En la recepción del **piso 1** puedes comprar un **pasaje de ida** a la otra ciudad por **$320** o la **licencia de piloto** por **$3.400**. La licencia queda guardada en ese navegador. Los importes son dinero del juego.
- Sube por la escalera al **piso 2**. Embarca como pasajero por **G01**: puedes recorrer la cabina, sentarte junto a una ventanilla o usar el baño. Con licencia, accede por **G02** para ponerte el uniforme y tomar un jet en plataforma. En recepción puedes elegir volar solo o con pasajeros NPC.

| Acción | Xbox | Teclado J1 | Teclado J2 |
| --- | --- | --- | --- |
| Interactuar en terminal o cabina | A | E | Enter |
| Entrar al jet como piloto | Y | E | Enter |
| Acelerar | A | W | ↑ |
| Subir | Palanca izquierda hacia abajo | S | ↓ |
| Descender | B | Z | J |
| Girar | Palanca izquierda a los lados | A / D | ← / → |
| Alternar cámara | Cruceta ↑ | B | U |
| Solicitar aterrizaje asistido al acercarte al destino | RB | C | K |
