// Questões do módulo — entrega e correção feitas no servidor, com limite diário para o plano Gratuito.
//
//   GET  /api/questoes?action=modulo&disc=adm&n=3  → enunciados e alternativas (SEM gabarito/comentário)
//   POST /api/questoes?action=responder            → { disc, n, id, choice } → correção + comentário
//   GET  /api/questoes?action=uso                  → { plan, limit, used, remaining }
//   POST /api/questoes?action=excluir              → { disc, n, id } — SÓ administrador; exclusão definitiva (migração 012)
//
// O gabarito e o comentário só saem na resposta de "responder". No plano Gratuito cada questão
// DISTINTA respondida no dia gasta 1 da cota (central_claim_questao, migração 010); responder de
// novo a mesma questão no mesmo dia não gasta. Premium e equipe não têm limite.
// Os arquivos content/questoes/<disc>/mNN.js não são mais entregues ao navegador do aluno
// Gratuito (ver lib/protected-content.js): só este servidor os lê.
import { readFile } from 'node:fs/promises';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { readJsonBody, requireSession as realRequireSession, sameOriginRequest } from './auth.js';
import { getEffectivePlan } from './plan-access.js';

export const QUESTOES_FEATURE = 'questoes_modulo';
export const DEFAULT_FREE_DAILY_LIMIT = 5;
// GMF: questões liberadas aos alunos em 03/12/2026 (revisão: auditoria automática + leitura + conferência das leis de 2026).
// Uma disciplina GMF NOVA nasce bloqueada ("em preparação"): para liberar, inclua o código aqui depois de
// `npm run questoes:check` e `npm run auditar-questoes-gmf` (ver docs/NOVA_DISCIPLINA.md).
export const GMF_QUESTIONS_RELEASED = new Set(['atual', 'fortaleza', 'legesp', 'dh']);
export const gmfQuestionsBlocked = (disc, root) => gmfDisciplineIds(root).has(disc) && !GMF_QUESTIONS_RELEASED.has(disc);
// Disciplinas do GMF = as pastas de content/gmf/ (uma disciplina nova já nasce com as questões bloqueadas);
// as quatro atuais ficam como reserva caso a leitura da pasta falhe.
const GMF_FALLBACK = ['atual', 'fortaleza', 'legesp', 'dh'];
const gmfCache = new Map();
export function gmfDisciplineIds(root = process.cwd()) {
  if (gmfCache.has(root)) return gmfCache.get(root);
  const ids = new Set(GMF_FALLBACK);
  try {
    for (const entry of readdirSync(path.join(root, 'content', 'gmf'), { withFileTypes: true })) {
      if (entry.isDirectory() && /^[a-z]{2,12}$/.test(entry.name)) ids.add(entry.name);
    }
  } catch (_) { /* usa a lista reserva */ }
  gmfCache.set(root, ids);
  return ids;
}
const DISC = /^[a-z]{2,12}$/; // só letras (2 a 12): sem path traversal
const MODULE_CACHE_MAX = 64;
const cache = new Map();

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'private, no-store, no-cache, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Vary', 'Cookie');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.end(JSON.stringify(body));
}

function sameSiteRead(req) {
  const fetchSite = String(req.headers?.['sec-fetch-site'] || '').toLowerCase();
  if (fetchSite === 'cross-site') return false;
  const origin = String(req.headers?.origin || '').trim();
  return origin ? sameOriginRequest(req) : true;
}

function parseModule(disc, n) {
  const d = String(disc || '').toLowerCase();
  const num = Number(n);
  if (!DISC.test(d) || !Number.isInteger(num) || num < 1 || num > 99) return null;
  return { disc: d, n: num };
}

