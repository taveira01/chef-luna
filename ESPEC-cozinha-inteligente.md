# Chef Luna — Cozinha Inteligente (próxima evolução)

| | |
|---|---|
| **Status** | Rascunho em construção. Construídas: US-01, US-03, US-04, US-05, US-09 (v3.0) |
| **Dono** | ⚠ provisional — dono do produto Chef Luna (a definir, Q1) |
| **Plataformas** | Ambas: todas as histórias no celular e no computador (decisão do dono, 01/12/2026) |
| **Última atualização** | 01/12/2026 |

> **Contexto de governança:** projeto novo, sem registro formal de decisões nem matriz de acesso aprovada. As regras que dependem de decisão estão em §13 como perguntas em aberto, e os itens propostos sem confirmação estão marcados com **⚠ provisional**. A base é a versão 2.5 já construída (300 pratos, foto, voz, modo cozinha, cardápio, níveis).

## 1. Resumo da funcionalidade

A "Cozinha Inteligente" transforma a Chef Luna de um livro de receitas guiado em uma chef que se adapta à pessoa: cozinha com o que há na geladeira, ajusta receitas a restrições e porções, avalia o prato pronto pela foto e organiza as compras. O resultado esperado é que a pessoa cozinhe mais vezes e avance no desafio dos 300 pratos.

## 2. História da funcionalidade

- **Problema hoje** — A pessoa precisa escolher um prato do catálogo e ter todos os ingredientes. Não há como partir do que ela tem em casa, adaptar a uma restrição (sem lactose, menos gordura), saber se o prato ficou certo, nem levar a lista de compras organizada ao mercado. O progresso fica preso a um único aparelho.
- **O que muda** — A Luna sugere pratos a partir dos ingredientes disponíveis, reescreve receitas para restrições e porções, comenta a foto do prato pronto com dicas de melhoria, monta a lista de compras agrupada por seção do mercado e lembra a pessoa de tirar o frango do congelador. Opcionalmente, o progresso passa a acompanhar a pessoa entre aparelhos.
- **Medidas de sucesso** — ⚠ provisional (Q2): pratos marcados como feitos por pessoa por semana; percentual de receitas abertas que chegam ao fim do modo cozinha; uso semanal do "Cozinhar com o que tenho"; retenção em 30 dias.

## 3. Personas

| Persona | Descrição | Plataforma principal |
|---|---|---|
| Cozinheira de casa | Comprou o app, cozinha para a família, quer variar o frango sem complicação | Celular |
| Pessoa com restrição | Tem restrição alimentar ou meta de dieta e precisa adaptar receitas | Celular |
| Vendedor do app | Vende acessos e acompanha o uso e o custo da IA | Computador |

## 4. Escopo

**Dentro do escopo**
- Cozinhar com os ingredientes que a pessoa tem
- Adaptar receita a restrição alimentar e a número de porções
- Avaliação do prato pronto por foto
- Lista de compras inteligente, agrupada por seção do mercado, com itens marcáveis
- Lembrete para descongelar o frango
- Guardar e remover adaptações feitas
- Sincronizar o progresso entre aparelhos (opcional, depende de Q3)

**Fora do escopo**

| Item | Coberto por / motivo |
|---|---|
| Pagamento e venda de acessos | Feito fora do app (Hotmart, Kiwify); o app só valida o código de acesso |
| Pratos sem frango | Fora da proposta do produto (300 pratos de frango) |
| Vídeo gravado de cada receita | O modo cozinha animado e narrado cumpre esse papel; links para vídeos externos já existem |
| Comunidade, comentários entre usuários e ranking público | Não há contas nem moderação; seria uma funcionalidade própria |
| Recomendação médica ou nutricional individual | A Luna dá estimativas, nunca prescrição (BR-04) |

## 5. Histórias de usuário e critérios de aceitação

### Cozinhar com o que tenho

