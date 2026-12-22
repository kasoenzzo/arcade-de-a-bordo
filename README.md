# Arcade de a bordo

100 juegos para el móvil que funcionan sin conexión. La misma base sirve como web y como app nativa para iOS y Android (con Capacitor).

## Generar las apps
Necesitas Node 22 o superior. Para iOS, un Mac con Xcode; para Android, Android Studio.

```
npm install
npm run ios        # copia la app a www/, sincroniza y abre el proyecto en Xcode
npm run android    # igual, pero abre Android Studio
```

Cada vez que cambies los archivos de la app, vuelve a ejecutar `npm run sync`.
Los iconos y la pantalla de inicio salen de `assets/` con `npm run assets`.

Política de privacidad: `privacidad.html`.

## Pase completo (compra integrada)
En las apps de iOS y Android hay 10 juegos gratis, el juego del día y una partida de prueba en cada uno de los demás. El resto se abre con un pago único. La lógica está en `pase.js`; en la web todo sigue abierto y se puede activar una vista previa con compra simulada desde el pasaporte.

- Identificador del producto en las dos tiendas: `es.arcadedeabordo.app.pase`
- App Store Connect: compra integrada **no consumible**. Google Play Console: **producto único** (no suscripción).
- El precio se fija en cada tienda; la app muestra el que devuelve la tienda, con su moneda.
- La prueba termina con el primer resultado a partir de 2 minutos de juego, o al salir pasados 20 (`TRY_MIN` y `TRY_MAX`).
- Los juegos gratis son la lista `FREE`.
- Antes de publicar hay que probar en dispositivos reales, con cuentas de prueba de cada tienda: compra, cancelación, pago pendiente, restauración y reinstalación.

## Créditos
- Piezas de ajedrez: conjunto «Celtic» de Maurizio Monge (licencia MIT), del repositorio de lichess.
- Diccionario de palabras de 5 letras: paquete an-array-of-spanish-words (licencia MIT).
