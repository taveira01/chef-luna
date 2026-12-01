# Chef Luna — versão completa em ESPANHOL

> Todo o app, a voz, as respostas da Luna e os 300 pratos estão em espanhol. Este guia de instalação continua em português, para você.

App de cozinha com 300 pratos de frango. Reconhece o prato pela foto, entende pedidos por voz ou texto, escreve a receita e guia o preparo passo a passo, com animação, narração e cronômetro.

## Como funciona

- `public/index.html`: o app inteiro (tela, animações e os 300 pratos).
- `lib/luna.js`: conversa com a IA (Claude, da Anthropic). A chave fica só no servidor.
- `server.js`: servidor para rodar no seu computador ou em qualquer hospedagem Node.
- `api/luna.js` + `vercel.json`: o mesmo servidor no formato da Vercel.
- `catalogo.txt`: a lista dos 300 pratos que a IA usa para reconhecer e sugerir.

O progresso de cada pessoa (favoritos, "já fiz", conversa) fica salvo no próprio celular dela.

## 1. Pegue uma chave da API

1. Crie uma conta em https://console.anthropic.com e adicione créditos.
2. Em **API Keys**, crie uma chave. Ela começa com `sk-ant-`. Guarde em segredo.

Custo estimado: cada receita ou foto analisada custa alguns centavos de dólar. Acompanhe o gasto no console e defina um limite mensal lá.

## 2. Testar no seu computador

