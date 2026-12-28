# Banco de dados

## Migrações

1. [Esquema inicial](supabase/migrations/20260923143515_core_crm.sql) — organizações, perfis vinculados a `auth.users`, contatos, etapas, leads, notas, tarefas e políticas por linha.
2. [Integridade do CRM](supabase/migrations/20261227000100_crm_integrity.sql) — permissões explícitas, vínculos por organização, autoria, índices, classificação de etapas e visão de indicadores.

A segunda migração exige que a primeira já esteja aplicada. Em uma base existente, confira o histórico e valide a atualização em homologação. A migração não substitui usuários ou etapas. Ela classifica as etapas chamadas `Matriculado (Ganho)` e `Perdido`. Confira `lead_stages.outcome` para nomes personalizados. Os valores válidos são `open`, `won` e `lost`.

## Primeiro acesso

O [seed de demonstração](supabase/seed.sql) cria uma organização, sete etapas e oito registros em cada uma das tabelas de contatos, leads, notas e tarefas. O script reaproveita etapas já existentes pelo nome na organização. Os prazos partem da data da primeira carga. As contas são criadas separadamente no Supabase Auth.

Depois de criar e confirmar uma conta no painel de Authentication, copie o ID do usuário e execute no editor SQL administrativo, substituindo o primeiro UUID pelo ID real da conta de teste.

```sql
insert into public.profiles (id, organization_id, full_name, role)
values (
  '00000000-0000-0000-0000-000000000001',
  'd17d0577-28d5-45a7-96a1-f3b177265be0',
  'Equipe de demonstração',
  'commercial'
);
```

Para uma organização real, crie a linha em `organizations`, configure as etapas em `lead_stages` e substitua também o segundo UUID pela organização correta. Use uma conta individual por pessoa.

## Regras de dados

- As ações usam a sessão validada no servidor e obtêm a organização pelo perfil. O usuário pode alterar apenas o próprio nome no perfil.
- O acesso às linhas do CRM depende da organização. Etapas são gerenciadas por administradores da mesma organização.
- O autor de uma nota vem da sessão. A edição e a exclusão são restritas ao autor. As notas de exemplo sem autor ficam disponíveis para leitura.
- Os campos `entity_type` e `entity_id` identificam o contato ou lead de uma tarefa ou nota. O aplicativo resolve esses vínculos em consultas separadas. A migração confere a organização dos vínculos na escrita.
- A visão `pipeline_summary` agrega os dados de cada etapa no banco com as permissões do usuário que a consulta.

Os arquivos de `tests/` criam papéis e uma simulação de Auth em um cluster temporário exclusivo da suíte. Não os aplique no banco do Supabase.
