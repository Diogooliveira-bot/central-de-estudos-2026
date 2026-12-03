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


## Etapa 3 — ponte operacional e fila de alertas

Implementada a API de serviço em /api/auth?bc_api=leo-bridge, desabilitada por padrão. Uma identidade local provisionada, chave HMAC exclusiva, assinatura do escopo e do corpo bruto (campo rawBody do envelope JSON), timestamp de dois minutos, nonce persistente por dez minutos, limite de 60 chamadas/minuto. Não cria função adicional Vercel. A autenticação de alunos não dá acesso à ponte.

A fila materializa os eventos de cadastro público já confirmados a partir da auditoria gravada atomicamente com a criação do aluno. Só considera alunos ativos cadastrados a partir do horário de ativação e nas últimas 24h. O ID do evento é determinístico e único. A tabela não contém telefone ou texto do alerta. Não é uma outbox gravada na mesma transação; usa o registro de auditoria como fonte persistente, materializado na consulta do painel ou do worker. Alertas anteriores à ativação ou com mais de 24h são ignorados deliberadamente. A exclusão da conta apaga seus eventos.

Fluxo: claim reserva 60s; begin concede uma única autorização para transportar, com prazo de cinco minutos; ack registra sent (aceitação reportada pelo adaptador), simulated ou unknown. Somente leases que ainda não começaram podem voltar à fila, até três tentativas com atraso. Se begin foi concedido e o envio ou a confirmação falhou, fica unknown e não reenvia automaticamente. Não há comprovação de entrega/leitura, nem reenvio manual nesta etapa. A tela de usuários apresenta conexão (sinal até 90s), transporte pronto, modo simulado/real e últimos resultados.

Configuração futura (não gravar segredos no Git):
- BC_LEO_BRIDGE_ENABLED=true
- BC_LEO_SIGNUP_ALERT_ENABLED=true
- BC_LEO_BRIDGE_HMAC_KEY: 32 bytes aleatórios, hex, exclusivos
- BC_LEO_ADMIN_NUMBER: DDI+DDD+telefone autorizado do administrador
- BC_LEO_ALERTS_FROM: instante UTC ISO 8601 explícito da ativação
- BC_LEO_REAL_SEND_APPROVED=YES somente depois de homologar transporte e número; ausente mantém simulação
- BC_WHATSAPP_SIGNUP_ALERT_ENABLED deve estar desativada; se ambos os transportes forem habilitados, ambos ficam bloqueados.
- Preview exige banco Neon isolado já protegido pelo guard do projeto e BC_COMMUNICATION_PREVIEW_ISOLATED=YES. Preview sempre simula e nunca retorna destino nem texto para envio.

tools/leo-bridge-client.mjs é um cliente de referência Node 20+, sem inicialização automática e sem credenciais. Adaptar no computador local depois de verificar código real e transporte aprovado. Chamar tick a cada 20–30 segundos, com tratamento de exceções, primeiro sem callback. Para real, injetar sendApprovedMessage com confirmação explícita de aceitação e allowRealSend; não fazer retentativas dentro do adaptador. Não há instrução ou implementação para contornar restrições do WhatsApp. Usar transporte autorizado. O identificador do evento é o único dado relacionado ao aluno recebido pelo cliente. Nenhuma porta do PC precisa ficar exposta.

Testes: node --test tests/leo-outbox-unit.mjs tests/leo-bridge-auth-unit.mjs tests/communication-events-unit.mjs tests/admin-communication-unit.mjs. Incluídos em npm test. Pendente homologação no Windows e teste ponta a ponta da API, inclusive múltiplas instâncias concorrentes no ambiente isolado. Não ativar nenhum flag ou alterar o banco de produção antes da validação. Handoff humano, recebimento de mensagens, autorização comercial por canal, outras classes de eventos, CRM e campanhas permanecem etapas seguintes.


