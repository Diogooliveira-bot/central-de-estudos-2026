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
