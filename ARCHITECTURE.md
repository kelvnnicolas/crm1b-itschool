# Arquitetura

O aplicativo usa o App Router do Next.js 16, React 19, TypeScript e Tailwind CSS. A interface combina componentes locais e primitivas do Base UI.

- `src/proxy.ts` atualiza os cookies e encaminha visitantes sem sessão para o login. A API responde com HTTP 401 quando a sessão está ausente.
- `src/lib/supabase/server.ts` valida o usuário com Supabase Auth e consulta o perfil. As ações verificam a sessão antes de acessar dados.
- `src/actions/` concentra leituras e gravações. O servidor deriva organização e autoria da sessão. Os formulários de edição vinculam o ID à ação com `bind`.
- `src/app/(dashboard)/` reúne as telas autenticadas. Os componentes cliente cuidam das interações como arraste, cliques, confirmação de exclusão e formulários.
- `src/app/api/notes/` aceita `POST`, `PATCH` e `DELETE` e reutiliza as ações de notas. A interface recarrega o histórico após uma gravação.
- `supabase/migrations/` define o esquema e as políticas de acesso. `src/types/database.types.ts` descreve as tabelas, enums e a visão usada pelo Dashboard.
- `tests/` cobre PostgreSQL descartável, consultas PostgREST, autenticação simulada e navegação no navegador. O fluxo de CI está em `.github/workflows/ci.yml`.
