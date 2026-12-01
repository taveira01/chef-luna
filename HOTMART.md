# Conectar Chef Luna con Hotmart

Cuando alguien compra en Hotmart, Hotmart avisa a tu app (webhook) y ese email queda habilitado. La persona entra solo con **el mismo email de la compra** (sin contraseña). Si hay reembolso, contracargo o cancelación, el acceso se corta solo, incluso si ya tenía la app abierta.

> Los nombres de los menús de Hotmart pueden cambiar un poco. Si no encuentras alguno, busca "Webhook" o "Postback" en la ayuda de Hotmart.

## 1. Variables en tu hosting (Vercel → Settings → Environment Variables)

| Variable | Qué poner |
|---|---|
| `GEMINI_API_KEY` | (Opcional y gratis) clave de Google AI Studio. Sin ella la app funciona igual con las respuestas listas. |
| `HOTMART_HOTTOK` | El **Hottok** que te da Hotmart (paso 3) |
| `LUNA_SESSION_SECRET` | Una frase larga y aleatoria (mínimo 32 caracteres). Ej.: genera una en https://1password.com/password-generator |
| `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` | **Obligatorio en Vercel:** crea una base gratis en upstash.com (Redis) y copia los dos valores REST. Ahí quedan los compradores habilitados. |
| `HOTMART_PRODUCT_IDS` | (Opcional) ID del producto en Hotmart, para ignorar ventas de otros productos. Varios separados por coma. |
| `LUNA_SESSION_DAYS` | (Opcional) Días que la persona queda conectada. Por defecto, 30. |

En servidor propio (no Vercel), si no configuras Upstash, los compradores se guardan en `data/compradores.json`.

**Privacidad:** el servidor no guarda nombre ni email en texto. Guarda solo una huella cifrada del email (HMAC) y la situación de la compra. El nombre queda solo en el celular de la persona, para saludarla.

## 2. Publica la app

Sigue el `LEIA-ME.md` (Vercel). Al final tendrás una dirección como `https://chef-luna.vercel.app`.

## 3. Configura el webhook en Hotmart

1. En Hotmart: **Herramientas → Webhook (API y notificaciones)**.
2. Copia tu **Hottok** y ponlo en la variable `HOTMART_HOTTOK`. Vuelve a publicar la app (`vercel --prod`).
3. Crea una configuración nueva:
   - **URL:** `https://TU-APP.vercel.app/api/hotmart`
   - **Versión:** 2.0.0
   - **Producto:** Chef Luna
   - **Eventos:** Compra aprobada, Compra completa, Compra reembolsada, Chargeback, Compra cancelada, Pedido de reembolso (protesto) y, si vendes suscripción, Cancelación de suscripción.
4. Usa el botón **Probar / Enviar prueba** de Hotmart. En los logs de Vercel debe aparecer una línea `"kind":"hotmart"` con `"status":200`.

## 4. Después del pago: directo a la pantalla de entrada

En la configuración del producto en Hotmart, busca la **página de agradecimiento / URL de redirección después de la compra** (puede llamarse "Página de obrigado" o "Thank you page") y pon:

```
https://TU-APP.vercel.app/?compra=1
```

Así, cuando el pago se aprueba, la persona cae **directo en la pantalla de entrada**, con el aviso "✅ ¡Pago confirmado!". Si el aviso de Hotmart (webhook) tarda unos segundos en llegar, la app espera y vuelve a intentar sola hasta 5 veces, cada 6 segundos.

**Opcional — email ya completado:** si tu configuración de Hotmart permite agregar datos del comprador a la URL, la app también acepta `email` y `nombre`, por ejemplo `https://TU-APP.vercel.app/?compra=1&email=...&nombre=...`. La app los borra de la dirección apenas abre. Si Hotmart no lo permite, la persona solo escribe su email.

También funciona `https://TU-APP.vercel.app/#entrar` (útil en botones o emails).

## 4b. El ebook con el botón "HAZ CLIC AQUÍ"

En la carpeta `ebook/` está el libro digital (portada, bienvenida con el botón, cómo entrar en 3 pasos, qué hace Luna, índice de las 300 recetas y botón final). Todos los botones llevan a tu app.

Cuando ya tengas la dirección de tu app, genera el PDF con tu enlace (PowerShell, dentro de la carpeta `ebook`):

```
.\gerar-ebook.ps1 -Url "https://TU-APP.vercel.app/#entrar"
```

Sale el archivo `Chef-Luna-300-Recetas.pdf`. **Ese es el archivo que subes a Hotmart como producto.** La persona abre el PDF, toca "HAZ CLIC AQUÍ", cae en la pantalla de entrada y solo escribe su email.

Si Windows bloquea el script, ejecuta antes: `Set-ExecutionPolicy -Scope Process Bypass`.

