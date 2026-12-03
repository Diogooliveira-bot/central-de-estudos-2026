import crypto from 'node:crypto';
import {
  clearSessionCookie,
  clearAuthFailures,
  createSessionToken,
  database,
  ensureAuthRateLimitTable,
  ensureUsersTable,
  hashPassword,
  normalizeEmail,
  publicUser,
  readJsonBody,
  recordFailedLogin,
  reserveAuthFailure,
  requireSession,
  safeSecretEqual,
  sessionCookie,
  sameOriginRequest,
  validatePassword,
  verifiedClientIp,
  verifyPassword,
} from '../lib/auth.js';
import handleInviteAction from '../lib/invite-handler.js';
import handleFreeSignup, {freeSignupWhatsappEnabled,publicFreeSignupReady} from '../lib/free-signup-handler.js';
import handleFreeSignupContactPreferences from '../lib/free-signup-contact-preferences.js';
import handleAccountDeletion from '../lib/account-deletion-handler.js';
import handleAdminPublicSignups from '../lib/admin-public-signups-handler.js';
import {signupCaptchaConfigured} from '../lib/free-signup-security.js';
import handlePasswordReset from '../lib/password-reset.js';
import handleLeiEmDiaQuestions from '../lib/lei-em-dia-questions-handler.js';
import handleQuestoes from '../lib/questoes-handler.js';
import handlePlans from '../lib/plans-handler.js';
import handlePrivateContent from '../lib/private-content-handler.js';
import handleHotmartWebhook from '../lib/hotmart-webhook.js';
import handleHotmartClaim from '../lib/hotmart-claim-handler.js';
import handlePremiumExpiryReminders from '../lib/premium-expiry-reminders.js';
import handleStudyCommunication from '../lib/study-communication.js';
import handleRelationshipCron from '../lib/relationship-cron.js';
import handleLeoBridge from '../lib/leo-bridge-handler.js';
import handleLeoSync from '../lib/leo-sync-handler.js';
import handleVadeAudit from '../lib/vade-audit.js';

const PREVIEW_DEMO_BRANCHES = new Set([
  'feature/contato-relatorio-aluno-20261109',
  'codex/gmf-complete-curriculum-2026-11',
]);
const PREVIEW_DEMO_ID = 'bc-preview-demo-20261109';
const PREVIEW_DEMO_EMAIL = 'aluno-demo@basecompleta.invalid';

function previewDemoEnabled() {
  return process.env.VERCEL_ENV === 'preview' &&
    PREVIEW_DEMO_BRANCHES.has(process.env.VERCEL_GIT_COMMIT_REF) &&
    process.env.BC_PREVIEW_NEON_GUARD === 'YES' &&
    process.env.BC_PREVIEW_DEMO_ENABLED === 'YES';
}

async function startPreviewDemo(res) {
  if (!previewDemoEnabled()) return send(res, 404, { error: 'Demonstração indisponível' });
  // database() enforces the pinned Neon TEST host before any SQL.
  const sql = database();
  await ensureUsersTable(sql);
  const passwordHash = hashPassword(crypto.randomBytes(32).toString('hex'));
  await sql`
    INSERT INTO central_users(user_id,name,email,role,password_hash,active)
    VALUES(${PREVIEW_DEMO_ID},'Aluno de demonstração',${PREVIEW_DEMO_EMAIL},'aluno',${passwordHash},TRUE)
    ON CONFLICT(user_id) DO NOTHING
  `;
  const rows = await sql`
    SELECT user_id,name,email,role,active,session_version,created_at,updated_at,last_login
    FROM central_users
    WHERE user_id=${PREVIEW_DEMO_ID} AND LOWER(email)=${PREVIEW_DEMO_EMAIL}
      AND role='aluno' AND active=TRUE
    LIMIT 1
  `;
  if (!rows.length) return send(res, 409, { error: 'Conta demonstrativa indisponível' });
  const ttl = 60 * 60;
  const token = createSessionToken(rows[0], ttl);
  return send(res, 200, { ok: true, previewDemo: true, user: publicUser(rows[0]) },
    { 'Set-Cookie': sessionCookie(token, ttl) });
}


