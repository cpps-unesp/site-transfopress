# Ligar um endereço *.franca.unesp.br a um site na Cloudflare

Guia para dar a um site de grupo (um Worker na conta Cloudflare do CPPS) um endereço da Unesp, como `transfopressbrasil.franca.unesp.br`. É o mesmo esquema do `cpps.franca.unesp.br` e vale para os próximos sites. Nos exemplos, `<endereço>` é o nome completo na Unesp (por exemplo `transfopressbrasil.franca.unesp.br`), `<nome>` é a primeira parte dele (por exemplo `transfopressbrasil`) e `<worker>` é o nome do Worker (por exemplo `transfopress-site`). O nome intermediário na zona `cppsunesp.org` segue o padrão `<nome>-site.cppsunesp.org`: `transfopressbrasil-site`, `jfb-site` e assim por diante.

## Como funciona

O DNS de `franca.unesp.br` é da TI da Unesp (servidores `ns1.unesp.br` e `ns2.unesp.br`) e não está na Cloudflare. A ligação tem três partes:

1. **CNAME na Unesp:** a TI aponta `<endereço>` para `<nome>-site.cppsunesp.org`, um nome na zona `cppsunesp.org`, que é nossa e está na Cloudflare.
2. **Custom hostname na zona `cppsunesp.org`** (Cloudflare for SaaS): avisa a Cloudflare de que o nome da Unesp é nosso e faz sair o certificado HTTPS para ele. Sem isso, o navegador mostra erro de certificado, e por http a Cloudflare devolve o erro 1001.
3. **Rota no Worker:** manda os pedidos de `<endereço>` para o Worker do site. Sem a rota, o pedido vai para a origem padrão da zona (`proxy.cppsunesp.org`), e o endereço abre o site do CPPS.

Por que não basta apontar o CNAME para um domínio do Worker (`<nome>.cppsunesp.org` ou `*.workers.dev`): o domínio próprio de um Worker só aceita nomes de uma zona nossa. Um nome de fora chega à Cloudflare sem certificado. O Cloudflare Pages faz o custom hostname sozinho quando se acrescenta um domínio externo, mas os nossos sites são Workers.

Não é preciso pedir registros TXT à TI. Com o CNAME no lugar, a Cloudflare valida o nome e emite o certificado por HTTP em alguns minutos. O `cpps.franca.unesp.br` foi feito assim e não tem nenhum TXT no DNS da Unesp.

## Antes de começar

- Pelo menos dois administradores no site, todos com a sessão aberta no endereço workers.dev. A passkey vale só para o endereço em que foi criada, e cada um vai precisar cadastrar outra no endereço novo.
- O ponto de restauração do banco anotado: `npx wrangler d1 time-travel info <banco>`.
- O `site` do `astro.config.mjs` já com `https://<endereço>`.

## 1. Na Cloudflare, zona `cppsunesp.org`

Pode ser feito no painel ou pela API (ver [Pela API](#pela-api)). Nada muda no ar enquanto a TI não trocar o DNS.

1. **DNS → Adicionar registro.**
   - Copie o registro principal de `proxy.cppsunesp.org`, com o mesmo tipo, o mesmo conteúdo e o proxy (nuvem laranja) ligado. Troque só o nome, para `<nome>-site`.
   - Copie também os registros CAA de `proxy`, com o nome `<nome>-site`: `issue` e `issuewild` para `letsencrypt.org`, `pki.goog; cansignhttpexchanges=yes` e `ssl.com`. Eles autorizam as autoridades certificadoras que a Cloudflare usa.
2. **SSL/TLS → Custom Hostnames → Adicionar.**
   - Nome: `<endereço>`, com validação **HTTP**.
   - Não mexa na origem padrão (fallback origin) da zona.
   - O status fica "Pendente" até a TI trocar o DNS, e isso é esperado.
3. **Workers e Pages → `<worker>` → Configurações → Domínios e rotas → Adicionar → Rota.**
   - Zona `cppsunesp.org`, rota `<endereço>/*`.
   - Acrescente a mesma rota ao `wrangler.jsonc`, para os próximos deploys não a apagarem. É rota, não *custom domain*, porque o nome não é da zona:
     ```jsonc
     "routes": [{ "pattern": "<endereço>/*", "zone_name": "cppsunesp.org" }],
     ```

## Testar antes com um nome provisório

Para não mexer no endereço em uso, peça primeiro à TI um nome novo, `novo-<nome>.franca.unesp.br`, com CNAME para o mesmo `<nome>-site.cppsunesp.org`. O endereço atual continua como está.

- Na Cloudflare, o nome de teste precisa do próprio custom hostname e da própria rota (itens 2 e 3 do passo 1). A rota entra também no `wrangler.jsonc`, senão o próximo deploy a apaga.
- As páginas públicas abrem no nome de teste. O admin continua no workers.dev: a passkey vale para um endereço só, e o **Change domain** fica para o endereço definitivo.
- Depois da troca definitiva, apague o custom hostname e a rota de teste (no painel e no `wrangler.jsonc`) e peça à TI que remova o CNAME de teste.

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
   No painel, o custom hostname deve passar para "Ativo".
2. No admin do EmDash: Settings → General → **Change domain** → `<endereço>`. Com rota, a verificação automática falha, porque o Worker não atende a um pedido dele mesmo para a própria rota: use **Use … anyway**.
3. Cada administrador, ainda logado no workers.dev, usa **Continue on `<endereço>`** e cadastra uma passkey no endereço novo.
4. Confira os endereços antigos do site, se houver uma lista deles (no TransfoPress, `legado/redirects.txt`; ver [deploy.md](deploy.md)).
5. Quando todos entrarem pelo endereço novo: acrescente `"workers_dev": false` ao `wrangler.jsonc` e troque o endereço do MCP do site no `.mcp.json`.

## Pela API

Com um token da conta do CPPS que tenha, na zona `cppsunesp.org`, as permissões **DNS: Edit**, **SSL and Certificates: Edit** e **Workers Routes: Edit**. O id da zona é `aba3a0fe5b5853569bd8367cac9b7af2`.

```bash
ZONA=aba3a0fe5b5853569bd8367cac9b7af2
API=https://api.cloudflare.com/client/v4/zones/$ZONA
H=(-H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" -H "Content-Type: application/json")

# Registros de proxy.cppsunesp.org, para copiar
curl -s "${H[@]}" "$API/dns_records?name=proxy.cppsunesp.org"

# Custom hostname
curl -s "${H[@]}" -X POST "$API/custom_hostnames" \
  -d '{"hostname":"<endereço>","ssl":{"method":"http","type":"dv"}}'

# Rota
curl -s "${H[@]}" -X POST "$API/workers/routes" \
  -d '{"pattern":"<endereço>/*","script":"<worker>"}'
```

Os deploys pelo `wrangler` com a rota no `wrangler.jsonc` também precisam de **Workers Routes: Edit** nessa zona.

## Sites já ligados

| Endereço | Nome de teste | CNAME para | Worker |
|---|---|---|---|
| `cpps.franca.unesp.br` | | `proxy.cppsunesp.org` | site do CPPS (a origem padrão da zona) |
| `transfopressbrasil.franca.unesp.br` | `novo-transfopressbrasil.franca.unesp.br` | `transfopressbrasil-site.cppsunesp.org` | `transfopress-site`, a ligar |
| `jfb.franca.unesp.br` | `novo-jfb.franca.unesp.br` | `jfb-site.cppsunesp.org` | site do JFB, a ligar |
