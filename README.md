# IT School CRM

CRM para equipes comerciais de escolas e empresas de treinamento. Organiza contatos, oportunidades, tarefas e notas por organização.

**English** · A sales CRM for education teams built with Next.js, TypeScript and Supabase. It includes a sales pipeline, contact search, follow-up tasks, notes and organization-level data access controls. [Technical overview](ARCHITECTURE.md) · [Screenshots](#telas)

![Painel da escola de demonstração](public/showcase/dashboard-desktop.png)

## Funcionalidades

- Acesso por e-mail e senha, encerramento de sessão e perfil associado à organização.
- Busca e paginação de contatos, edição e histórico de notas.
- Kanban com cadastro e edição de leads, movimentação por arraste ou seletor de etapa e valor em reais.
- Tarefas com vencimento em horário de Brasília, responsável, status e vínculo opcional com um contato ou lead.
- Indicadores de todos os períodos, distribuição por etapa, próximas tarefas e notas recentes.

O valor em negociação soma as oportunidades em etapas abertas. A conversão divide o número de vendas ganhas pelo total de leads. Na ausência de leads, a taxa aparece como um traço.

## Telas

As capturas usam dados fictícios. [Dashboard no celular](public/showcase/dashboard-mobile.png) · [Contatos](public/showcase/contacts-desktop.png) · [Tarefas](public/showcase/tasks-desktop.png)

![Pipeline de vendas](public/showcase/pipeline-desktop.png)

## Executar o aplicativo

Use Node.js 24, npm e um projeto Supabase com autenticação por e-mail e senha.

```sh
npm ci
cp .env.example .env.local
```

1. Preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` em `.env.local`. O cliente também aceita a chave pública legada em `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Nunca use uma chave secreta ou de serviço nesses campos.
2. Aplique as [migrações](supabase/migrations) em ordem cronológica no banco de destino. Se já aplicou a primeira migração, aplique apenas a segunda. Consulte o [guia do banco](DATABASE.md) antes de atualizar uma base existente.
3. Em ambiente de demonstração, execute [seed.sql](supabase/seed.sql). Em uma base real, use a organização e as etapas próprias da equipe.
4. Crie um usuário em Authentication no Supabase e [vincule o perfil à organização](DATABASE.md#primeiro-acesso).
5. Execute `npm run dev` e abra [localhost:3000](http://localhost:3000). Entre com o usuário criado.

Para validar a compilação destinada à implantação, execute `npm run build` e depois `npm start` no ambiente configurado. O build da suíte de integração usa valores locais exclusivos dos testes.

## Testes

| Comando | O que verifica |
| --- | --- |
| `npm run lint` | ESLint sem avisos permitidos |
| `npm run typecheck` | TypeScript em modo estrito |
| `npm test` | Regressões de tratamento de erros nas verificações de acesso e relacionamentos |
| `npm run test:db` | Instalação limpa, atualização, seed repetido, operações de escrita, totais e isolamento entre organizações |
| `npm run test:e2e` | Build, banco temporário, PostgREST, fluxos no Chromium, layout móvel e seis protótipos |
| `npm run test:backend` | Leituras na API configurada com chave pública e uma conta de teste fornecida por variáveis de ambiente |

Os testes do banco usam Bash, PostgreSQL 16 com `pg_config`, `psql` e ferramentas de servidor, executados por um usuário local sem privilégios de root. A suíte completa também requer PostgREST 13.0.7 no PATH, OpenSSL, curl, portas locais 54917–54919 disponíveis e `npx playwright install chromium`. Use `CHROME_CHANNEL=chrome` para testar no Chrome instalado.

A suíte completa usa dois perfis fictícios, uma instância descartável do PostgreSQL e um simulador local apenas para o serviço de autenticação. O [workflow de CI](.github/workflows/ci.yml) instala as ferramentas e executa as verificações em pushes e pull requests sem credenciais hospedadas. Para conferir um ambiente Supabase configurado, forneça `CRM_TEST_EMAIL` e `CRM_TEST_PASSWORD` de uma conta de teste com perfil ao comando `npm run test:backend`.

## Referências do projeto

[Arquitetura](ARCHITECTURE.md) · [Banco de dados](DATABASE.md) · [Próximas entregas](ROADMAP.md) · [Protótipos do Stitch](docs/prototipos/README.md)

## Licença

MIT
