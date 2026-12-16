# Lua Lash

Online booking site for Lua Lash (eyelash extensions in Guarulhos), built with Next.js and hosted on Netlify.

- **Data:** Netlify Database (Postgres) through Drizzle ORM. The schema lives in `db/schema.ts`. After changing it, run `npx drizzle-kit generate --name <change>`. Migrations go to `netlify/database/migrations/`, and Netlify applies them on deploy.
- **Admin (`/admin`):** protected by Netlify Identity. A user can manage the agenda if they have the `admin` role, or if their email is listed in the comma-separated `ADMIN_EMAILS` environment variable.
- **Local development:** `netlify dev` (this runs `next dev` and emulates the database and Identity).

## Teste da agenda (sem ambiente de produção)

Use Node.js 24. Na raiz do repositório:

```sh
npm ci --prefix tests --ignore-scripts
npm run test:booking
```

O teste chama os handlers reais de disponibilidade e reserva, aplicando as migrações
a um PostgreSQL em memória (PGlite). Não usa credenciais, variáveis de produção ou
dados reais. Verifica que 14h–15h impede um pedido às 14h30, permite começar às 15h
e que uma segunda gravação conflitante não deixa um pedido sem blocos no banco.
A confirmação da profissional continua sendo uma etapa separada.