/** One-time sign-in for fixed synthetic fixtures in the isolated communication preview.
 * Never accepts a user-supplied identity, uses the normal signed session, and never runs on production.
 */
function communicationPreviewAccessEnabled(env=process.env){
  if(env.VERCEL_ENV!=='preview'||env.VERCEL_GIT_COMMIT_REF!=='codex/central-comunicacao-alunos'||
     env.BC_PREVIEW_NEON_GUARD!=='YES'||env.BC_COMMUNICATION_PREVIEW_ISOLATED!=='YES'||
     env.BC_PREVIEW_NEON_EXPECTED_DATABASE!=='bc_communication_test'||
     String(env.AUTH_SECRET||'').length<32)return false;
  try{
    const url=new URL(env.DATABASE_URL||'');
    return ['postgres:','postgresql:'].includes(url.protocol)&&
      url.hostname===String(env.BC_PREVIEW_NEON_EXPECTED_HOST||'')&&url.hostname.endsWith('.neon.tech')&&
      url.pathname==='/bc_communication_test'&&url.username==='bc_communication_test_app';
  }catch{return false;}
}
async function communicationPreviewAccess(req,res){
  if(!communicationPreviewAccessEnabled())return send(res,404,{error:'Prévia indisponível'});
  if(req.method==='GET'){
    res.statusCode=200;
    res.setHeader('Content-Type','text/html; charset=utf-8');
    res.setHeader('Cache-Control','private, no-store');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('X-Robots-Tag','noindex, nofollow');
    res.end('<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Base Completa | Homologação privada</title><body style="font:16px system-ui;background:#f5f7fa;color:#16334d;margin:0;padding:24px"><main style="max-width:460px;margin:12vh auto;background:white;border-radius:16px;padding:24px"><h1 style="font-size:24px">Prévia da Comunicação</h1><p>Ambiente isolado, somente com dados fictícios. Nenhuma mensagem real será enviada.</p><button id="enter" style="padding:12px 16px;background:#173b5d;color:white;border:0;border-radius:9px;font:inherit;cursor:pointer">Abrir a prévia</button><p id="status" role="status"></p></main><script>(function(){const token=new URLSearchParams(location.hash.slice(1)).get("token")||"";history.replaceState(null,"",location.pathname+location.search);const b=document.getElementById("enter"),s=document.getElementById("status");if(!/^[a-f0-9]{64}$/.test(token)){b.disabled=true;s.textContent="Link inválido ou incompleto.";return}b.onclick=async function(){b.disabled=true;s.textContent="Validando link…";try{const r=await fetch(location.pathname+location.search,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token}),cache:"no-store"});const d=await r.json();if(!r.ok)throw Error(d.error||"Acesso indisponível");location.replace(d.next)}catch(e){s.textContent=e.message;b.disabled=false}}})();</script></body></html>');
    return;
  }
  if(req.method!=='POST')return send(res,405,{error:'Método inválido'});
  if(!sameOriginRequest(req))return send(res,403,{error:'Origem inválida'});
  const body=await readJsonBody(req);
  if(typeof body?.token!=='string'||!/^[a-f0-9]{64}$/.test(body.token))return send(res,400,{error:'Link inválido'});
  const hash=crypto.createHash('sha256').update(body.token,'utf8').digest('hex');
  const sql=database();
  const [identity]=await sql`SELECT current_database() AS db,current_user AS role`;
  if(identity?.db!=='bc_communication_test'||identity?.role!=='bc_communication_test_app')return send(res,403,{error:'Banco de testes não confirmado'});
  const rows=await sql`WITH claimed AS (
    UPDATE public.central_preview_access_tokens t SET used_at=NOW()
     FROM public.central_users u WHERE t.token_hash=${hash} AND t.used_at IS NULL AND t.expires_at>NOW()
       AND t.user_id=u.user_id AND u.active=TRUE
       AND ((u.user_id='00000000-0426-4000-8000-000000000001' AND u.email='admin-pr426@example.invalid' AND u.role='admin')
         OR (u.user_id='00000000-0426-4000-8000-000000000002' AND u.email='aluno-a-pr426@example.invalid' AND u.role='aluno'))
     RETURNING t.user_id
  ) SELECT u.user_id,u.name,u.email,u.role,u.active,u.session_version,u.created_at,u.updated_at,u.last_login
    FROM claimed JOIN public.central_users u USING(user_id)`;
  if(!rows.length)return send(res,401,{error:'Link vencido, inválido ou já utilizado'});
  const ttl=3600,token=createSessionToken(rows[0],ttl);
  return send(res,200,{ok:true,next:rows[0].role==='admin'?'/usuarios.html':'/central-v119.html'},
    {'Set-Cookie':sessionCookie(token,ttl),'Referrer-Policy':'no-referrer'});
}

