begin;
-- Script para dados iniciais (Seed) — Demonstração de portfólio
--
-- Observações importantes:
-- 1. Este script é executado com privilégios de superuser (via Supabase CLI / Dashboard),
--    portanto ignora RLS na inserção. As políticas RLS continuam valendo para clientes
--    autenticados (anon + JWT).
-- 2. Perfis (profiles) estão vinculados a auth.users, então não são criados aqui.
--    As colunas created_by (notes) e assigned_to (tasks) ficam NULL no seed.
-- 3. Todos os e-mails usam o domínio .example (ficcional) e os nomes são de pessoas
--    fictícias, sem dados pessoais reais.

-- 1. Organização padrão da demo
INSERT INTO public.organizations (id, name)
VALUES
  ('d17d0577-28d5-45a7-96a1-f3b177265be0', 'Escola de TI Demo')
ON CONFLICT (id) DO NOTHING;

-- 2. Estágios padrão do Kanban (reutiliza as etapas da primeira versão)
INSERT INTO public.lead_stages (id, organization_id, name, sort_order, outcome)
VALUES
  ('a1111111-1111-1111-1111-111111111101', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Novo Lead', 10, 'open'),
  ('a1111111-1111-1111-1111-111111111102', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Em Contato', 20, 'open'),
  ('a1111111-1111-1111-1111-111111111103', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Qualificado', 30, 'open'),
  ('a1111111-1111-1111-1111-111111111104', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Proposta Enviada', 40, 'open'),
  ('a1111111-1111-1111-1111-111111111105', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Negociação', 50, 'open'),
  ('a1111111-1111-1111-1111-111111111106', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Matriculado (Ganho)', 60, 'won'),
  ('a1111111-1111-1111-1111-111111111107', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Perdido', 70, 'lost')
ON CONFLICT (organization_id, name) DO NOTHING;

-- 3. Contatos fictícios (empresas e e-mails de demonstração)
INSERT INTO public.contacts (id, organization_id, name, email, phone, company)
VALUES
  ('c1111111-1111-1111-1111-111111111001', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Ana Souza', 'ana.souza@techflow.example', '+55 11 98888-1111', 'TechFlow Soluções'),
  ('c1111111-1111-1111-1111-111111111002', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Bruno Lima', 'bruno.lima@datacore.example', '+55 11 97777-2222', 'DataCore Educação'),
  ('c1111111-1111-1111-1111-111111111003', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Carla Mendes', 'carla.mendes@finnex.example', '+55 11 96666-3333', 'FinNex Sistemas'),
  ('c1111111-1111-1111-1111-111111111004', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Daniel Ribeiro', 'daniel.ribeiro@nuvemx.example', '+55 11 95555-4444', 'NuvemX Cloud'),
  ('c1111111-1111-1111-1111-111111111005', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Elisa Costa', 'elisa.costa@codehub.example', '+55 11 94444-5555', 'CodeHub Treinamentos'),
  ('c1111111-1111-1111-1111-111111111006', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Fernando Alves', 'fernando.alves@bizsoft.example', '+55 11 93333-6666', 'BizSoft LTDA'),
  ('c1111111-1111-1111-1111-111111111007', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Gabriela Duarte', 'gabriela.duarte@learnup.example', '+55 11 92222-7777', 'LearnUp Cursos'),
  ('c1111111-1111-1111-1111-111111111008', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Henrique Novaes', 'henrique.novaes@stackdev.example', '+55 11 91111-8888', 'StackDev Academy')
ON CONFLICT (id) DO NOTHING;

-- 4. Leads distribuídos em estágios variados do pipeline
INSERT INTO public.leads (id, organization_id, contact_id, title, value, stage_id)
VALUES
  ('b1111111-1111-1111-1111-111111111001', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'c1111111-1111-1111-1111-111111111001', 'Implantação LMS — TechFlow', 15000.00, (select id from public.lead_stages where organization_id = 'd17d0577-28d5-45a7-96a1-f3b177265be0' and name = 'Novo Lead')),
  ('b1111111-1111-1111-1111-111111111002', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'c1111111-1111-1111-1111-111111111002', 'Treinamento Python — DataCore', 22000.00, (select id from public.lead_stages where organization_id = 'd17d0577-28d5-45a7-96a1-f3b177265be0' and name = 'Em Contato')),
  ('b1111111-1111-1111-1111-111111111003', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'c1111111-1111-1111-1111-111111111003', 'Bootcamp Java — FinNex', 35000.00, (select id from public.lead_stages where organization_id = 'd17d0577-28d5-45a7-96a1-f3b177265be0' and name = 'Qualificado')),
  ('b1111111-1111-1111-1111-111111111004', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'c1111111-1111-1111-1111-111111111004', 'Migração Cloud — NuvemX', 48000.00, (select id from public.lead_stages where organization_id = 'd17d0577-28d5-45a7-96a1-f3b177265be0' and name = 'Proposta Enviada')),
  ('b1111111-1111-1111-1111-111111111005', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'c1111111-1111-1111-1111-111111111005', 'In-Company React — CodeHub', 60000.00, (select id from public.lead_stages where organization_id = 'd17d0577-28d5-45a7-96a1-f3b177265be0' and name = 'Negociação')),
  ('b1111111-1111-1111-1111-111111111006', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'c1111111-1111-1111-1111-111111111006', 'Curso de Segurança — BizSoft', 28000.00, (select id from public.lead_stages where organization_id = 'd17d0577-28d5-45a7-96a1-f3b177265be0' and name = 'Matriculado (Ganho)')),
  ('b1111111-1111-1111-1111-111111111007', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'c1111111-1111-1111-1111-111111111007', 'Liderança Ágil — LearnUp', 18000.00, (select id from public.lead_stages where organization_id = 'd17d0577-28d5-45a7-96a1-f3b177265be0' and name = 'Perdido')),
  ('b1111111-1111-1111-1111-111111111008', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'c1111111-1111-1111-1111-111111111008', 'DevOps na StackDev', 42000.00, (select id from public.lead_stages where organization_id = 'd17d0577-28d5-45a7-96a1-f3b177265be0' and name = 'Novo Lead'))
ON CONFLICT (id) DO NOTHING;

-- 5. Notas com histórico de interação por entidade
INSERT INTO public.notes (id, organization_id, entity_type, entity_id, content, created_by)
VALUES
  ('d1111111-1111-1111-1111-111111111001', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'lead', 'b1111111-1111-1111-1111-111111111001', 'Primeiro contato realizado. Interesse em LMS para 50 usuários da equipe de engenharia.', NULL),
  ('d1111111-1111-1111-1111-111111111002', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'lead', 'b1111111-1111-1111-1111-111111111002', 'Reunião de descoberta agendada para próxima semana. Foco em turmas de iniciantes.', NULL),
  ('d1111111-1111-1111-1111-111111111003', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'lead', 'b1111111-1111-1111-1111-111111111003', 'Proposta técnica enviada, aguardando retorno do setor financeiro do cliente.', NULL),
  ('d1111111-1111-1111-1111-111111111004', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'lead', 'b1111111-1111-1111-1111-111111111004', 'Demo de ambiente cloud concluída. Cliente solicitou ajuste de escopo de horas.', NULL),
  ('d1111111-1111-1111-1111-111111111005', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'lead', 'b1111111-1111-1111-1111-111111111005', 'Negociação avançada. Aguardando assinatura do contrato de treinamento in-company.', NULL),
  ('d1111111-1111-1111-1111-111111111006', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'contact', 'c1111111-1111-1111-1111-111111111006', 'Contato confirmado para curso de segurança da informação em dezembro.', NULL),
  ('d1111111-1111-1111-1111-111111111007', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'lead', 'b1111111-1111-1111-1111-111111111007', 'Oportunidade perdida para concorrente. Lead movido para estágio Perdido.', NULL),
  ('d1111111-1111-1111-1111-111111111008', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'lead', 'b1111111-1111-1111-1111-111111111008', 'Novo lead inbound via site. Agendar qualificação comercial.', NULL)
ON CONFLICT (id) DO NOTHING;

-- 6. Tarefas com prazos distintos e status variados
INSERT INTO public.tasks (id, organization_id, title, description, due_date, status, assigned_to, entity_type, entity_id)
VALUES
  ('e1111111-1111-1111-1111-111111111001', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Enviar proposta LMS para TechFlow', 'Aguardando liberação do valor pelo financeiro.', (current_date + time '14:00:00' + interval '3 days') at time zone 'UTC', 'pending', NULL, 'lead', 'b1111111-1111-1111-1111-111111111001'),
  ('e1111111-1111-1111-1111-111111111002', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Follow-up com DataCore sobre treinamento Python', 'Confirmar data da reunião de descoberta.', (current_date + time '10:30:00' + interval '0 days') at time zone 'UTC', 'pending', NULL, 'lead', 'b1111111-1111-1111-1111-111111111002'),
  ('e1111111-1111-1111-1111-111111111003', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Revisar proposta técnica do FinNex', 'Incluir plano de aula e carga horária.', (current_date + time '16:00:00' + interval '-3 days') at time zone 'UTC', 'pending', NULL, 'lead', 'b1111111-1111-1111-1111-111111111003'),
  ('e1111111-1111-1111-1111-111111111004', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Apresentação de ambiente cloud para NuvemX', 'Ajustar escopo de horas conforme solicitação.', (current_date + time '09:00:00' + interval '5 days') at time zone 'UTC', 'pending', NULL, 'lead', 'b1111111-1111-1111-1111-111111111004'),
  ('e1111111-1111-1111-1111-111111111005', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Fechar contrato de treinamento in-company React — CodeHub', 'Aguardando assinatura.', (current_date + time '17:00:00' + interval '-1 days') at time zone 'UTC', 'completed', NULL, 'lead', 'b1111111-1111-1111-1111-111111111005'),
  ('e1111111-1111-1111-1111-111111111006', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Confirmar matrícula curso segurança — BizSoft', 'Turma de dezembro com 20 vagas.', (current_date + time '11:00:00' + interval '-7 days') at time zone 'UTC', 'completed', NULL, 'contact', 'c1111111-1111-1111-1111-111111111006'),
  ('e1111111-1111-1111-1111-111111111007', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Agendar qualificação comercial — StackDev', 'Lead inbound via site, entrar em contato em até 24h.', (current_date + time '15:00:00' + interval '-2 days') at time zone 'UTC', 'pending', NULL, 'lead', 'b1111111-1111-1111-1111-111111111008'),
  ('e1111111-1111-1111-1111-111111111008', 'd17d0577-28d5-45a7-96a1-f3b177265be0', 'Retrospectiva de leads perdidos — LearnUp', 'Documentar motivo da perda e lições aprendidas.', (current_date + time '12:00:00' + interval '-4 days') at time zone 'UTC', 'cancelled', NULL, 'lead', 'b1111111-1111-1111-1111-111111111007')
ON CONFLICT (id) DO NOTHING;
commit;