## Etapa 4 — Central de atendimentos
Reutiliza os chamados de suporte existentes. O primeiro texto continua no registro original; respostas e notas são persistidas separadamente, sem migração de conteúdo. Painel /usuarios.html lista atendimentos abertos/resolvidos, classifica por categoria e por última mensagem pública, mostra conversa e permite resposta interna, nota privada, assumir/liberar responsabilidade, fechar/reabrir e salvar textos rápidos. O aluno encontra Meus atendimentos em Acompanhamento e suporte, visualiza apenas seus próprios chamados e pode responder, reabrindo automaticamente um chamado resolvido. Respostas são internas: não enviam WhatsApp ou e-mail e não geram notificação externa. A interface não afirma que uma resposta foi lida.

Atribuição é administrativa e pode ser alterada por outro admin. Preferência humano/Léo é apenas um registro para integração futura; não altera o atendente local nem pausa conversas reais do WhatsApp. Notas privadas não são retornadas ao aluno; textos são renderizados via textContent. Reuso da mesma chave de mensagem evita duplicatas nas tentativas; respostas dos alunos têm limite básico por minuto (não é um limite concorrente estrito). Não envia dados de alunos ao Léo nesta etapa.

As três tabelas novas são criadas sob demanda somente com BC_INTERNAL_COMMUNICATION_ENABLED=true e preview isolado, após autorização. Nenhuma DDL executada em produção. Exclusão do chamado/conta remove conversas e notas relacionadas por FK. Respostas rápidas globais não são associadas a alunos; não salvar informações pessoais nelas. Limites de consulta: 100 chamados, 200 mensagens e 100 modelos, sem paginação ainda. A tela original de suporte e os e-mails anteriores permanecem sem alteração. A próxima fase precisa incluir a notificação de novas respostas, paginação/retensão, auditoria de operadores, mapeamento seguro de identidade WhatsApp, webhook de entrada, handoff real e testes de concorrência. Teste específico: node --test tests/support-inbox-unit.mjs (incluído no npm test).


## Etapa 5 — CRM comercial
Painel administrativo integrado em /usuarios.html, usando os alunos reais já cadastrados. Lista paginada (50 por página), busca por nome/e-mail, filtros de plano efetivo, último login, estágio comercial, autorização por canal e data de retorno vencida/hoje. Indicadores globais não são truncados pela paginação. Objetivo de estudos, questões e tempo registrado são lidos das fontes existentes quando as tabelas estiverem disponíveis. Não inventa objetivo, atividade ou dados de venda. Não classifica automaticamente um aluno como provável comprador.

Plano efetivo segue a regra existente, inclusive cancelado ainda vigente e Premium vencido que retorna ao Gratuito. Histórico Premium significa que houve registro de plano Premium, inclusive concessão manual: não comprova compra. Proporção Premium entre alunos cadastrados nos últimos 30 dias é uma fotografia de acesso atual, não taxa de conversão financeira. Sem login há mais de 7 dias é um critério de acompanhamento, não ausência comprovada de estudos. Conta desativada é separada. A autorização comercial usa as preferências atuais por canal, sem revelar telefone criptografado. A etapa comercial é manual: não classificado, interesse registrado, negociação, acompanhar, sem interesse. Observação privada até 1000 caracteres e data de retorno; histórico de alteração registra responsável, etapa e data, sem duplicar texto privado.

Sem criação de leads externos, contatos reais, alterações de planos ou concessões de acesso. O retorno é lembrete consultável no painel, ainda sem agendamento de envio. Admin somente, mesma origem para POST, flag BC_INTERNAL_COMMUNICATION_ENABLED e preview isolado. Duas tabelas novas criadas sob demanda quando habilitadas; exclusão de aluno remove perfil e histórico por FK. Não alterar produção nesta fase. Testes sintéticos em PGlite e sintaxe: node --test tests/communication-crm-unit.mjs. Pendente homologação no navegador, análise de desempenho com volume real, filtros de carreira e indicadores de venda baseados em compras validadas. Próxima fase: regras de automação com consentimento, simulação, deduplicação, limites e controle de canais.


## Etapa 6 — automações de relacionamento (canal interno)

