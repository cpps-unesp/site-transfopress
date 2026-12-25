---
name: empatizar
description: Use ao escrever ou revisar um texto que será lido fora da conversa com o agente (página ou notícia do site, resumo, documento em docs/, descrição de PR). Relê o texto como quem chega de fora, sem ter visto a conversa. Não vale para código.
---

# Empatizar: o texto tem de se sustentar sozinho

Quem abre uma página do site, um documento ou um PR não viu a conversa que o produziu: não leu as instruções, as tentativas, as correções nem as ferramentas usadas. Isso vale até para quem pediu o texto, quando volta a ele dias depois.

Antes de entregar um texto, releia-o como essa pessoa. Ela chegou por um link, por uma busca ou por um grupo de mensagens, e nunca viu a página inicial.

## O que procurar

- **Rastro do processo.** Frases que contam como o texto foi feito ("conforme pedido", "agora com mais destaque para", "após a revisão", "nesta versão"). Tire o relato e deixe só o resultado.
- **Rastro de correção.** Num texto ainda não publicado, a correção pedida muda o texto sem deixar marca. Se pediram para tirar o destaque de um tema, a versão nova não fala dele de outro jeito; ela só deixa de destacá-lo. Em página ou notícia já publicada, se a correção deve aparecer ao leitor (errata), quem decide é quem cuida do site.
- **Contexto que só a conversa tem.** Siglas, apelidos, nomes de arquivos ou de etapas, "o encontro", "o prazo", "a proposta B". O leitor precisa saber de que encontro, qual prazo, proposta de quê.
- **Falta do que o leitor veio buscar.** Quem lê uma chamada quer saber o quê, quando, onde, para quem e como participar. Se a informação está numa fonte (o pedido, outra página do site, um documento), proponha trazê-la, citando a fonte. Se não está, pergunte.
- **Sobras de migração.** No conteúdo vindo do WordPress: menus ou rodapés colados no corpo, resumos cortados no meio, imagens descritas pelo nome do arquivo ("Captura de Tela...", "image (1)"), caracteres invisíveis. O resumo e o texto alternativo das imagens também são lidos por alguém e entram na revisão.

A pergunta de cada trecho: quem chega agora precisa disto, ou só entende quem acompanhou o trabalho?

## Limites neste site

- **Não invente nem mude fatos.** Datas, nomes, títulos, instituições, números e links só mudam com fonte. Se falta uma informação de que o leitor precisa, pergunte a quem cuida do site; não preencha com suposição.
- **Textos já aprovados ou vindos do site antigo** (apresentação do grupo, verbetes, notícias publicadas, nomes de pesquisadores) não são reescritos por iniciativa do agente. Aponte o problema e proponha a mudança; quem cuida do site decide. Isso vale também para erros de grafia em nomes de pessoas, obras e instituições: o nome é um fato e se confirma na fonte.
- **Nada de conteúdo novo sem motivo.** O site mostra o que o grupo publica. Um acréscimo precisa de justificativa de relevância para o leitor.
- **Rascunho primeiro.** Mudanças no conteúdo pelo MCP do site entram como rascunho para conferência no admin. Publicar só com o sim escrito de quem cuida do site (ver `AGENTS.md`).
- **Descrição de PR e commit.** Ali o que mudou é o assunto; tire só as referências à conversa ("como você pediu").
- Mantenha o português do Brasil e o tom do texto original.

## Exemplo

Caso inventado: pediram uma notícia sobre um encontro e, na revisão, que o prazo de inscrição fosse antecipado em uma semana.

- Errado: "Como combinado, antecipamos o prazo em uma semana."
- Certo: "As inscrições para o [nome do encontro] vão até [data e hora, com fuso]."

A versão certa só se escreve com a data e a hora que estão no pedido ou noutra fonte. Se não estão, pergunte.

## Ao revisar a pedido

Quando alguém pedir para revisar um texto com esta skill, devolva uma lista curta: o trecho, o problema e a proposta de texto. Marque quais propostas dependem de uma informação que você não tem e quais usam informação de outra página (diga qual). Confira os links no texto original (os campos `href`), não só o texto visível.

---

Ideia adaptada da skill "Empathize" de Alex Volkov ([altryne/vstack](https://github.com/altryne/vstack/blob/e8e691fcdb087d9e9065b7762882502c46c4c305/skills/empathize/SKILL.md), commit e8e691f). Este texto foi escrito para este repositório e não copia o original, que não tem licença publicada.