// Questão de múltipla escolha (5 alternativas) ou de Certo/Errado (2 alternativas fixas: 'Certo' e 'Errado').
function valida(q) {
  if (!q || typeof q.id !== 'string' || q.id.length > 200 || typeof q.q !== 'string' || !Array.isArray(q.options)) return false;
  if (!Number.isInteger(q.answer) || q.answer < 0) return false;
  if (q.options.length === 5) return q.answer < 5;
  if (q.type === 'certo_errado') return q.options.length === 2 && q.options[0] === 'Certo' && q.options[1] === 'Errado' && q.answer < 2;
  return false;
}

/** Lê e valida um módulo do banco. Devolve a lista completa (com gabarito) — uso interno do servidor. */
export async function loadModule(disc, n, root = process.cwd()) {
  const key = `${root}|${disc}|${n}`;
  if (cache.has(key)) return cache.get(key);
  const file = path.join(root, 'content', 'questoes', disc, `m${String(n).padStart(2, '0')}.js`);
  let items = [];
  try {
    const source = await readFile(file, 'utf8');
    const sandbox = { window: {} };
    new vm.Script(source, { filename: file }).runInNewContext(sandbox, { timeout: 1000 });
    const list = sandbox.window.BC_QUESTOES?.[disc]?.[n];
    if (Array.isArray(list)) {
      items = list.filter(valida)
        .map(q => JSON.parse(JSON.stringify(q)));
    }
  } catch (error) {
    if (error?.code !== 'ENOENT') console.error('Questões: falha ao ler módulo', disc, n, String(error?.code || error?.name || 'UNKNOWN').slice(0, 32));
    items = [];
  }
  if (cache.size >= MODULE_CACHE_MAX) cache.delete(cache.keys().next().value);
  cache.set(key, items);
  return items;
}

/** Projeção pública: nunca inclui gabarito, comentário nem base legal. */
export function projectStatement(q) {
  const out = { id: String(q.id), q: String(q.q), options: q.options.map(String), origem: String(q.origem || '') };
  // Campos públicos opcionais (somente texto curto, nunca gabarito, comentário, base legal nem auditoria).
  if (q.type === 'certo_errado') out.type = 'certo_errado';
  for (const k of ['chapterId', 'set', 'subject', 'difficulty']) if (typeof q[k] === 'string' && q[k].length <= 80) out[k] = q[k];
  return out;
}

// Falha fechada: se a migração de quota estiver ausente, o Gratuito não recebe
// respostas ilimitadas. A API devolve 503 até a configuração ser corrigida.
export function isMissingMigration(error) {
  const code = String(error?.code || '');
  return code === '42883' || code === '42P01' || /central_claim_questao|central_questoes_daily_usage/.test(String(error?.message || ''));
}

const isMissingExcluidas = error => String(error?.code || '') === '42P01' || /central_questoes_excluidas/.test(String(error?.message || ''));

/** Ids excluídos pelo administrador neste módulo. Sem a tabela (migração 012 pendente) nada é excluído. */
async function excluidasDoModulo(sql, disc, n) {
  try {
    const rows = await sql`SELECT question_id FROM central_questoes_excluidas WHERE disc = ${disc} AND module_n = ${n}`;
    return new Set(rows.map(r => String(r.question_id)));
  } catch (error) {
    if (isMissingExcluidas(error)) return new Set();
    throw error;
  }
}

function quotaUnavailable() {
  return Object.assign(new Error('Quota gratuita indisponível'), { code: 'QUESTOES_QUOTA_UNAVAILABLE' });
}

async function freeLimit(sql) {
  const rows = await sql`
    SELECT enabled, daily_limit FROM central_plan_entitlements
     WHERE plan_code = 'free' AND feature_code = ${QUESTOES_FEATURE} LIMIT 1`;
  if (!rows.length) return { enabled: true, limit: null, pendingMigration: true };   // linha ainda não criada (migração 010)
  return { enabled: rows[0].enabled === true, limit: rows[0].daily_limit == null ? null : Number(rows[0].daily_limit) };
}