## 5. Email de entrega

En el **email de entrega**, pon el link de la app y este texto:

> ¡Gracias por tu compra! Entra en **https://TU-APP.vercel.app/#entrar** con tu nombre y el **mismo email que usaste en esta compra**. En el celular, toca "Agregar a la pantalla de inicio" para tenerla como app.

## 6. Prueba completa

1. Haz una compra de prueba (o usa el botón de prueba con un email tuyo).
2. Abre la app, escribe ese email → entras y la Luna te saluda por tu nombre.
3. Intenta con otro email → aparece "No encontramos una compra con este email".
4. Reembolsa la compra de prueba → al usar la IA, la app vuelve a pedir el acceso y muestra "Este acceso fue cancelado".

## Qué pasa en cada caso

| Situación | Lo que ve la persona |
|---|---|
| Compró y usa el mismo email | Entra y queda conectada 30 días |
| Escribe otro email | "No encontramos una compra con este email. Usa el mismo email de tu compra en Hotmart." |
| Reembolso, chargeback o cancelación | "Este acceso fue cancelado…" y no entra más |
| Prueba muchos emails seguidos | Bloqueo de 15 minutos (protección contra robots) |
| Cierra sesión en "Guardados → Mi cuenta" | Vuelve a la pantalla de entrada |

Los códigos de acceso (`LUNA_ACCESS_CODES`) siguen funcionando junto con Hotmart, por ejemplo para regalar accesos. En la pantalla de entrada hay un enlace "¿Tienes un código de acceso?".

## Versión 4.0: 100% gratis

La app ya **no necesita ninguna IA de pago**:

- Las **300 recetas completas** (ingredientes, paso a paso, toque de chef, errores comunes, nutrición y etiquetas de dieta) están dentro de la app, en `public/recetas/`. Abren al instante y funcionan sin internet.
- **Búsqueda, "Cocinar con lo que tengo", adaptar a dietas (sin lactosa, sin gluten, low carb, ligero, sin picante, alergias), cambiar ingredientes y dudas en el modo cocina** se responden con reglas y respuestas listas, sin costo y sin límite.
- **Foto y conversación más inteligente (opcional):** usan la cuota **gratuita** de Google Gemini. Si no la configuras, o si se acaba la cuota del día, la app usa sola las respuestas listas.

### Activar la IA gratuita de Google (opcional)

1. Entra en **aistudio.google.com** con una cuenta de Google.
2. Haz clic en **Get API key → Create API key** y cópiala.
3. En Vercel, agrega la variable `GEMINI_API_KEY` con esa clave y vuelve a publicar.

**Para que nunca te cobren:** no actives la facturación (billing) en el proyecto de Google Cloud de esa clave. Sin facturación, Google solo permite la cuota gratuita y, cuando se acaba, responde "límite alcanzado" (la app pasa a las respuestas listas). Ten en cuenta que, en el plan gratuito, Google puede usar lo que se envía para mejorar sus productos: no envíes datos personales en las fotos.

Variables:

| Variable | Valor |
|---|---|
| `GEMINI_API_KEY` | (opcional) tu clave gratuita de Google AI Studio |
| `LUNA_AI` | (opcional) `off` para apagar toda IA. La IA de pago (Anthropic) solo se usa si escribes `LUNA_AI=anthropic`, nunca por defecto. |
| `GEMINI_MODEL` | (opcional) por defecto `gemini-2.5-flash`. Si Google cambia el nombre del modelo gratuito, ajústalo aquí. |

### ¿Gemini no conecta? Prueba de conexión

Abre en el navegador:

```
https://TU-APP.vercel.app/api/health?check=gemini
```

Verás un texto así:

- `"ai":"off"` → la clave no llegó a la app. Revisa que la variable se llame exactamente `GEMINI_API_KEY` y **vuelve a publicar** (Vercel → Deployments → ⋯ → Redeploy). Las variables nuevas solo valen después de un nuevo deploy.
- `"gemini":{"ok":true,"modelo":"..."}` → conectado. La foto y la charla ya usan la IA gratuita.
- `"ok":false` con `"motivo"` → el motivo explica qué hacer:
  - **clave rechazada** → copia de nuevo la clave en aistudio.google.com, entera y sin espacios.
  - **cuota agotada** → la cuota gratis del día (o del minuto) se acabó; vuelve a probar más tarde.
  - **región** → Google no ofrece el plan gratis en la región del servidor: en Vercel, Settings → Functions → Region → Washington D.C. (iad1), y vuelve a publicar.
  - **modelo** → define `GEMINI_MODEL` con un modelo que aparezca en tu AI Studio.

La prueba se puede usar 3 veces por minuto. La **demostración del enlace de claude.ai nunca se conecta a Gemini**: solo la app publicada en Vercel.