Seis regras configuráveis, desligadas por padrão: cadastro público confirmado (até 48h), novo Premium vigente (até 48h do início), ausência de primeiro login após 24h (até 72h do cadastro), 3–7 dias e 7–14 dias desde o último login, Premium vigente com vencimento nos próximos 7 dias de calendário de Fortaleza. As regras de cadastro, início e inatividade consideram o momento de ativação para evitar disparar uma fila antiga; vencimento pode incluir períodos já vigentes. Último login é indicador de acesso, não comprovação de estudo. O novo Premium inclui concessões manuais, não significa venda. O cron existente de e-mails de vencimento permanece independente e inalterado.

Painel permite habilitar/desabilitar cada regra, editar texto operacional e link validado da Base, simular contagem por regra e executar manualmente com confirmação. Sem contatos externos; mensagens internas de estudo/serviço, não campanhas comerciais. A simulação não cria avisos. Destinatários são reavaliados com dados atuais na execução. A seleção prioriza vencimento, cadastro, novo Premium, primeiro acesso, inatividade longa e curta. Uma notificação automática por aluno por dia de calendário de Fortaleza, uma por ocorrência de cada regra, lote máximo de 100 por execução. Inserção da reserva e do aviso na mesma instrução SQL; restrições únicas impedem repetição mesmo em concorrência. O aluno recebe aviso na seção Notificações já criada, com confirmação manual de leitura. Não é push. Métricas de execução mostram quantos avisos foram registrados, não entrega externa.

Configuração:
- BC_INTERNAL_COMMUNICATION_ENABLED=true habilita configuração, simulação e leitura dos avisos, com proteção de preview já existente.
- BC_RELATIONSHIP_AUTOMATIONS_ENABLED=true permite executar avisos internos. Em preview apenas com banco isolado e alunos sintéticos.
- BC_RELATIONSHIP_CRON_ENABLED=true e CRON_SECRET com pelo menos 32 caracteres habilitam o job exclusivamente em produção, após homologação.
- Job diário configurado para 12h UTC (9h Fortaleza), reutiliza api/auth.js via rewrite /api/relationship-cron. Confirmar disponibilidade e execução do cron no plano de hospedagem. Horário é fixo nesta fase, não individual por regra; sem agendamento em tempo real.
- Retornos comerciais pendentes são exibidos no painel a partir do CRM, não disparam alerta externo nesta etapa.
- Aviso de novo material/edital será ação editorial explícita na etapa de campanhas, não inferido a partir de arquivos novos.
- WhatsApp/e-mail automáticos e escolha de canal externo pendentes de transporte homologado, consentimento, limites e deduplicação intercanal.
- Não ativar flags nem executar migração em produção. Teste: node --test tests/relationship-automations-unit.mjs. Incluído em npm test. Pendente teste do agendador no ambiente implantado, concorrência real, política de retenção e carga com volume real.


## Etapa 7 — campanhas segmentadas
Campanhas internas com título, texto e link validado, filtros por objetivo/edital cadastrado, plano efetivo, último login e estágio comercial. Consentimento específico para campanhas internas, independente de WhatsApp/e-mail, inicialmente falso; aluno pode ativar ou retirar em Notificações > Preferências de campanhas. Estágio sem interesse, conta desativada e ausência de consentimento excluem o destinatário. Não importa contatos de fora da Central.
Prévia persistida por 15 minutos, até 100 alunos (públicos maiores exigem refinar filtros); confirmação explícita pelo administrador que gerou a prévia. A publicação recalcula elegibilidade e restringe ao conjunto revisado, sem adicionar alunos novos. Um aviso de campanha por aluno por dia de calendário de Fortaleza, restrições únicas e transação SQL para reserva e publicação. Sem envio externo. Registro de avisos e marcações de leitura; não representa entrega externa. Cancelamento de prévias não publicadas. BC_CAMPAIGNS_ENABLED=true além de BC_INTERNAL_COMMUNICATION_ENABLED=true habilita execução. Desativada por padrão; preview isolado. Sem alteração de produção.
Testes: node --test tests/communication-campaigns-unit.mjs, incluído em npm test. A suíte geral anterior registrou 637 aprovados, 1 falha e 2 ignorados; a falha foi a asserção antiga que permitia apenas o cron de e-mails. Atualizada para verificar explicitamente ambos os crons sem retirar verificações de autenticação. A auditoria de dependências anterior acusou cross-spawn 7.0.6 (CVE-2026-137199, GHSA-ghv9-86vm-4v8m); atualização para 7.1.0 ou versão posterior segura deve ser confirmada com lockfile gerado por npm e nova auditoria antes de publicar. Não desabilitar a auditoria. Pendente: CI, teste de navegador, limpeza de prévias expiradas, política de retenção, limites globais, integração real dos canais externos, homologação e publicação.


