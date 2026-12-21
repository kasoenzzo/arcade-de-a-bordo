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

## Créditos
- Piezas de ajedrez: conjunto «Celtic» de Maurizio Monge (licencia MIT), del repositorio de lichess.
- Diccionario de palabras de 5 letras: paquete an-array-of-spanish-words (licencia MIT).
