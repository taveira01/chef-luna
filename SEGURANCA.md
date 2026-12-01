# Revisão de segurança e qualidade — Chef Luna

## O que foi encontrado e corrigido

| # | Risco | Antes | Agora |
|---|---|---|---|
| 1 | Qualquer pessoa com o link gastava seus créditos | API aberta | **Códigos de acesso** (`LUNA_ACCESS_CODES`), comparados em tempo constante, mais tela de entrada no app |
| 2 | Conta da API esvaziada por abuso ou bug | Só limite por minuto | Limite por minuto **e** teto diário (`LUNA_DAILY_LIMIT`), timeout de 90 s e no máximo 1 nova tentativa por pedido |
| 3 | Falsificar IP para driblar o limite | Confiava em `X-Forwarded-For` | Só confia com `TRUST_PROXY=1`; o limite também conta por código de acesso |
| 4 | Servidor virar "ChatGPT grátis" (prompt injection) | O servidor aceitava texto livre | O servidor monta todos os prompts; a Luna recusa assuntos fora da cozinha; textos escritos em fotos são ignorados |
| 5 | Resposta da IA quebrar o app ou injetar conteúdo | JSON usado como veio | **Higienização**: tamanhos máximos, ids conferidos contra o catálogo, ações de uma lista fechada, campos com tipo checado |
| 6 | XSS | Já usava `textContent` | Mantido, e agora com **CSP rígida** (`script-src 'self'`): o JavaScript saiu do HTML para `app.js` |
| 7 | Upload malicioso | Só checava o prefixo | Tipo + assinatura binária (JPEG/PNG/WebP) + tamanho; corpo do pedido limitado a 8,5 MB; a foto é reduzida no celular antes de enviar |
| 8 | Path traversal no servidor de arquivos | `startsWith` | `path.relative` (não sai de `public/`) |
| 9 | Clickjacking, sniffing, vazamento de referer | Sem cabeçalhos | CSP, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` (só câmera e microfone), HSTS, COOP |
| 10 | Erros vazando detalhes internos | — | O app recebe só um código (`rate_limited`, `budget`…); o detalhe fica no log do servidor |
| 11 | Frango malpassado na receita | — | Regra fixa: frango sempre a 74 °C no centro |
| 12 | Conversa quebrando a API | Turnos repetidos geravam erro | Turnos iguais seguidos são unidos; o histórico é validado |

## Qualidade e custo

- **Cache de receitas no servidor:** a mesma receita (prato + porções) é paga uma vez e servida na hora para todo mundo. "Pedir outra versão" força uma nova.
- **Cache do catálogo no prompt** (prompt caching): fotos e conversas ficam mais baratas e rápidas.
- **Fallback automático de modelo** se o principal recusar.
- **Testes automáticos** (`npm test`) sem gastar créditos, e **CI no GitHub** rodando testes e `npm audit` a cada envio.
- **Health check** em `/api/health` para monitoramento (UptimeRobot, BetterStack…).
- Desligamento limpo do servidor (SIGTERM) e timeouts de conexão.

## Experiência do usuário

- Funciona **sem internet** (service worker): catálogo, favoritos e receitas já abertas. Avisa quando a conexão cai e quando há versão nova.
- **Tela sempre ligada** no modo cozinha (Wake Lock).
- **Compartilhar lista de compras** (WhatsApp etc.) ou copiar.
- Foco do teclado vai para o botão principal no modo cozinha; Esc fecha; setas mudam o passo.
- Mensagens de erro claras para cada situação (sem internet, código inválido, limite do dia).

## Ainda depende de você

1. **Gerar códigos de acesso fortes** e cadastrar em `LUNA_ACCESS_CODES` (um por cliente, assim dá para revogar).
2. **Pôr limite de gasto mensal** no console da Anthropic (Settings → Limits). É a proteção final.
3. Nunca colocar a chave no código nem no GitHub (o `.gitignore` já bloqueia `.env`).
4. Na Vercel, sem configurar nada, os limites valem **por instância**. Para um limite global, crie um Redis grátis no Upstash e cadastre UPSTASH_REDIS_REST_URL e UPSTASH_REDIS_REST_TOKEN: o app passa a usar sozinho (IP e código são guardados só como hash). Se o Upstash cair, volta para o limite local.
5. Revisar `npm audit` de vez em quando (o CI já avisa).

## Checklist de segurança (versão 2.4)

| Item | Situação no Chef Luna |
|---|---|
| Esconder a chave de API | Feito. A chave só existe no servidor (variável de ambiente). O navegador nunca a recebe. |
| Limpar segredos do Git | Feito. `.env` no `.gitignore` e verificação automática com **gitleaks** no GitHub: o envio falha se aparecer uma chave. Não há histórico antigo para limpar, porque o projeto nunca foi para um repositório. |
| Chave pública do banco / RLS / parametrizar consultas / backup do banco | Não se aplica: o app não tem banco de dados. Favoritos, notas e progresso ficam no celular de cada pessoa. |
| Usuário A não edita dados do usuário B | Garantido pela arquitetura: não existe dado de uma pessoa no servidor para outra acessar. |
| Senhas com hash / cookies de sessão | Não se aplica: não há senhas nem login com sessão. O acesso é por código, que o servidor só compara por hash (SHA-256) em tempo constante. |
| Autenticação no servidor | Feito. Todo pedido à IA passa pela checagem do código de acesso no servidor. |
| Limite de tentativas no login | Feito na 2.4. Depois de 8 códigos errados em 15 minutos, aquele IP fica bloqueado (`LUNA_FAIL_MAX`). |
| Proteção contra bots | Feito. Bloqueio por tentativas, limite por minuto, teto diário e cabeçalho obrigatório. |
| Validar entradas / escapar conteúdo | Feito. Tudo é validado no servidor; o app só mostra texto como texto (nunca como HTML), com CSP rígida. |
| Restringir upload | Feito. Só JPEG, PNG ou WebP, conferidos pela assinatura do arquivo, com no máximo 4 MB. |
| Criptografar dados sensíveis | Em trânsito, HTTPS obrigatório. Não há dado sensível guardado no servidor, e os logs não têm IP nem código. |
| Cabeçalhos de segurança | Feito: CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy. |
| Forçar HTTPS | Feito. A Vercel força sozinha; no servidor próprio, com `TRUST_PROXY=1`, todo acesso http é redirecionado para https (308). |
| Atualizar | Dependência no último lançamento (SDK 1.15.0). O **Dependabot** abre atualizações sozinho toda semana, e o CI roda `npm audit`. |

**Se um dia o app tiver contas e banco de dados** (por exemplo, para sincronizar o progresso entre celulares), aí sim entram RLS, sessões em cookies seguros, hash de senha e backup. Isso é um projeto à parte.