## Etapa 8 — relatórios de comunicação
Painel administrativo agregado com períodos de 7, 30 e 90 dias de calendário de Fortaleza, incluindo dia atual parcial. Série diária de novos cadastros, contas ativas, login recente e inatividade; planos efetivos atuais e proporção Premium entre novos alunos; notificações internas registradas/marcadas como lidas, WhatsApp preparado manualmente; campanhas, marcações de leitura, dez campanhas com mais marcações; chamados abertos/resolvidos e tempo médio até primeira resposta interna; etapas comerciais e retornos pendentes; automações por regra e login posterior ao aviso de inatividade; estados da fila e último sinal do Léo. Gráficos de barras e exportação CSV com neutralização de fórmulas. Sem exportar identificadores individuais, telefones, e-mails, textos de mensagens ou notas do CRM; títulos de campanhas são campos administrativos e devem evitar dados pessoais.
Consulta somente leitura, sem criação de tabelas ou sincronização da fila. Fonte não inicializada aparece como indisponível, não como zero. As contagens históricas refletem registros ainda existentes; exclusão de contas pode alterar os totais. Planos atuais não medem receita ou conversão financeira; marcação de leitura não prova leitura efetiva; login posterior não prova causalidade. Léo apresenta estados armazenados de alertas e sinal atual, não confirma entrega de WhatsApp nem resolução de atendimentos externos. Chamados fechados são estado atual, não fechamentos no período. Indicadores de clique, faturamento, custo por canal e entregabilidade externa não disponíveis nesta fase. Consultas independentes, sem snapshot transacional global.
Acesso exclusivo de administrador, GET, flag de comunicação e proteção de prévia isolada; sem mudanças de produção. Testes sintéticos em PGlite e verificação de sintaxe/CSV em tests/communication-report-unit.mjs, incluídos no npm test. Pendente execução da CI, revisão de desempenho, homologação no navegador e revisão geral da segurança. Próxima etapa: auditoria integrada, correção de dependências e falhas de testes, homologação isolada, revisão de LGPD, permissões, concorrência, limites, rollback e integração externa do Léo.


## Etapa 9 — auditoria integrada e critérios de liberação (2026-12-01)

