# Ligar um endereço *.franca.unesp.br a um site na Cloudflare

Guia para dar a um site de grupo (um Worker na conta Cloudflare do CPPS) um endereço da Unesp, como `transfopressbrasil.franca.unesp.br`. Vale para os próximos sites. Nos exemplos, `<endereço>` é o nome completo na Unesp (por exemplo `transfopressbrasil.franca.unesp.br`), `<nome>` é a primeira parte dele (por exemplo `transfopressbrasil`) e `<worker>` é o nome do Worker (por exemplo `transfopress-site`). O nome intermediário na zona `cppsunesp.org` segue o padrão `<nome>-site.cppsunesp.org`: `transfopressbrasil-site`, `jfb-site` e assim por diante.

## Como funciona

O DNS de `franca.unesp.br` é da TI da Unesp (servidores `ns1.unesp.br` e `ns2.unesp.br`) e não está na Cloudflare. A ligação tem três partes:

1. **CNAME na Unesp:** a TI aponta `<endereço>` para `<nome>-site.cppsunesp.org`, um nome na zona `cppsunesp.org`, que é nossa e está na Cloudflare.
2. **Custom hostname na zona `cppsunesp.org`** (Cloudflare for SaaS): avisa a Cloudflare de que o nome da Unesp é nosso e faz sair o certificado HTTPS para ele. Sem isso, o navegador mostra erro de certificado, e por http a Cloudflare devolve o erro 1001.
3. **Rota do Worker na zona:** manda os pedidos de `<endereço>` para o Worker do site. Sem a rota, o pedido vai para a Fallback Origin da zona, que é um endereço vazio, e a Cloudflare devolve o erro 522.

A zona tem uma **Fallback Origin**, configurada uma vez só, em 03/12/2026: `fallback.cppsunesp.org`, um registro `AAAA 100::` com proxy ligado. Sem ela, nenhum custom hostname passa da verificação ("Pending (Error)").

O `cpps.franca.unesp.br` funciona de outro jeito: ele aponta para `proxy.cppsunesp.org`, que é um CNAME para `site-cpps.pages.dev`, e é domínio personalizado do projeto do Cloudflare Pages. O Pages cria o custom hostname sozinho, mas os nossos sites novos são Workers. Por isso o nome de fora precisa do custom hostname e da rota na nossa zona. Um CNAME direto para o domínio do Worker (`*.workers.dev` ou um domínio próprio dele) chega à Cloudflare sem certificado.

Não é preciso pedir registros TXT à TI. Com o CNAME no lugar, a Cloudflare valida o nome e emite o certificado por HTTP em alguns minutos. Foi assim com o `novo-transfopressbrasil` e o `novo-jfb`.

## Antes de começar

- Pelo menos dois administradores no site, todos com a sessão aberta no endereço workers.dev. A passkey vale só para o endereço em que foi criada, e cada um vai precisar cadastrar outra no endereço novo.
- O ponto de restauração do banco anotado: `npx wrangler d1 time-travel info <banco>`.
- O `site` do `astro.config.mjs` já com `https://<endereço>`.
- O `wrangler.jsonc` com `"workers_dev": true` e sem `routes` (ver o passo 3 abaixo).

## 1. Na Cloudflare, zona `cppsunesp.org`

Feito no painel, na conta do CPPS. Nenhum token da ipprivm01 tem permissão para custom hostnames nem rotas; o `CF_DNS_API_TOKEN` só cria registros de DNS. Nada muda no ar enquanto a TI não trocar o DNS.

