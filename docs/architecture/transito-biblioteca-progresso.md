# Base Completa — relatório da Biblioteca Nacional de Legislação de Trânsito

Data de referência: 29/11/2026  
PR: [#425 — Biblioteca compartilhada de Legislação de Trânsito](https://github.com/Diogooliveira-bot/central-de-estudos-2026/pull/425)  
Branch: `codex/biblioteca-legislacao-transito-prf`  
Estado: PR aberto, em rascunho; sem publicação em produção.

## Estado desta sessão

### Inventário do CTB

- O arquivo `docs/architecture/transito-ctb-inventario-granular.json` registra **389 identificadores de artigo** extraídos do CTB compilado, cada um vinculado a um dos 21 módulos.
- Foram extraídas e vinculadas **1.116 subdivisões**: 428 parágrafos, 604 incisos e 84 alíneas. O inventário guarda os identificadores e linhas de origem da extração.
- O Anexo I tem **124 termos individualizados** no inventário, todos com vínculo canônico ao capítulo de conceitos do M01.
- O Anexo II está mapeado por categorias de sinalização e pela regulamentação sucessora, mas o inventário sinal a sinal ainda não foi produzido.
- Estes números comprovam a extração e distribuição automática. Não comprovam, por si, revisão manual de cada dispositivo nem cobertura pedagógica integral. A auditoria jurídica artigo a artigo permanece aberta.

### Resoluções históricas do edital PRF 2021

- As **34 referências** têm linhas individuais na auditoria `docs/architecture/transito-resolucoes-prf-2021-auditoria.md`, com tema, módulo canônico, status informado pela relação oficial e cadeia sucessória identificada.
- A página oficial foi consultada em 29/11/2026. O índice foi atualizado em 04/11/2026.
- A tabela diferencia norma revogada, cadeia sucessória, norma temporalmente esgotada, ato mantido como vigente na lista e ato sem revogação posterior indicada.
- A leitura integral e consolidada dos atos sucessores e alterações ainda é necessária antes de aprovar juridicamente os módulos M22–M32. Portanto, **34/34 foram individualmente triadas no índice oficial; 0/34 estão aprovadas após auditoria integral dos textos**.
- Atualizações relevantes identificadas: Resoluções 1.020/2025 (habilitação), 1.027/2026 (registro/documentação) e 1.031/2026 (fiscalização de álcool e alteração do MBFT).

### Arquitetura compartilhada

- Criado `content/transito/transito-native-index.json` com 33 IDs canônicos permanentes: 21 módulos do CTB, 11 de CONTRAN e 1 da Lei nº 5.970/1973.
- O M01 tem quatro identificadores de capítulo; os demais aparecem como `in_preparation`, sem conteúdo ou capítulo ficticiamente declarado.
- Regras de arquitetura registradas: leitura pode ser compartilhada por ID canônico + modo + identidade do aluno; conclusão no Edital Vertical fica separada por edital.
- **Integração de runtime não concluída.** O gerador de catálogo, a navegação/reader e o salvamento sincronizado ainda não foram alterados. O leitor AMC consultado usa chave localStorage por módulo AMC, portanto não prova compartilhamento de leitura entre editais.
- O acesso técnico à trilha AMC foi somente de leitura. O PR #424 não foi modificado.

### Reaproveitamento AMC identificado

- Consultados `content/amc/traffic-m01.json` a `traffic-m04.json` e `content/questoes/transito/m01.js` a `m08.js` no branch do PR #424.
- Há capítulos reaproveitáveis por tema, principalmente registro/documentação, identificação, habilitação, vidros, velocidade, álcool, estacionamento, MBFT, sinalização e conduta.
- O conteúdo AMC cita normas revogadas em alguns pontos e não será copiado em bloco. A migração será capítulo a capítulo, com atualização jurídica.
- Questões AMC não foram contabilizadas como questões PRF aprovadas.

## M01 — produção iniciada

Arquivo: `content/transito/transito-m01.json`  
Status: rascunho de conteúdo; integração de runtime e aprovação final pendentes.

- Revisão Guiada: **3 capítulos**.
- Conteúdo Completo: **4 capítulos**.
- Lei em Dia: **3 entradas** com fontes oficiais e data de conferência.
- Check Final exclusivo da Revisão Guiada: **4 itens**.
- Questões internas autorais: **20 rascunhos** — 10 vinculados à Revisão Guiada e 10 ao Conteúdo Completo, IDs, dificuldade, comentário, fundamentação e data de revisão incluídos.
- Questões aprovadas após auditoria independente final: **0**. A auditoria estrutural e de consistência foi aprovada; a revisão de conteúdo e integração ao banco de questões seguem pendentes.
- Artes aprovadas: **0**.
- Filtros externos validados: **0**.
- A Lei em Dia do M01 cobre arts. 1º–4º; o glossário do Anexo I está mapeado, mas seu tratamento pedagógico integral e a revisão sinal a sinal do Anexo II ainda não estão completos.

## Percentuais com denominadores explícitos

1. **Cobertura do CTB — mapeamento:** 389/389 artigos identificados e distribuídos (**100%** do inventário extraído); 1.116/1.116 subdivisões detectadas distribuídas (**100%** do inventário extraído). Anexo I: 124/124 termos indexados (**100%** dos termos detectados). Anexo II: cobertura categorial, inventário sinal a sinal pendente. **Cobertura jurídica aprovada: 0% até revisão manual.**
2. **Cobertura PRF — mapeamento do programa:** CTB + Lei nº 5.970/1973 + 34 referências de resolução ligados à biblioteca (**36/36 fontes programáticas mapeadas = 100%**). Cobertura pedagógica validada do programa: ainda não calculável/concluída; somente M01 está em rascunho e não equivale ao CTB completo.
3. **Produção pedagógica:** 1/33 módulos iniciados (**3,0%**); módulos concluídos e aprovados: 0/33. Produção efetiva do M01: 3 capítulos RG, 4 capítulos completos, 3 entradas Lei em Dia, 4 checks e 20 questões em rascunho.
4. **Validação jurídica:** 34/34 referências históricas triadas no índice oficial; 0/34 aprovadas após cotejo integral dos atos. Módulos juridicamente aprovados: 0/33.
5. **Integração técnica:** 33/33 IDs registrados no índice de arquitetura; integração ao catálogo público, reader, banco, Edital Vertical e persistência: 0/33 (**0%**).

## Verificações executadas

- **20/20 checagens estruturais passaram** em arquivos recém-lidos do branch: parse JSON, unicidade de artigos e IDs canônicos, 389 artigos com módulo, 1.116 subdivisões por tipo, 124 termos do Anexo I, 33 módulos, quatro capítulos M01, 34 linhas de resoluções, capítulos RG/Completo, 20 IDs de questões, metadados, gabaritos booleanos, check RG HTML, fontes e data de Lei em Dia.
- Essa verificação foi estrutural e de consistência do conteúdo remoto; não substitui testes de aplicação ou auditoria jurídica substantiva independente.
- Testes de reader, progresso, mobile, navegação, cache, banco real e Edital Vertical: pendentes, pois o runtime ainda não foi integrado.
- Erros encontrados e corrigidos: artigo 68 indevidamente classificado no M05; links temáticos de várias resoluções apontavam para módulos vizinhos; contagem inicial não identificava parágrafos por causa da codificação da extração; check final do M01 foi convertido para HTML compatível com o reader esperado.

## Fases

| Fase | Estado | Evidência/pendência |
|---|---|---|
| 1 — Mapeamento e arquitetura compartilhada | Parcial | Inventário granular automatizado e triagem de 34 resoluções; Anexo II, revisão manual de dispositivos e arquitetura de runtime pendentes. |
| 2 — CTB M01–M21 | Em execução no M01 | M01 contém rascunho pedagógico e 20 questões; falta auditoria final e integração funcional. M02 ainda não iniciado. |
| 3 — CONTRAN M22–M32 | Não iniciada | 34 referências históricas triadas; atos atuais precisam cotejo integral. |
| 4 — Lei nº 5.970/1973 M33 | Não iniciada | Fonte e conteúdo atual pendentes. |
| 5 — Auditoria integral | Não iniciada | Depende da produção e revisão por módulo. |
| 6 — Integração PRF/AMC | Não iniciada | Catálogo, reader, edital e progresso compartilhado pendentes. |
| 7 — Testes e prévia funcional | Não iniciada | Não há prévia funcional sem login neste PR. |
| 8 — Homologação | Não iniciada | PR permanece em rascunho; produção não foi alterada. |

## Commit e próxima ação

- Commit de base analisado: `8d3d3bbfdbce1c68b56640eb187c7f80848a8cb6`.
- Último commit de implementação conhecido antes deste registro: `44c08ae6cea2ba3e7c97758861cc25aa882c5729`; o commit desta atualização será registrado pelo GitHub no próprio histórico do PR.
- Próxima ação: fechar a revisão do inventário e dos anexos; auditar texto consolidado das normas sucessoras relacionadas ao M01; executar auditoria jurídica e pedagógica independente das 20 questões; integrar M01 ao reader, questões, catálogo e sincronização por ID canônico; executar testes de interface/progresso. Só depois do M01 validado, iniciar o M02.
- PR #425 segue em rascunho e não será publicado em produção sem autorização.
