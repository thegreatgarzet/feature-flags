# Feature Flags

Painel de feature flags com agendamento, rollout por porcentagem e histórico de mudanças.

**No ar:** [painel](https://feature-flags-joaolopes.vercel.app) · [loja de demonstração](https://feature-flags-joaolopes.vercel.app/shop)

No modo visitante, dá para ligar, desligar, agendar e mudar a porcentagem das flags e ver a loja mudar. Os exemplos são restaurados todo dia.

- `server`: a API (Express e PostgreSQL)
- `web`: o painel e a loja de demonstração (React)

## Rodar

Na primeira vez, copie `server/.env.example` para `server/.env`, preencha o endereço do banco e rode:

```
npm --prefix server install
npm --prefix server run db:migrate
npm --prefix server run auth:setup
npm --prefix web install
```

Depois, em dois terminais:

```
npm --prefix server run dev
npm --prefix web run dev
```

O painel abre em http://localhost:5173. A loja de demonstração fica em http://localhost:5173/shop.

Para criar os exemplos da loja, apagando todas as flags do banco configurado:

```
npm --prefix server run demo:reset
```

## Testes

```
npm --prefix server test
npm --prefix server run test:db
npm --prefix web test
```

## Deploy

O projeto roda na Vercel, num domínio só: o painel como site estático e a API como função (`vercel.json`).
Todo dia, a Vercel chama `/api/cron/reset`, que restaura os exemplos.

Os valores de produção ficam em `server/.env.production`, fora do git, e são copiados para as variáveis de ambiente da Vercel. Para criar o arquivo, coloque nele o `DATABASE_URL` da branch `production` do Neon e rode:

```
npm --prefix server run auth:setup:prod
npm --prefix server run db:migrate:prod
```