1. **DNS → Records → Add record** ([link](https://dash.cloudflare.com/981e3958937047fab2e300bc5fec6888/cppsunesp.org/dns/records)).
   - Copie o registro principal de `proxy.cppsunesp.org`, com o mesmo tipo, o mesmo conteúdo e o proxy (nuvem laranja) ligado. Troque só o nome, para `<nome>-site`.
   - Copie também os registros CAA de `proxy`, com o nome `<nome>-site`: `issue` e `issuewild` para `letsencrypt.org`, `pki.goog; cansignhttpexchanges=yes` e `ssl.com`. Eles autorizam as autoridades certificadoras que a Cloudflare usa.
2. **SSL/TLS → Custom Hostnames → Add Custom Hostname** ([link](https://dash.cloudflare.com/981e3958937047fab2e300bc5fec6888/cppsunesp.org/ssl-tls/custom-hostnames)).
   - Nome: `<endereço>`, com validação **HTTP**.
   - Não troque a Fallback Origin.
   - O status fica "Pending" até a TI criar o CNAME, e isso é esperado. Se ficar em erro depois do CNAME, abra a linha e use **Refresh**.
3. **Workers Routes da zona → Add route** ([link](https://dash.cloudflare.com/981e3958937047fab2e300bc5fec6888/cppsunesp.org/workers)).
   - Rota `<endereço>/*`, Worker `<worker>`.
   - Crie pela zona. Pela página do Worker (Configurações → Domínios e rotas), o painel recusa nomes que não são da zona.
   - Não ponha a rota no `wrangler.jsonc`. Com `routes` lá, o deploy substitui as rotas do painel, pede um token com Workers Routes: Edit e, sem `"workers_dev"` explícito, desliga o endereço workers.dev. Sem `routes`, o deploy não mexe nas rotas.

## Testar antes com um nome provisório

Para não mexer no endereço em uso, peça primeiro à TI um nome novo, `novo-<nome>.franca.unesp.br`, com CNAME para o mesmo `<nome>-site.cppsunesp.org`. O endereço atual continua como está.

- Na Cloudflare, o nome de teste precisa do próprio custom hostname e da própria rota (itens 2 e 3 do passo 1).
- As páginas públicas abrem no nome de teste. O admin continua no workers.dev: a passkey vale para um endereço só, e o **Change domain** fica para o endereço definitivo.
- Depois da troca definitiva, apague o custom hostname e a rota de teste e peça à TI que remova o CNAME de teste.

## 2. Pedido à TI da Unesp Franca

Texto pronto para o nome de teste:

> Olá. Estamos levando o site `<endereço>` para o mesmo esquema do cpps.franca.unesp.br. Antes de mexer no endereço atual, queríamos testar com um subdomínio novo. Vocês podem criar o CNAME `novo-<nome>.franca.unesp.br` apontando para `<nome>-site.cppsunesp.org`? O registro atual fica como está por enquanto. O certificado HTTPS sai sozinho alguns minutos depois que o CNAME existir. Por favor, nos avisem quando fizerem.

Texto pronto para o endereço definitivo (troque os nomes e o IP atual, que aparece em `dig +short <endereço>`):

> Olá. O site `<endereço>` foi migrado para um novo servidor, da mesma forma que o site do CPPS (cpps.franca.unesp.br). Vocês podem trocar o registro atual de `<endereço>` (hoje A `<IP atual>`) por um CNAME para `<nome>-site.cppsunesp.org`? O certificado HTTPS sai sozinho em alguns minutos. Por favor, nos avisem quando fizerem. Depois que confirmarmos que está tudo certo, o servidor antigo pode ser desligado.

## 3. Depois da troca no DNS

1. Confira o DNS e o certificado:
   ```bash
   dig +short <endereço>          # deve mostrar <nome>-site.cppsunesp.org e IPs da Cloudflare
   curl -sI https://<endereço>/   # deve responder com server: cloudflare
   ```
   No painel, o custom hostname deve ter o hostname e o certificado "Active".
2. No admin do EmDash: Settings → General → **Change domain** → `<endereço>`. Com rota, a verificação automática falha, porque o Worker não atende a um pedido dele mesmo para a própria rota: use **Use … anyway**.
3. Cada administrador, ainda logado no workers.dev, usa **Continue on `<endereço>`** e cadastra uma passkey no endereço novo.
4. Confira os endereços antigos do site, se houver uma lista deles (no TransfoPress, `legado/redirects.txt`; ver [deploy.md](deploy.md)).
5. Quando todos entrarem pelo endereço novo: troque `"workers_dev": true` por `false` no `wrangler.jsonc` e troque o endereço do MCP do site no `.mcp.json`.

## Erros comuns

| O que aparece | Causa |
|---|---|
| http com "error code: 1001", https sem certificado | O custom hostname não existe ou não está ativo. |
| Custom hostname em "Pending (Error)" | A zona estava sem Fallback Origin, ou o CNAME ainda não existia: use **Refresh**. |
| Erro 522 com o certificado já ativo | Falta a rota do Worker para esse nome. |
| O painel não aceita a rota | A rota foi criada pela página do Worker: crie pela zona. |

## Sites já ligados

| Endereço | Nome de teste | CNAME para | Atende |
|---|---|---|---|
| `cpps.franca.unesp.br` | | `proxy.cppsunesp.org` | Pages `site-cpps` (domínio personalizado do Pages) |
| `transfopressbrasil.franca.unesp.br` | `novo-transfopressbrasil.franca.unesp.br` | `transfopressbrasil-site.cppsunesp.org` | Worker `transfopress-site`; teste ligado em 03/12/2026 |
| `jfb.franca.unesp.br` | `novo-jfb.franca.unesp.br` | `jfb-site.cppsunesp.org` | Worker `jfb-site`; teste com custom hostname, falta a rota |