### US-01 — Como cozinheira de casa, posso informar os ingredientes que tenho, para receber pratos que consigo fazer agora
- **Prioridade:** Must
- **Plataforma:** Ambas ⚠ provisional (Q4)

| AC | Tipo | Dado que | Quando | Então | Plataforma |
|---|---|---|---|---|---|
| AC-01 | Caminho feliz | tenho frango, batata e queijo | informo esses itens por texto ou voz | vejo até 5 pratos do catálogo, do que usa mais dos meus itens para o que usa menos, cada um mostrando o que falta comprar | Ambas |
| AC-02 | Algo dá errado | informo itens que não combinam com nenhum prato do catálogo | peço sugestões | a Luna oferece uma receita criada por ela com esses itens, marcada como "Criação da Luna" | Ambas |
| AC-03 | Algo dá errado | estou sem internet | peço sugestões | vejo a mensagem MSG-01 e os itens digitados continuam na tela | Ambas |

### US-02 — Como cozinheira de casa, posso tirar uma foto da geladeira aberta, para não precisar digitar os ingredientes
- **Prioridade:** Should
- **Plataforma:** Celular ⚠ provisional (Q4)

| AC | Tipo | Dado que | Quando | Então | Plataforma |
|---|---|---|---|---|---|
| AC-01 | Caminho feliz | abro "Cozinhar com o que tenho" | tiro uma foto da geladeira | vejo a lista de ingredientes reconhecidos, posso remover ou acrescentar itens e então pedir sugestões (US-01) | Celular |
| AC-02 | Algo dá errado | a foto está escura ou não mostra comida | envio a foto | vejo MSG-02 e posso tentar outra foto ou digitar | Celular |

### Adaptar a receita

### US-03 — Como pessoa com restrição, posso pedir uma versão da receita adaptada à minha restrição, para cozinhar sem risco
- **Prioridade:** Must
- **Plataforma:** Ambas

| AC | Tipo | Dado que | Quando | Então | Plataforma |
|---|---|---|---|---|---|
| AC-01 | Caminho feliz | estou numa receita | escolho "sem lactose" | vejo a receita reescrita, com os ingredientes trocados destacados e a nutrição recalculada | Ambas |
| AC-02 | Algo dá errado | escolho uma restrição que o prato não permite adaptar sem descaracterizar (ex.: "sem frango") | peço a adaptação | a Luna explica por que não dá e sugere até 3 pratos do catálogo que já atendem à restrição | Ambas |
| AC-03 | Algo dá errado | a restrição é alergia grave | a receita é adaptada | vejo o aviso MSG-03 sobre conferir os rótulos | Ambas |

### US-04 — Como cozinheira de casa, posso definir minhas restrições uma única vez, para que todas as receitas já venham adaptadas
- **Prioridade:** Should
- **Plataforma:** Ambas

| AC | Tipo | Dado que | Quando | Então | Plataforma |
|---|---|---|---|---|---|
| AC-01 | Caminho feliz | marquei "sem lactose" nas minhas preferências | abro qualquer receita | ela já vem adaptada, com o selo "adaptada para você" | Ambas |
| AC-02 | Caminho feliz | tenho uma restrição salva | removo a restrição | as próximas receitas voltam a ser a versão original | Ambas |
| AC-03 | Algo dá errado | a adaptação falha (IA indisponível) | abro a receita | vejo a receita original com MSG-04, nunca uma receita sem o aviso | Ambas |

### US-05 — Como cozinheira de casa, posso escalar a receita para qualquer número de porções sem esperar a IA de novo, para cozinhar para mais gente
- **Prioridade:** Should
- **Plataforma:** Ambas

| AC | Tipo | Dado que | Quando | Então | Plataforma |
|---|---|---|---|---|---|
| AC-01 | Caminho feliz | a receita está aberta para 4 porções | escolho 10 | as quantidades com número são recalculadas na hora, e "a gosto" continua "a gosto" | Ambas |
| AC-02 | Algo dá errado | uma quantidade não pode ser convertida (ex.: "1 pitada") | escalo | o item fica marcado "ajuste a gosto" em vez de mostrar um número errado | Ambas |