Revisão estática dos componentes de comunicação, autorização, autenticação, segregação de preview, mensagens, consentimento, fila, cron, CRM, campanhas, relatórios e interface administrativa. Correções realizadas nesta sessão:
- Dependência transitiva cross-spawn: lockfile 7.0.6 -> 7.1.0, versão corrigida de GHSA-ghv9-86vm-4v8m. Tarball, integridade SHA-512, licença, engines e dependências conferidos na resposta de https://registry.npmjs.org/cross-spawn/7.1.0; faixa de execa ^7.0.3 permanece compatível. Registro oficial consultado por ferramenta externa porque o ambiente local não resolve DNS do registry. Não foi possível executar npm ci localmente. CI deverá confirmar integridade, instalação e npm audit; não considerar CVE encerrada antes da aprovação.
- Validação de links unificada entre aviso interno e preparo de WhatsApp: restringe origens, sem credenciais, query, fragmento, rotas administrativas/API ou codificação percentual aninhada. O preparo de WhatsApp exige flag de comunicação, produção, admin, UUID válido, aluno ativo e autorização registrada.
- Configuração simultânea dos dois transportes de alerta desativa ambos; testes de configuração e links ampliados.
- Campanha: rechecagem e bloqueio de linhas de consentimento e conta antes de reservar entregas; conjuntos revisados continuam limitados e deduplicados. Limpeza dos snapshots de audiência obsoletos ao criar nova prévia, preservando entregas. Limpeza periódica geral ainda pendente.
- Identidade de demonstração excluída também dos controles de CRM e automação.
- Datas da administração padronizadas para Fortaleza, ajustes de quebra de texto e controles em telas estreitas; revisão visual de dispositivos reais ainda pendente.
- Teste legado de cron corrigido na etapa 7 para aceitar os dois caminhos explícitos e manter verificação do cron de e-mail; falha geral anterior (637 aprovados, 1 falha, 2 ignorados) deve ser reavaliada em nova CI. Teste separado de apostilas de Administrativo falhou em ADM-M02-C01 PNG is readable; causa não conclusiva (não alterado nesta PR).

### Checklist de liberação
1. CI do SHA final: instalação npm ci, npm test, CodeQL, segurança contínua e auditoria de dependências sem vulnerabilidades altas/críticas; investigar falhas remanescentes e confirmar regressões no main. Não omitir testes.
2. Preview privada: banco Neon TEST exclusivo, com BC_PREVIEW_NEON_GUARD=YES, host esperado validado pelo guard existente e BC_COMMUNICATION_PREVIEW_ISOLATED=YES. Não reutilizar DATABASE_URL de produção. Dados sintéticos. Sem segredo real de WhatsApp no preview.
3. Verificar autorização real por sessão: não autenticado recebe 401, aluno/editor sem acesso administrativo, nenhum acesso cruzado a mensagens ou notas privadas, POST externo recusado, flags desativadas bloqueiam execução. Testar payload inválido e limites.
4. Homologar concorrência em PostgreSQL real: dupla execução de campanhas, revogação concorrente de consentimento, cron duplicado, múltiplos workers e ACK perdido, sem duplicar envios. Não confundir testes PGlite com prova de concorrência entre instâncias.
5. Revisar interfaces em celular/tablet/desktop e fluxo real de aluno/admin; comparar relatório com registros sintéticos conhecidos. Testar acessibilidade, cache e mensagens de erro.
6. Definir retenção e descarte para avisos, notas, CRM, campanhas, filas e auditoria, política de privacidade e direito de revogação. Confirmar exclusão de conta via FK e regras do fluxo existente; não usar aviso operacional para contornar autorização comercial. Autorização de canal externo permanece separada. O link preparado manualmente pode ser copiado; a autorização só é verificada ao preparar, não no momento do envio no WhatsApp. Não há confirmação de entrega externa.
7. Léo: localizar código e versão realmente em execução no Windows, homologar transporte autorizado e cliente de referência com ambiente isolado. Simulação não demonstra conexão WhatsApp. Handoff e entrada real permanecem não implementados; não ativar envio real ou anunciar essas funções como prontas.
8. Implantação gradual somente após aprovação: manter todos os flags novos desligados, validar saúde, autenticação e regressões. Habilitar primeiro avisos internos com pequeno grupo de teste; depois CRM e atendimentos; campanhas/cron separadamente após homologação. Segredos exclusivos e número administrativo confirmado, sem dados pessoais em logs. Rollback: desligar flags (inclusive cron, campanhas, Léo e Meta), reverter deploy se necessário, manter registros preservados; não executar DROP ou apagar histórico automaticamente. Separar alterações de conteúdo das alterações de comunicação.

Estado: auditoria estática e correções realizadas, homologação integral BLOQUEADA por CI pendente, limite de builds Vercel e ausência de acesso ao Léo real. Nenhuma migração, segredo, envio, deploy de produção ou merge efetuado. Não tratar esta etapa como aprovação de publicação.
