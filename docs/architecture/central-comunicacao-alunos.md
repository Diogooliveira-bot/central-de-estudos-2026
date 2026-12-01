# Central de comunicação — etapa 1

Branch isolada, sem migração ou ativação de produção nesta etapa.

## Entregue no código
- Aviso de cadastro público confirmado (depois do consumo atômico do token), via adaptador WhatsApp Cloud API.
- Ficha existente de usuários: mensagem editável e links rápidos, com abertura manual de conversa.
- Destinatário resolvido pelo servidor a partir do cadastro ativo, autorização de marketing e contato criptografado; não aceita telefone arbitrário.
- Prévia não pode revelar contatos nem disparar alertas. Sem credenciais novas no código.
- Reutiliza API existente, respeitando limite de funções Vercel. Não acrescenta DDL.

## Configuração futura do alerta
Antes de ativar, identificar como Léo envia WhatsApp. O adaptador desta etapa é para a API oficial Meta, não uma integração comprovada com Léo. O número administrativo deve estar autorizado e ser apto a receber mensagens do número remetente. Não use o mesmo número como origem e destino sem confirmar suporte do provedor.

Variáveis server-only (não inserir valores em Git):
- BC_WHATSAPP_SIGNUP_ALERT_ENABLED (false/ausente por padrão, habilitar somente após aprovação)
- BC_WHATSAPP_ADMIN_NUMBER (DDI 55 + DDD + telefone do administrador)
- BC_WHATSAPP_PHONE_NUMBER_ID
- BC_WHATSAPP_GRAPH_VERSION (versão oficialmente suportada pela conta)
- BC_WHATSAPP_SIGNUP_TEMPLATE (modelo pt_BR aprovado, sem parâmetros, por exemplo texto "Novo cadastro confirmado na Base Completa. Consulte https://app.basecompleta.com.br/usuarios.html")
- BC_WHATSAPP_ACCESS_TOKEN

O modelo genérico evita transferir nome, e-mail ou dados pedagógicos. A identidade do aluno permanece no painel autenticado. A entrega é best-effort; aceitação pela API não equivale a entrega. Não há retry persistente/outbox, status de entrega ou histórico nesta etapa. A confirmação de cadastro continua funcionando se o WhatsApp falhar.

## Validação necessária antes de publicação
- Executar npm test e teste específico node --test tests/admin-communication-unit.mjs.
- Verificar visual e acessibilidade de usuarios.html com dados sintéticos.
- Verificar autorização e retirada de consentimento, proteção do telefone, e aluno sem contato.
- Testar integração em ambiente isolado com número próprio autorizado, sem enviar a alunos reais.
- Validar modelo aprovado e configuração do provedor; não habilitar em produção até aprovação.

## Próximas etapas
1. Outbox persistente, idempotência por evento, retry com backoff, auditoria e dashboard de entrega; alertas adicionais (convite, compra, cancelamento, suporte).
2. Catálogo de links reais por carreira/módulo e compartilhamento de PDFs com controle de acesso; mensagens e notificações internas, e-mail transacional, histórico.
3. Integração autenticada com o Léo existente: identidade, webhooks verificados, janela de atendimento, templates, handoff humano e caixa de entrada.
4. Consentimento e descadastro por canal, preferências, CRM, automações e campanhas segmentadas com revisão, limites e relatórios.
5. Testes ponta a ponta e revisão de segurança, LGPD e custos antes de qualquer ativação real.


## Etapa 2 — avisos internos, histórico e base do Léo

### Código
- Aviso individual de administrador para aluno ativo, texto e link opcional da Base.
- Notificações no menu Mais/sidebar, lista com não lidas primeiro, contador e confirmação explícita de leitura.
- Histórico no cartão do aluno: aviso registrado/lido; WhatsApp preparado (não implica enviado).
- Idempotência por identificador de evento; autorização por papel e destinatário; exclusão em cascata com a conta.
- Histórico guarda somente metadados do WhatsApp, não número ou texto externo. Avisos internos são texto simples. Até 100 eventos por consulta; paginação e política de retenção ficam pendentes.
- Links de avisos internos aceitam somente HTTPS nos dois domínios da Base, sem query/hash nem caminhos administrativos ou de autenticação. Catálogo de links profundos será tratado depois.
- Sem novo endpoint público ou função Vercel. A API existente exige sessão e mesma origem em POST.
- BC_INTERNAL_COMMUNICATION_ENABLED=true habilita as novas ações em produção. Em preview, exige também BC_COMMUNICATION_PREVIEW_ISOLATED=YES, somente após confirmar banco exclusivo, com contas sintéticas. O modo demo não grava eventos. A DDL é criada sob demanda quando habilitada; não foi executada no Neon de produção.
- Para testar: node --test tests/admin-communication-unit.mjs tests/communication-events-unit.mjs tests/leo-bridge-auth-unit.mjs. Executar também npm test e testes de navegador com usuários sintéticos.

### Integração real do Léo — descoberta e contrato
O Léo instalado é um serviço local Windows/Node.js, com WhatsApp Web (whatsapp-web.js/Chromium), conforme documentação anterior; não foi localizado um repositório remoto do serviço e a versão atual precisa ser confirmada no computador. O adaptador Meta da etapa 1 continua opcional, desabilitado; não assumir que é compatível com o transporte existente. Preferir transporte oficial para automações comerciais e validar políticas do provedor antes de ativar qualquer envio.

Arquitetura: conexão HTTPS iniciada pelo Léo, sem expor portas do computador. Central persiste eventos em outbox; serviço local consulta eventos autorizados, adquire lease, confirma resultados e sinaliza disponibilidade. Se offline, fila fica pendente. Não armazenar credenciais da IA no painel nem enviar dados pedagógicos desnecessários.

Base implementada em lib/leo-bridge-auth.js: assinatura HMAC-SHA256 com escopo, timestamp em milissegundos, nonce UUID e SHA-256 do corpo bruto. Canonical: BC-LEO-V1 + quebra de linha + escopo + timestamp + nonce + digest, separados por quebra de linha. Chave aleatória de 32 bytes em hexadecimal somente server-side (BC_LEO_BRIDGE_HMAC_KEY); flag BC_LEO_BRIDGE_ENABLED desativada por padrão. Não montar rota antes da persistência de nonces com unicidade, identidade do serviço, autorização por escopo e limites de requisição; assinatura isolada não impede replay.

Escopos previstos: leo:outbox:claim, leo:outbox:ack e leo:heartbeat. Não há endpoint acessível nem conexão estabelecida. A próxima fase deve implementar outbox transacional, leases atômicos, retries limitados, registro de estado, proteção contra replay, deduplicação local, confirmação sem duplicar envio e tratamento explícito de entrega desconhecida. Só então adaptar o serviço Windows em ambiente de teste. Handoff, caixa de entrada e IA continuam pendentes.