Precisa do Node.js 22 ou mais novo (https://nodejs.org).

```powershell
cd chef-luna-app
npm install
$env:ANTHROPIC_API_KEY = "sk-ant-sua-chave"
npm start
```

Abra http://localhost:3000.

## 3. Publicar na internet (Vercel, grátis para começar)

1. Crie uma conta em https://vercel.com e instale a ferramenta: `npm i -g vercel`
2. Dentro da pasta `chef-luna-app`, rode `vercel` e siga as perguntas.
3. No painel da Vercel: **Settings → Environment Variables**, adicione `ANTHROPIC_API_KEY` com a sua chave.
4. Rode `vercel --prod`. Você recebe um endereço `https://...vercel.app` para mandar para a cliente.

Também funciona em Render, Railway ou qualquer servidor Node: comando de início `npm start`, variável `ANTHROPIC_API_KEY`.

## 4. Instalar no celular

Abra o endereço no celular:
- **Android (Chrome):** menu ⋮ → "Adicionar à tela inicial".
- **iPhone (Safari):** botão Compartilhar → "Adicionar à Tela de Início".

O app abre em tela cheia, com o ícone da Luna.

## Voz

- **Falar com a Luna (microfone):** usa o reconhecimento de voz do navegador. Funciona no Chrome (Android e computador) e no Safari do iPhone. No Firefox não funciona; lá dá para digitar.
- **Idioma da voz:** espanhol. Se o aparelho estiver em espanhol de algum país (México, Argentina...), a Luna usa esse sotaque; senão, espanhol da Espanha.
- **Luna falando:** usa a voz em espanhol do próprio aparelho.

## Configurações opcionais

| Variável | Padrão | Para quê |
|---|---|---|
| `LUNA_MODEL` | `claude-haiku-5-5` | Modelo de IA (o mais barato); use `claude-opus-5-5` para mais qualidade |
| `LUNA_RATE` | `12` | Pedidos por minuto por pessoa (protege sua conta de abuso) |
| `PORT` | `3000` | Porta do servidor local |

## Limites

- O app não gera vídeos reais. O "passo a passo em vídeo" é o modo cozinhar animado e narrado, e cada receita tem um link para vídeos no YouTube.
- As receitas são escritas pela IA quando a pessoa abre o prato (leva de 10 a 40 segundos) e ficam guardadas no aparelho e no servidor depois.
- Não tem pagamento dentro do app. Venda pela Hotmart, Kiwify etc. e entregue a cada cliente um código de acesso (veja abaixo).

## Versão 2.0: segurança e recursos profissionais

Leia o `SEGURANCA.md` para ver tudo que foi revisado. O essencial:

### Códigos de acesso (recomendado para vender)

Cadastre na hospedagem a variável `LUNA_ACCESS_CODES` com um código por cliente, separados por vírgula:

```
LUNA_ACCESS_CODES=LUNA-ANA-7K2P,LUNA-JOAO-9XQ4
```

Na primeira vez, o app pede o código e guarda no celular. Para cortar alguém, apague o código dele e publique de novo. Sem essa variável, qualquer pessoa com o link usa (e gasta seus créditos).

### Proteções de custo

- `LUNA_DAILY_LIMIT` (padrão 2000): máximo de chamadas à IA por dia.
- `LUNA_RATE` (padrão 12): pedidos por minuto por pessoa.
- Receitas iguais ficam guardadas no servidor e não são pagas de novo.
- **Defina também um limite mensal no console da Anthropic.**

### Para quem programa

```powershell
npm install
npm test
copy .env.example .env
npm run dev
```

`npm test` roda sem gastar créditos. O GitHub roda os testes sozinho a cada envio (`.github/workflows/ci.yml`).
Monitoramento: `GET /api/health` responde `{"ok":true}`.

### Novidades no app

- Abre sem internet (catálogo, favoritos e receitas já vistas).
- Tela fica ligada enquanto cozinha.
- Botão para compartilhar a lista de compras no WhatsApp.
- Aviso de nova versão disponível.

### Novidades da versão 2.1

- **Comandos de voz no modo cozinha:** com as mãos sujas, diga "próximo", "voltar", "repetir", "cronômetro" ou "sair" (em espanhol: "siguiente", "atrás", "repetir", "temporizador", "salir").
- **Notas e estrelas** em cada prato; a nota aparece no cartão.
- **Filtro ⚡ Até 30 min** e botão **🎲 Me surpreenda** (sorteia um prato que a pessoa ainda não fez).
- **Dicas de cozinha** aparecem enquanto a receita é escrita.
- **Limite global opcional** com Upstash (veja SEGURANCA.md).

### Novidades da versão 2.2 (para quem vende)

**Gerar códigos de acesso** (um por cliente, difíceis de adivinhar e fáceis de digitar):

```powershell
npm run codigos -- 50
npm run codigos -- 10 PROMO
```

A última linha da saída vai direto na variável LUNA_ACCESS_CODES (some aos códigos que já existem).

**Painel de uso:** cadastre uma senha longa em LUNA_ADMIN_TOKEN e consulte:

```powershell
curl.exe -H "Authorization: Bearer SUA_SENHA" https://seu-app.vercel.app/api/stats
```

Mostra pedidos por tipo, erros, quantas receitas vieram do cache (economia), tempo médio da IA e quantos códigos estão ativos. Não mostra dados de clientes. Na Vercel, os números são de cada instância e zeram quando ela reinicia.

**Registros do servidor:** cada pedido gera uma linha JSON (tipo, status, tempo em ms), sem IP nem código, fácil de filtrar no painel da hospedagem.

### Novidades da versão 2.3

- **Cronômetros em segundo plano:** ao avançar de passo com o cronômetro rodando, ele vira um aviso flutuante no canto da tela e continua contando. Dá para ter vários ao mesmo tempo, e cada um apita ao terminar.
- **Cardápio da semana** (aba Meus): 7 pratos variados que a pessoa ainda não fez, priorizando os favoritos. Cada dia pode ser trocado, e há uma **lista de compras unificada** com os ingredientes das receitas já abertas, pronta para compartilhar.
- **Tour de boas-vindas** com a Luna na primeira abertura (4 telas, com opção de pular).
- **Botão "Instalar app"** no Android/Chrome, quando o navegador permite.

### Novidades da versão 2.5 (chef profissional + IA)

- **Ficha técnica de chef** em cada receita: nutrição por porção (kcal, proteína, carboidrato, gordura), **mise en place** com checklist, **toque de chef** (técnica profissional) e **erros comuns** com como evitar.
- **Trocar ingrediente com IA:** botão "↔ Trocar" em cada ingrediente; a Luna sugere até 3 substitutos com a quantidade equivalente, e um toque aplica a troca na receita. As sugestões ficam guardadas no servidor (não são pagas de novo).
- **Dúvida no meio do preparo:** no modo cozinha, "💬 Dúvida neste passo" pergunta à Luna sabendo exatamente em que passo a pessoa está ("o frango soltou água, e agora?"). Com a narração ligada, ela responde em voz alta.
- **Níveis e conquistas:** Aprendiz → Ajudante → Cozinheira → Sous-chef → Chef → Chef estrelada, com barra de progresso, medalhas (primeiro prato, 10, 50, mestre de cada categoria) e comemoração ao subir de nível.

As receitas já guardadas no celular continuam funcionando; os blocos novos aparecem nas receitas geradas a partir desta versão.

### Novidades da versão 3.0 — Cozinha Inteligente

Construída a partir da especificação `ESPEC-cozinha-inteligente.md` (histórias US-01, US-03, US-04, US-05 e US-09).

- **🧊 Cozinhar com o que tenho:** na tela Início, a pessoa toca nos ingredientes, digita ou fala. A Luna mostra até 5 pratos do catálogo, com uma barra de quanto ela já tem, o que o prato usa e o que falta comprar. Se nada servir, a Luna cria um prato com esses ingredientes.
- **🥗 Adaptar a receita:** em cada prato, escolha uma restrição (sem lactose, sem glúten, low carb, alergia…) ou escreva outra. A receita é reescrita mostrando o que mudou ("creme de leite → creme de coco"). Em caso de alergia, aparece o aviso de conferir os rótulos. Se a restrição não permitir o prato, a Luna explica e sugere 3 pratos que já atendem.
- **Minhas restrições** (aba Meus): marcadas uma vez, todas as receitas já chegam adaptadas, com o selo "adaptada para você". Se a adaptação falhar, aparece a receita original com um aviso, nunca sem ele.
- **Porções de 1 a 20 sem gastar IA:** as quantidades são recalculadas no próprio celular ("1/2 xícara" para 6 pessoas vira "¾ xícara"). "A gosto" continua "a gosto", e o que não dá para converter fica "ajuste a gosto".
- **🧾 Lista de compras por seção:** Açougue, Hortifrúti, Laticínios e ovos, Temperos e Mercearia, com quantidades somadas e itens marcáveis (os marcados vão para o fim e ficam salvos). Botão "Limpar lista" com confirmação.

**Custo mais baixo possível (padrão novo):**
- O modelo padrão agora é o **Claude Haiku 5.5**, o mais barato. Para mais qualidade, defina `LUNA_MODEL=claude-opus-5-5`.
- Mudar o número de porções não chama mais a IA (antes, cada número de porções era uma receita nova).
- Sugestões da despensa, adaptações e trocas de ingrediente ficam guardadas no servidor e no celular: a mesma pergunta não é paga duas vezes.
- O catálogo dos 300 pratos vai em cache no prompt, o que barateia as chamadas que usam o catálogo.

### Versión 3.1: entrega por Hotmart

La persona entra con su nombre y el email de la compra. Hotmart habilita o corta el acceso automáticamente (compra, reembolso, chargeback). Paso a paso completo en **HOTMART.md**.

### Versión 3.2: nuevo diseño

Colores, tipografía y mascota alineados con la página de ventas: fondo crema cálido, naranja y dorado, títulos en Poppins, Luna como robot chef con corona dorada y el banner del producto en la pantalla de entrada y en el inicio (`public/hero.jpg`; reemplázalo por otra imagen con el mismo nombre si cambias la portada).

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