function send(res, status, body, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [key, value] of Object.entries(extraHeaders)) res.setHeader(key, value);
  res.end(JSON.stringify(body));
}

function cleanName(value) {
  return String(value || '').trim().replace(/\s+/g, ' ').slice(0, 120);
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function bootstrapStatus(res) {
  const sql = database();
  await ensureUsersTable(sql);
  const rows = await sql`SELECT COUNT(*)::int AS count FROM central_users WHERE role='admin' AND active=TRUE`;
  return send(res, 200, { needsBootstrap: Number(rows[0]?.count || 0) === 0 });
}

/**
 * Preview-only synthetic identity. It has no database account, admin access,
 * or permission to call any other API (middleware rejects guest requests).
 */
function isPreviewGuest(req) {
  const secret = String(process.env.BC_PREVIEW_GUEST_TOKEN || '');
  if (process.env.VERCEL_ENV !== 'preview' || secret.length < 40) return false;
  const encoded = String(req.headers?.cookie || '').split(';').map(s => s.trim())
    .find(s => s.startsWith('bc_preview_guest='));
  if (!encoded) return false;
  let supplied;
  try { supplied = decodeURIComponent(encoded.slice('bc_preview_guest='.length)); }
  catch (_) { return false; }
  if (supplied.length < 40 || supplied.length > 128) return false;
  const actualHash = crypto.createHash('sha256').update(supplied).digest();
  const expectedHash = crypto.createHash('sha256').update(secret).digest();
  return crypto.timingSafeEqual(actualHash, expectedHash);
}

async function currentUser(req, res) {
  if (isPreviewGuest(req)) {
    return send(res, 200, {
      authenticated: true,
      previewGuest: true,
      user: {
        id: 'base-completa-preview-guest',
        name: 'Modo de testes',
        email: 'preview@local.invalid',
        role: 'aluno',
        active: true,
      },
    });
  }
  const session = await requireSession(req);
  if (!session.ok) return send(res, 200, { authenticated: false });
  return send(res, 200, { authenticated: true, previewDemo: previewDemoEnabled() && session.user.id===PREVIEW_DEMO_ID, user: session.user });
}

async function login(req, res) {
  const body = await readJsonBody(req);
  const email = normalizeEmail(body.email);
  const password = String(body.password || '');
  const remember = body.remember === true;
  if (!email || !password) return send(res, 400, { error: 'Informe e-mail e senha' });

  const sql = database();
  await ensureUsersTable(sql);
  await ensureAuthRateLimitTable(sql);
  const clientIp = verifiedClientIp(req);
  const registerFailure = async () => {
    const [emailAllowed, ipAllowed] = await Promise.all([
      reserveAuthFailure(sql, 'login-email', email, 10, 15),
      reserveAuthFailure(sql, 'login-ip', clientIp, 40, 15),
    ]);
    return emailAllowed && ipAllowed;
  };
  const rows = await sql`
    SELECT user_id,name,email,role,password_hash,active,failed_attempts,locked_until,session_version,created_at,updated_at,last_login
    FROM central_users
    WHERE LOWER(email)=${email}
    LIMIT 1
  `;
  const row = rows[0];

  if (!row) {
    const allowed = await registerFailure();
    await new Promise((resolve) => setTimeout(resolve, 350));
    return send(res, allowed ? 401 : 429, {
      error: allowed ? 'E-mail ou senha inválidos' : 'Muitas tentativas. Aguarde alguns minutos e tente novamente',
    });
  }
  if (row.active === false) {
    const allowed = await registerFailure();
    return send(res, allowed ? 401 : 429, {
      error: allowed ? 'E-mail ou senha inválidos' : 'Muitas tentativas. Aguarde alguns minutos e tente novamente',
    });
  }
  if (row.locked_until && new Date(row.locked_until).getTime() > Date.now()) {
    return send(res, 429, { error: 'Muitas tentativas. Aguarde alguns minutos e tente novamente' });
  }

  const passwordOk = verifyPassword(password, row.password_hash);
  if (!passwordOk) {
    const [allowed, attempt] = await Promise.all([
      registerFailure(),
      recordFailedLogin(sql, row.user_id),
    ]);
    return send(res, !allowed || attempt.locked ? 429 : 401, {
      error: !allowed || attempt.locked ? 'Muitas tentativas. Aguarde alguns minutos e tente novamente' : 'E-mail ou senha inválidos',
    });
  }

  // Do not issue a session if the account was locked, disabled or its password
  // or session version changed while scrypt was being checked.
  const authenticated = await sql`
    UPDATE central_users
    SET failed_attempts=0, locked_until=NULL, last_login=NOW(), updated_at=NOW()
    WHERE user_id=${row.user_id} AND active=TRUE
      AND password_hash=${row.password_hash}
      AND session_version=${row.session_version}
      AND (locked_until IS NULL OR locked_until <= NOW())
    RETURNING user_id,name,email,role,active,session_version,created_at,updated_at,last_login
  `;
  if (!authenticated.length) return send(res, 401, { error: 'Não foi possível autenticar. Tente novamente' });
  const verifiedUser = authenticated[0];
  await clearAuthFailures(sql, 'login-email', email);
  const ttl = remember ? 30 * 24 * 60 * 60 : undefined;
  const token = createSessionToken(verifiedUser, ttl);
  return send(res, 200, { ok: true, user: publicUser(verifiedUser), remembered: remember }, { 'Set-Cookie': sessionCookie(token, ttl) });
}

async function logout(res) {
  return send(res, 200, { ok: true }, { 'Set-Cookie': clearSessionCookie() });
}

async function bootstrap(req, res) {
  const expected = String(process.env.BACKUP_SECRET || '');
  if (!expected) return send(res, 503, { error: 'BACKUP_SECRET não configurado no Vercel' });
  const body = await readJsonBody(req);
  const received = req.headers['x-backup-key'] || body.backupSecret;
  if (!safeSecretEqual(received, expected)) return send(res, 401, { error: 'Chave administrativa inválida' });

  const name = cleanName(body.name);
  const email = normalizeEmail(body.email);
  const password = String(body.password || '');
  const passwordError = validatePassword(password);
  if (!name) return send(res, 400, { error: 'Informe o nome do administrador' });
  if (!validEmail(email)) return send(res, 400, { error: 'Informe um e-mail válido' });
  if (passwordError) return send(res, 400, { error: passwordError });

  const sql = database();
  await ensureUsersTable(sql);
  const admins = await sql`SELECT COUNT(*)::int AS count FROM central_users WHERE role='admin' AND active=TRUE`;
  if (Number(admins[0]?.count || 0) > 0) return send(res, 409, { error: 'O administrador inicial já foi criado' });

  const userId = crypto.randomUUID();
  const passwordHash = hashPassword(password);
  const rows = await sql`
    INSERT INTO central_users(user_id,name,email,role,password_hash,active)
    VALUES(${userId},${name},${email},'admin',${passwordHash},TRUE)
    RETURNING user_id,name,email,role,active,session_version,created_at,updated_at,last_login
  `;
  const token = createSessionToken(rows[0]);
  return send(res, 201, { ok: true, user: publicUser(rows[0]) }, { 'Set-Cookie': sessionCookie(token) });
}

export default async function handler(req, res) {
  try {
    const premiumApi = String(req.query?.bc_api || '').toLowerCase();
    if (premiumApi === 'hotmart-webhook') return await handleHotmartWebhook(req, res);
    if (premiumApi === 'premium-expiry-reminders') return await handlePremiumExpiryReminders(req, res);
    if (premiumApi === 'leo-bridge') return await handleLeoBridge(req, res);
    if (premiumApi === 'leo-sync') return await handleLeoSync(req, res);
    if (premiumApi === 'relationship-cron') return await handleRelationshipCron(req, res);
    if (premiumApi === 'study-communication') return await handleStudyCommunication(req, res);
    if (premiumApi === 'hotmart-claim') return await handleHotmartClaim(req, res);
    if (premiumApi === 'plans') return await handlePlans(req, res);
    if (premiumApi === 'private-content') return await handlePrivateContent(req, res);
    if (premiumApi === 'lei-em-dia-questions') return await handleLeiEmDiaQuestions(req, res);
    if (premiumApi === 'questoes') return await handleQuestoes(req, res);
    if (premiumApi === 'vade-audit') return await handleVadeAudit(req, res);

    const action = String(req.query?.action || '').toLowerCase();
    if (req.method === 'POST' && !sameOriginRequest(req)) return send(res, 403, { error: 'Origem da requisição não permitida' });

    if (action === 'communication-preview-access') return await communicationPreviewAccess(req,res);
    if (action === 'admin-public-signups') return await handleAdminPublicSignups(req, res);
    if (action === 'free-signup' && req.method === 'POST') return await handleFreeSignup(req, res);
    if (action === 'free-signup-contact' && ['GET','POST'].includes(req.method)) return await handleFreeSignupContactPreferences(req, res);
    if (action === 'delete-account' && req.method === 'POST') return await handleAccountDeletion(req, res);
    if (action === 'free-signup-status' && req.method === 'GET') return send(res, 200, {
      enabled: publicFreeSignupReady(),
      siteKey: publicFreeSignupReady() && signupCaptchaConfigured()
        ? String(process.env.BC_SIGNUP_TURNSTILE_SITE_KEY) : null,
      whatsapp: freeSignupWhatsappEnabled(),
    });
    if (action.startsWith('invite-')) return await handleInviteAction(req, res, action.slice('invite-'.length));
    if (action.startsWith('password-reset-')) return await handlePasswordReset(req, res, action.slice('password-reset-'.length));

    if (req.method === 'GET' && action === 'preview-demo-status') return send(res, 200, { enabled: previewDemoEnabled() });
    if (req.method === 'POST' && action === 'preview-demo-start') return await startPreviewDemo(res);
    if (req.method === 'GET' && action === 'me') return await currentUser(req, res);
    if (req.method === 'GET' && action === 'bootstrap-status') return await bootstrapStatus(res);

    if (req.method === 'POST' && action === 'login') return await login(req, res);
    if (req.method === 'POST' && action === 'logout') return await logout(res);
    if (req.method === 'POST' && action === 'bootstrap') return await bootstrap(req, res);

    res.setHeader('Allow', 'GET, POST');
    return send(res, 404, { error: 'Ação de autenticação inválida' });
  } catch (error) {
    console.error('auth error', String(error?.code || error?.name || 'UNKNOWN').slice(0, 24));
    if (Number(error?.statusCode) === 413) return send(res, 413, { error: 'Solicitação acima do limite permitido' });
    return send(res, 503, { error: 'Autenticação temporariamente indisponível' });
  }
}
