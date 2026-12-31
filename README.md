# Feature Flags

Painel de feature flags com agendamento, rollout por porcentagem e histórico de mudanças.

Em desenvolvimento.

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
