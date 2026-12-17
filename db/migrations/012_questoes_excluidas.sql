-- Base Completa / Questões: exclusão definitiva de questões pelo administrador.
-- Aditiva: cria UMA tabela. Não altera usuários, assinaturas, progresso nem cotas.
-- A questão excluída deixa de ser entregue e corrigida para todos; o arquivo em content/questoes não é alterado.
--
-- Ordem de publicação: aplicar no banco de Production ANTES de publicar o código.
-- (Opcional: a primeira exclusão feita pelo administrador cria esta mesma tabela sozinha, como outros recursos da Central.)
-- Reversão: DROP TABLE public.central_questoes_excluidas;  (as questões voltam a aparecer)
BEGIN;
CREATE TABLE IF NOT EXISTS public.central_questoes_excluidas (
  question_id TEXT PRIMARY KEY,
  disc TEXT NOT NULL,
  module_n INTEGER NOT NULL,
  deleted_by TEXT,
  deleted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS central_questoes_excluidas_mod_idx
  ON public.central_questoes_excluidas (disc, module_n);
COMMIT;