async function usageOf(sql, userId, plan) {
  if (plan.isStaff) return { plan: 'staff', limit: null, used: 0, remaining: null, answeredToday: [] };
  if (plan.plan !== 'free') return { plan: plan.plan, limit: null, used: 0, remaining: null, answeredToday: [] };
  const { enabled, limit, pendingMigration } = await freeLimit(sql);
  if (pendingMigration) throw quotaUnavailable();
  let rows;
  try {
    rows = await sql`
      SELECT question_id FROM central_questoes_daily_usage
       WHERE user_id = ${userId}
         AND usage_date = (NOW() AT TIME ZONE 'America/Sao_Paulo')::DATE`;
  } catch (error) {
    if (isMissingMigration(error)) throw quotaUnavailable();
    throw error;
  }
  const answeredToday = rows.map(r => String(r.question_id));
  const used = answeredToday.length;
  return {
    plan: 'free', enabled, limit, used,
    remaining: limit == null ? null : Math.max(0, limit - used),
    answeredToday,
    resetsAt: '00:00 America/Sao_Paulo',
  };
}

export function createQuestoesHandler({ requireSession = realRequireSession, root = process.cwd() } = {}) {
  return async function handler(req, res) {
    try {
      const action = String(req.query?.action || '').toLowerCase();
      const isRead = req.method === 'GET' && (action === 'modulo' || action === 'uso');
      const isAnswer = req.method === 'POST' && action === 'responder';
      const isDelete = req.method === 'POST' && action === 'excluir';
      if (!isRead && !isAnswer && !isDelete) {
        res.setHeader('Allow', 'GET, POST');
        return send(res, 405, { error: 'Ação não permitida' });
      }
      if (isRead && !sameSiteRead(req)) return send(res, 403, { error: 'Origem não autorizada' });
      if ((isAnswer || isDelete) && !sameOriginRequest(req)) return send(res, 403, { error: 'Origem não autorizada' });

      const session = await requireSession(req, isDelete ? ['admin'] : ['admin', 'editor', 'aluno']);
      if (!session.ok) return send(res, session.status, { error: session.error });
      const plan = await getEffectivePlan(session.sql, session.user.id);
      if (plan.status === 'inactive') return send(res, 401, { error: 'Conta inativa' });
      if (!plan.isStaff && !['free', 'premium'].includes(plan.plan)) {
        return send(res, 403, { error: 'Atribua um plano antes de acessar as questões' });
      }

      if (isDelete) {
        if (session.user.role !== 'admin') return send(res, 403, { error: 'Somente administradores podem excluir questões' });
        const body = await readJsonBody(req);
        const mod = parseModule(body?.disc, body?.n);
        const id = String(body?.id || '').trim();
        if (!mod || !id || id.length > 200) return send(res, 400, { error: 'Questão inválida' });
        const todas = await loadModule(mod.disc, mod.n, root);
        if (!todas.some(q => q.id === id)) return send(res, 404, { error: 'Questão não encontrada' });
        const gravar = () => session.sql`
          INSERT INTO central_questoes_excluidas (question_id, disc, module_n, deleted_by)
          VALUES (${id}, ${mod.disc}, ${mod.n}, ${session.user.id})
          ON CONFLICT (question_id) DO NOTHING`;
        try {
          await gravar();
        } catch (error) {
          if (!isMissingExcluidas(error)) throw error;
          // Primeira exclusão: cria a tabela (mesma definição de db/migrations/012; autorizada pelo proprietário) e tenta de novo.
          await session.sql`
            CREATE TABLE IF NOT EXISTS central_questoes_excluidas (
              question_id TEXT PRIMARY KEY,
              disc TEXT NOT NULL,
              module_n INTEGER NOT NULL,
              deleted_by TEXT,
              deleted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            )`;
          await gravar();
        }
        return send(res, 200, { ok: true, id });
      }

      if (action === 'uso') {
        const usage = await usageOf(session.sql, session.user.id, plan);
        return send(res, 200, { usage });
      }

      if (action === 'modulo') {
        const mod = parseModule(req.query?.disc, req.query?.n);
        if (!mod) return send(res, 400, { error: 'Módulo inválido' });
        if (gmfQuestionsBlocked(mod.disc, root)) return send(res, 404, { error: 'Questões do módulo em preparação' });
        const excluidas = await excluidasDoModulo(session.sql, mod.disc, mod.n);
        const items = (await loadModule(mod.disc, mod.n, root)).filter(q => !excluidas.has(q.id));
        if (!items.length) return send(res, 404, { error: 'Módulo sem questões' });
        const usage = await usageOf(session.sql, session.user.id, plan);
        return send(res, 200, { disc: mod.disc, n: mod.n, items: items.map(projectStatement), usage, podeExcluir: session.user.role === 'admin' });
      }

      // ---- responder ----
      const body = await readJsonBody(req);
      const mod = parseModule(body?.disc, body?.n);
      const id = String(body?.id || '').trim();
      const choice = body?.choice;
      if (!mod || !id || id.length > 200) return send(res, 400, { error: 'Questão inválida' });
      if (gmfQuestionsBlocked(mod.disc, root)) return send(res, 404, { error: 'Questões do módulo em preparação' });
      if (!Number.isInteger(choice) || choice < 0 || choice > 4) return send(res, 400, { error: 'Alternativa inválida' });
      const excluidas = await excluidasDoModulo(session.sql, mod.disc, mod.n);
      const items = (await loadModule(mod.disc, mod.n, root)).filter(q => !excluidas.has(q.id));
      const question = items.find(q => q.id === id);
      if (!question) return send(res, 404, { error: 'Questão não encontrada' });
      if (choice >= question.options.length) return send(res, 400, { error: 'Alternativa inválida' }); // antes de gastar a cota

      let usage;
      if (!plan.isStaff && plan.plan === 'free') {
        let rows;
        try {
          const pendente = (await freeLimit(session.sql)).pendingMigration === true;
          if (pendente) throw quotaUnavailable();
          rows = await session.sql`SELECT * FROM central_claim_questao(${session.user.id},${id})`;
        } catch (error) {
          if (!isMissingMigration(error)) throw error;
          throw quotaUnavailable();
        }
        const claim = rows[0] || { allowed: false, used_count: 0, daily_limit: DEFAULT_FREE_DAILY_LIMIT };
        if (claim.allowed !== true) {
          const limit = claim.daily_limit == null ? null : Number(claim.daily_limit);
          if (claim.effective_plan == null) return send(res, 403, { error: 'Conta sem acesso às questões' });
          if (limit === 0) return send(res, 403, { error: 'Este recurso não está disponível no seu plano' });
          return send(res, 429, {
            error: `Você já respondeu as ${limit} questões gratuitas de hoje`,
            code: 'DAILY_LIMIT',
            used: Number(claim.used_count || 0),
            dailyLimit: limit,
            resetsAt: '00:00 America/Sao_Paulo',
          });
        }
        const limit = claim.daily_limit == null ? null : Number(claim.daily_limit);
        const used = Number(claim.used_count || 0);
        usage = { plan: 'free', limit, used, remaining: limit == null ? null : Math.max(0, limit - used), alreadyCounted: claim.already_counted === true };
      } else {
        usage = { plan: plan.isStaff ? 'staff' : plan.plan, limit: null, used: 0, remaining: null };
      }
      return send(res, 200, {
        id, choice, correct: choice === question.answer, answer: question.answer,
        explanation: String(question.explanation || ''), lawRef: String(question.lawRef || ''),
        usage,
      });
    } catch (error) {
      console.error('Questões: falha na entrega', String(error?.code || error?.name || 'UNKNOWN').slice(0, 40));
      return send(res, 503, { error: 'Questões temporariamente indisponíveis. Tente novamente.' });
    }
  };
}

export default createQuestoesHandler();