### US-06 — Como cozinheira de casa, posso ver, guardar e apagar as adaptações que pedi, para reutilizá-las sem pagar de novo
- **Prioridade:** Could
- **Plataforma:** Ambas

| AC | Tipo | Dado que | Quando | Então | Plataforma |
|---|---|---|---|---|---|
| AC-01 | Caminho feliz | adaptei uma receita | abro "Meu caderno" | vejo a adaptação guardada e posso reabri-la | Ambas |
| AC-02 | Caminho feliz | tenho uma adaptação guardada | apago a adaptação | ela some do caderno e a receita original continua disponível | Ambas |
| AC-03 | Algo dá errado | apaguei por engano | toco em "Desfazer" em até 10 segundos | a adaptação volta | Ambas |

### Depois de cozinhar

### US-07 — Como cozinheira de casa, posso enviar a foto do meu prato pronto, para receber a avaliação da Luna e dicas de melhoria
- **Prioridade:** Should
- **Plataforma:** Ambas

| AC | Tipo | Dado que | Quando | Então | Plataforma |
|---|---|---|---|---|---|
| AC-01 | Caminho feliz | terminei o modo cozinha | envio a foto do prato | recebo um comentário positivo, 1 ou 2 dicas concretas e o prato é marcado como feito, com a foto no meu caderno | Ambas |
| AC-02 | Algo dá errado | a foto não mostra o prato da receita | envio | a Luna diz que não reconheceu o prato e permite marcar como feito sem avaliação | Ambas |
| AC-03 | Algo dá errado | a foto mostra frango com aparência crua por dentro | envio | a Luna alerta para o ponto seguro (BR-02) antes de qualquer elogio | Ambas |

### US-08 — Como cozinheira de casa, posso apagar fotos e avaliações do meu caderno, para controlar o que fica guardado
- **Prioridade:** Should
- **Plataforma:** Ambas

| AC | Tipo | Dado que | Quando | Então | Plataforma |
|---|---|---|---|---|---|
| AC-01 | Caminho feliz | tenho fotos no caderno | apago uma foto | ela é removida do aparelho e de qualquer cópia sincronizada | Ambas |
| AC-02 | Algo dá errado | o aparelho está sem espaço | tento guardar nova foto | vejo MSG-05 e o prato é marcado como feito sem a foto | Ambas |

### Compras e planejamento

### US-09 — Como cozinheira de casa, posso ver a lista de compras agrupada por seção do mercado e marcar o que já peguei, para comprar mais rápido
- **Prioridade:** Must
- **Plataforma:** Ambas

| AC | Tipo | Dado que | Quando | Então | Plataforma |
|---|---|---|---|---|---|
| AC-01 | Caminho feliz | tenho um cardápio da semana | abro a lista de compras | os itens aparecem somados (ex.: "Alho — 6 dentes") e agrupados em Açougue, Hortifrúti, Mercearia, Laticínios e Temperos | Ambas |
| AC-02 | Caminho feliz | estou no mercado | marco um item | ele vai para o fim da lista, riscado, e continua marcado se eu fechar o app | Ambas |
| AC-03 | Caminho feliz | terminei as compras | toco em "Limpar lista" e confirmo | a lista é esvaziada; o cardápio continua | Ambas |
| AC-04 | Algo dá errado | duas receitas usam a mesma coisa com unidades diferentes ("1 xícara" e "200 g") | a lista é montada | o item aparece uma vez com as duas quantidades lado a lado, sem conversão inventada | Ambas |

### US-10 — Como cozinheira de casa, posso receber um lembrete para tirar o frango do congelador, para não ficar sem o prato do dia
- **Prioridade:** Could
- **Plataforma:** Celular ⚠ provisional (Q4)

| AC | Tipo | Dado que | Quando | Então | Plataforma |
|---|---|---|---|---|---|
| AC-01 | Caminho feliz | tenho um prato no cardápio de amanhã e ativei lembretes | chega o horário escolhido (padrão 20h da véspera) | recebo NT-01 | Celular |
| AC-02 | Caminho feliz | não quero mais lembretes | desativo em Preferências | nenhum lembrete chega | Celular |
| AC-03 | Algo dá errado | recusei a permissão de notificações | ativo lembretes | vejo MSG-06 e o lembrete aparece dentro do app ao abrir | Celular |

### Continuidade entre aparelhos

### US-11 — Como cozinheira de casa, posso continuar meu progresso em outro aparelho, para não perder favoritos, notas e pratos feitos
- **Prioridade:** Could
- **Plataforma:** Ambas

| AC | Tipo | Dado que | Quando | Então | Plataforma |
|---|---|---|---|---|---|
| AC-01 | Caminho feliz | uso meu código de acesso em um segundo aparelho | entro | vejo os mesmos favoritos, notas, pratos feitos e cardápio | Ambas |
| AC-02 | Algo dá errado | editei a mesma nota em dois aparelhos sem internet | os dois voltam a ficar online | fica a edição mais recente, e a outra é mostrada como "versão anterior" por 7 dias | Ambas |
| AC-03 | Caminho feliz | quero apagar todos os meus dados | toco em "Apagar meus dados" e confirmo | os dados são removidos do aparelho e da nuvem, e o código de acesso continua válido | Ambas |

## 6. Jornada e telas

### 6.1 Jornada
1. Na tela Início, a pessoa toca em "Cozinhar com o que tenho", informa os itens (texto, voz ou foto da geladeira) e recebe sugestões (US-01, US-02).
2. Ela abre um prato. Se tiver restrições salvas, ele já vem adaptado (US-04). Senão, pode adaptar (US-03) e ajustar as porções (US-05).
3. Cozinha no modo cozinha, que já existe. Ao terminar, envia a foto do prato e recebe a avaliação (US-07).
4. No "Meu caderno", revê adaptações e fotos (US-06, US-08), monta o cardápio, faz a lista de compras agrupada (US-09) e recebe o lembrete de descongelar (US-10).
5. Ao trocar de celular, entra com o mesmo código e continua de onde parou (US-11).

### 6.2 Telas
| Tela | Histórias | Design web | Design celular | Situação |
|---|---|---|---|---|
| Cozinhar com o que tenho | US-01, US-02 | Q5 | Q5 | Pendente |
| Receita: seletor de restrição e porções | US-03, US-05 | Q5 | Q5 | Pendente |
| Preferências (restrições, lembretes, apagar dados) | US-04, US-10, US-11 | Q5 | Q5 | Pendente |
| Avaliação do prato pronto | US-07 | Q5 | Q5 | Pendente |
| Meu caderno: adaptações e fotos | US-06, US-08 | Q5 | Q5 | Pendente |
| Lista de compras por seção | US-09 | Q5 | Q5 | Pendente |

### 6.3 Entrega web e celular
- **O que é construído em cada plataforma** — Web: US-01, US-03 a US-09, US-11. Celular: US-01 a US-11.
- **Diferenças** — No computador, a foto da geladeira (US-02) é feita por upload de arquivo, não pela câmera ⚠ provisional (Q4).
- **Itens de uma plataforma só** — US-10 · Celular · lembretes só fazem sentido no aparelho que vai para a cozinha · Rever? N.
- **Recursos do aparelho usados** — Câmera (US-02, US-07): sem permissão, escolher foto da galeria ou digitar. Microfone (US-01): sem permissão, digitar. Notificações (US-10): sem permissão, aviso dentro do app (MSG-06).

## 7. Regras de negócio
| ID | Regra | Aplica-se a | Plataforma | Decisão de origem |
|---|---|---|---|---|
| BR-01 | Sugestões e adaptações vêm do catálogo dos 300 pratos sempre que algum servir. Só quando nenhum servir a Luna cria uma receita, e ela é identificada como "Criação da Luna". | US-01, US-03 | Ambas | Comportamento atual da v2.5 |
| BR-02 | Toda receita, adaptação e avaliação mantém a regra de frango a 74 °C no centro e nunca sugere frango malpassado. | US-03, US-07 | Ambas | Regra fixa da v2.0 |
| BR-03 | Restrição marcada como alergia sempre mostra o aviso de conferir rótulos; a Luna não garante ausência de traços. | US-03, US-04 | Ambas | ⚠ provisional (Q6) |
| BR-04 | Valores nutricionais são estimativas por porção e são rotulados assim; o app não dá recomendação médica. | US-03, US-05 | Ambas | ⚠ provisional (Q6) |
| BR-05 | Escalar porções não chama a IA; quantidades que não dão para converter ficam "ajuste a gosto". | US-05 | Ambas | ⚠ provisional |
| BR-06 | Uma adaptação ou avaliação já feita não é cobrada de novo: fica guardada e é reaproveitada. | US-03, US-06, US-07 | Ambas | Cache de receitas da v2.0 |
| BR-07 | O uso de IA destas funções conta nos mesmos limites por minuto e por dia já existentes. | US-01 a US-07 | Ambas | Limites da v2.0 |
| BR-08 | Fotos do prato e da geladeira são usadas só para a análise; não ficam guardadas no servidor. | US-02, US-07 | Ambas | ⚠ provisional (Q7) |

## 8. Informações registradas
| Campo | Descrição | Pessoal ou sensível? |
|---|---|---|
| Restrições alimentares | Ex.: sem lactose, alergia a amendoim | **Sim — sensível (saúde)** |
| Ingredientes informados | O que a pessoa tem em casa | Não |
| Foto da geladeira | Imagem enviada para reconhecimento | **Sim — pode mostrar o interior da casa** |
| Foto do prato pronto | Imagem guardada no caderno | **Sim — pode mostrar pessoas e a casa** |
| Avaliação da Luna | Texto sobre o prato | Não |
| Notas, favoritos, pratos feitos, cardápio | Progresso no desafio | Não (pessoal só se sincronizado com identificação, Q3) |
| Horário do lembrete | Preferência de notificação | Não |
| Código de acesso | Credencial de compra | **Sim — credencial** |

## 9. Mensagens e erros
| ID | Gatilho | Mensagem para o usuário | Onde (web) | Onde (celular) |
|---|---|---|---|---|
| MSG-01 | US-01 sem internet | "Sem internet agora. Seus ingredientes ficaram salvos; tente de novo quando conectar." | Abaixo da lista | Abaixo da lista |
| MSG-02 | US-02 foto ilegível | "Não consegui ver bem a geladeira. Tente com mais luz ou digite os ingredientes." | Sobre a foto | Sobre a foto |
| MSG-03 | US-03 alergia | "Receita adaptada. Em caso de alergia, confira sempre o rótulo de cada ingrediente." | Topo da receita | Topo da receita |
| MSG-04 | US-04 falha na adaptação | "Não consegui adaptar agora. Esta é a receita original: confira os ingredientes antes de cozinhar." | Topo da receita | Topo da receita |
| MSG-05 | US-08 sem espaço | "Sem espaço para a foto. Marquei o prato como feito mesmo assim." | Aviso rápido | Aviso rápido |
| MSG-06 | US-10 permissão negada | "As notificações estão desligadas. Vou te lembrar quando você abrir o app." | — | Em Preferências |

## 10. Notificações
| ID | Gatilho | Canal | O que diz | Ao tocar / alternativa |
|---|---|---|---|---|
| NT-01 | Prato do cardápio de amanhã, no horário escolhido | Push | "Amanhã tem [prato]! Que tal tirar o frango do congelador agora?" | Abre o prato; sem permissão, aviso dentro do app (MSG-06) |

## 11. Quem pode fazer o quê
⚠ provisional — não existe modelo de acesso aprovado (Q8).

| Ação | Cliente com código | Vendedor (admin) |
|---|---|---|
| Usar todas as funções de cozinha (US-01 a US-10) | Sim | Sim (com um código) |
| Ver e apagar o próprio caderno, fotos e restrições | Só os próprios | Não |
| Sincronizar progresso (US-11) | Só os próprios | Não |
| Ver dados ou fotos de outro cliente | Não | Não |
| Ver números agregados de uso e custo | Não | Sim |
| Criar e revogar códigos de acesso | Não | Sim |

## 12. Dependências e premissas
- **Depende de** — Serviço de IA com visão (já usado); para a US-11, um armazenamento na nuvem com isolamento por pessoa (Q3); para a US-10, notificações push no app instalado.
- **Premissas** — O catálogo de 300 pratos continua sendo a base; o acesso segue por código, sem senha; o custo extra de IA destas funções cabe no orçamento atual (Q2).

## 13. Perguntas em aberto
| # | Pergunta | Dono | Bloqueia | Prazo |
|---|---|---|---|---|
| Q1 | Quem é o dono do produto que aprova esta especificação? | Você (dono do negócio) | Verificação | — |
| Q2 | Quais metas de sucesso e qual teto de custo mensal de IA por cliente? | Dono do produto | US-01, US-07 | — |
| Q3 | A sincronização (US-11) entra? Exige guardar dados na nuvem, o que traz o checklist de banco (isolamento por pessoa, backup, exclusão). | Dono do produto | US-11 | — |
| Q4 | Confirmar a divisão por plataforma (US-01, US-02 e US-10 propostas acima). | Dono do produto | US-01, US-02, US-10 | — |
| Q5 | Quem desenha as 6 telas novas e onde ficam os designs? | Dono do produto | Todas as telas | — |
| Q6 | O texto de aviso sobre alergia e nutrição precisa de revisão jurídica ou de nutricionista? | Dono do produto | US-03, US-04 | — |
| Q7 | Fotos do prato ficam só no aparelho, ou sincronizam junto (US-11)? | Dono do produto | US-08, US-11 | — |
| Q8 | Aprovar o modelo de acesso proposto em §11. | Dono do produto | Verificação | — |

> **Atenção:** Q2 e Q4 bloqueiam histórias Must (US-01). Elas precisam ser respondidas, ou a prioridade precisa baixar, antes da verificação.

**Respostas do dono (01/12/2026):** Q2: custo o mais baixo possível (modelo padrão Haiku 5.5, porções sem IA, cache). Q3: sincronização aprovada (a construir; exige banco com isolamento por pessoa). Q4: todas as histórias nas duas plataformas. Q5: o design segue o visual atual da Chef Luna.

## 14. Definição de Pronto e de Feito

**Pronto para construir** (conferido antes da verificação)
- [x] Toda história tem critérios de aceitação, incluindo um caso "algo dá errado"
- [ ] Toda tela tem link de design ou pergunta em aberto (hoje: todas em Q5)
- [x] Regras, mensagens e notificações estão escritas
- [ ] Quem pode fazer o quê confirmado (Q8)
- [x] Informações pessoais e sensíveis marcadas em §8
- [ ] Nenhuma pergunta em aberto bloqueia história Must (Q2, Q4)
- [x] Plataformas marcadas e §6.3 preenchida (com itens provisórios)
- [ ] Revisado com o dono do produto

**Feito** (conferido ao fim da construção)
- [ ] O comportamento bate com todos os critérios de aceitação
- [ ] Os textos batem com §9
- [ ] Restrições e fotos só são visíveis para a própria pessoa
