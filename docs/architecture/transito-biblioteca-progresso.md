# Base Completa — relatório da Biblioteca Nacional de Legislação de Trânsito

Data de referência: 01/12/2026 (America/Fortaleza)  
PR: [#425 — Biblioteca compartilhada de Legislação de Trânsito](https://github.com/Diogooliveira-bot/central-de-estudos-2026/pull/425)  
Branch: `codex/biblioteca-legislacao-transito-prf`  
Estado: PR aberto/em rascunho; nenhuma publicação em produção.

## Status vigente — homologação dos 33 módulos (01/12/2026)

Esta atualização é a referência atual de aprovação e disponibilidade. As seções seguintes registram checkpoints históricos; status antigos nelas ficam superseded por esta consolidação e pelos lotes de revisão posteriores.

- **M01–M21:** homologados jurídica e pedagogicamente no conteúdo efetivamente ensinado, com cotejo de escopo no CTB compilado e conferência das normas regulamentares aplicáveis registradas por módulo. A revisão final do M14 também detalhou na Revisão Guiada as condutas, prazos e penalidades dos arts. 165-B a 165-D, em paridade com o Conteúdo Completo.
- **M22–M32:** permanecem aprovados e liberados; esta continuidade não reabriu nem alterou seus materiais.
- **M33:** homologado após cotejo da Lei nº 5.970/1973, CTB arts. 176, 178, 279 e 279-A, e da exceção expressa aos CPP arts. 6º, I, 64 e 169.
- O índice público e a prévia desta branch liberam os 33 módulos; a homologação só abrange o conteúdo e as fontes explicitamente registrados, não substitui acompanhamento de alterações normativas futuras.
- `cross-spawn` foi atualizado para 7.1.0 somente no lockfile, sem mudança de dependências diretas; o workflow de Segurança contínua e o CodeQL passaram.
- **Testes finais no commit de aplicação `1dcf533b9dc1c3bec5b3165894207f56f4e3b23c`:** suíte completa, verificador de conteúdo, regressões de autenticação/acesso, integração controlada, diagnóstico de navegador, cache e comparativo de responsividade/desempenho — todos aprovados.
- **Prévia Vercel de Preview:** READY para o commit de aplicação acima e aberta sem login em sessão de visitante. O leitor mostrou M01–M33 como disponíveis; M14 e M33 abriram com conteúdo. O visitante não grava progresso/anotações. A atualização deste relatório é somente documental.
- PR aberta/em rascunho; sem merge e sem publicação em produção. Sem produção de questões, Lei em Dia, imagens novas ou filtros externos; materiais AMC/GMF preservados.

## Marco desta sessão

Homologação final M01–M21 e M33, mantendo os 11 módulos M22–M32 já aprovados. Ajustado o ponto insuficiente sobre exames toxicológicos na Revisão Guiada do M14; fontes e projeção sincronizadas.

## Inventário legal

As métricas abaixo descrevem extração e estrutura do CTB; não são o índice de aprovação dos módulos. Para aprovação vigente, prevalece o bloco de status acima e o índice nativo.

Arquivo: `docs/architecture/transito-ctb-inventario-granular.json` (schema 3).

- 389 artigos continuam listados e distribuídos entre os módulos do CTB.
- 1.117 subdivisões extraídas estão registradas: 429 parágrafos, 604 incisos e 84 alíneas. Os indicadores foram recalculados a partir dos arrays.
- O art. 2º, parágrafo único, foi inserido no inventário granular com linha 22 da fonte oficial e hierarquia conferida.
- Hierarquia e situação textual validadas nos arts. 1º a 4º. Para os outros 385 artigos, o arquivo agora declara que a ordem da fonte foi extraída, mas a relação pai/filho permanece sem validação. Não se presume estrutura.
- O art. 1º, § 4º, está marcado como vetado. Situação por dispositivo nos outros artigos permanece pendente, sem presumir vigência.
- Os 126 rótulos do Anexo I estão em UTF-8 limpo. Conferência direta do texto oficial encontrou 126 verbetes: 125 definições vigentes e PATRULHAMENTO revogado. O glossário ainda não contém texto legal nas entradas: 0/126 definições integrais ou explicações didáticas aprovadas.
- A matriz de módulos é estrutural e não comprova cobertura integral do texto dos dispositivos. Anexo II ainda não foi inventariado sinal a sinal.
- Testes de leitura dos quatro arquivos legais consultados: inventário granular, matriz, planejamento e auditoria histórica das resoluções não contêm caractere U+FFFD.

## Resoluções históricas PRF 2021

- A auditoria existente tem 34 entradas individualizadas e se baseou na relação oficial da SENATRAN. Isso comprova triagem do índice, não cotejo integral das 34 normas, alterações e sucessoras.
- Auditoria integral dos atos: 0/34 concluídos. A sequência M22–M32 não pode ser aprovada antes da conferência textual de cada ato vigente.
- PR #424 permaneceu somente como fonte de leitura; não foi alterado nesta sessão. A lista de conteúdos AMC identificada anteriormente continua sendo um mapa de reaproveitamento possível, não material juridicamente migrado.

## Arquitetura e reaproveitamento

- O índice conserva 33 IDs canônicos para módulos.
- A compatibilidade real entre reader, banco de questões, catálogo, Edital Vertical e progresso entre PRF/AMC **não está implementada**. O índice descreve a meta; não comprova integração.
- O progresso do protótipo M01 usa chave canônica de capítulo em armazenamento local do navegador. Isso valida o comportamento apenas na prévia isolada; ainda não sincroniza conta do aluno nem integra progresso do Edital Vertical.
- Reaproveitamento AMC anteriormente identificado em temas como documentação/registro, habilitação, vidros, velocidade, álcool, estacionamento, MBFT, sinalização e conduta; conteúdo não foi copiado em lote.

## M01

Arquivos: `content/transito/transito-m01.json`, `content/transito/artes/m01-campo-de-incidencia.svg`, `content/transito/m01-preview.html`.

- Revisão Guiada: 3 capítulos; acrescentada explicação do veto do art. 1º, alcance do parágrafo único do art. 2º e distinções de agente/autoridade. O capítulo inicial contém uma arte didática SVG.
- Conteúdo Completo: 4 capítulos; foram acrescentadas relações entre os parágrafos do art. 1º, implicações do art. 2º e roteiro sistemático para resolver casos. Ainda precisa de aprofundamento substancial compatível com a PRF e cotejo completo dos dispositivos ensinados.
- Lei em Dia: 3 entradas com transcrição explicativa dos arts. 1º a 4º, status do § 4º vetado, redação histórica do art. 2º, fonte Planalto e conferência em 29/11/2026.
- Check Final da Revisão Guiada: 4 itens mantidos; a cobertura pedagógica precisa de auditoria final depois de completar o glossário.
- Questões: 10 de Revisão Guiada + 10 de Conteúdo Completo. Corrigidos ID inconsistente da questão RG 06, identificadores e capítulos canônicos; reescritas questões da revisão sobre competência e alcance subjetivo; ajustadas dificuldades superestimadas. Auditoria independente final: pendente; **20/20 conferidas internamente em segunda passagem; 0/20 com auditoria externa independente**.
- Artes: 1 SVG em produção, apenas referenciada pela Revisão Guiada; ainda não aprovada em visualização responsiva.
- Filtros Qconcursos: 0 validados e 0 inventados; continuam pendentes.
- Glossário Anexo I com 126 verbetes, textos legais integrais, explicações, busca, temas e comparações: pendente. Indexação nominal não é conclusão do glossário.

## Prévia isolada e limites de integração

- Criado `content/transito/m01-preview.html`: leitor isolado com modos RG, Conteúdo Completo, Lei em Dia e questões; navegação por capítulo; gravação de leitura por ID canônico no navegador; resposta comentada e aproveitamento calculado a partir das respostas da sessão; layout responsivo por CSS.
- A prévia não é o reader integrado da Central, não compartilha estado entre dispositivos/contas, e não altera o Edital Vertical.
- O mecanismo já existente `BC_PREVIEW_GUEST_TOKEN` foi configurado como segredo criptografado exclusivamente para Preview e restrito à branch deste PR. Ele só habilita sessão sintética de leitura, sem acesso a contas ou banco de alunos; Production não foi alterado.
- O deployment de preview para o commit `39af057430348b6f6860ab11c46ca6b69c6f97bc` ficou READY e a rota autorizada abriu diretamente sem login. A URL canônica exibida após o acesso não contém o token; o token deve ser compartilhado apenas no link seguro entregue ao responsável pelo projeto.
- Teste real na prévia: os modos abriram; a leitura de Conteúdo Completo foi salva em 1/4 (25%); ao trocar para Revisão Guiada, a marcação ficou separada (0/3), corrigindo o defeito de estado cruzado. Lei em Dia exibiu o texto integral dos arts. 1º a 4º e indicou o § 4º do art. 1º como vetado. A lista de questões e seus botões C/E renderizaram; o teste de interação de resposta na deployment atual ainda precisa de nova confirmação após o ajuste visual.
- A tela observada no navegador tinha largura desktop. A CSS contém breakpoints responsivos, mas viewport móvel/tablet real ainda não foi testado; portanto a responsividade não está aprovada.
- O deployment automático de branch é somente preview, não produção. Nenhuma publicação de produção ocorreu.

## Percentuais e denominadores

1. Cobertura estrutural do CTB: 389/389 artigos identificados e distribuídos (100% da lista extraída); 1.117/1.117 subdivisões listadas (100% da extração). Hierarquia validada: 2/389 artigos. Status jurídico por todos os dispositivos: pendente, exceto marcações explícitas parciais. Anexo I: 126/126 rótulos limpos/indexados; 0/126 definições completas aprovadas.
2. Cobertura PRF: 36/36 fontes programáticas mapeadas (CTB + Lei nº 5.970/1973 + 34 referências); mapeamento não equivale a cobertura de conteúdo. Auditoria textual das resoluções: 0/34 concluídas.
3. Produção pedagógica: M01 iniciado de 33; 3 capítulos RG, 4 completos, 3 entradas Lei em Dia, 4 checks e 20 questões produzidas. M01 aprovado: 0/1; módulos completos aprovados: 0/33.
4. Validação jurídica: arts. 1º a 4º e o texto do Anexo I usado no material de M01 consultados no Planalto, mas o cotejo definição por definição e todos os dispositivos ensinados não foram validados integralmente. Módulos aprovados: 0/33.
5. Integração técnica: IDs declarados no índice: 33/33; módulos realmente integrados ao reader/banco/Edital Vertical/progresso compartilhado da Central: 0/33.

## Testes e correções

- 15/15 verificações estruturais do JSON e vínculos passaram após os commits desta sessão: parse de JSON; 389 IDs únicos; parágrafo único do art. 2º presente na lista e árvore; ausência de U+FFFD; 124 rótulos; contagem dos capítulos e questões; unicidade de IDs; vínculo das questões com capítulos canônicos; referências no final dos capítulos; Lei em Dia presente; arte em RG e ausente do conteúdo completo.
- Testes reais de navegador: abertura da rota com sessão sintética sem login, navegação RG/Conteúdo Completo/Lei em Dia/Questões, salvamento de progresso local e separação do progresso por modo conferidos visualmente na deployment READY.
- Pendente: interação de resposta após o ajuste CSS mais recente; teste em viewport móvel/tablet; teste do reader e banco oficiais da Central, que ainda não estão integrados.
- Correções feitas: parágrafo único ausente; codificação dos rótulos; inferência de hierarquia não comprovada removida dos demais artigos; status do art. 1º, § 4º; IDs da RG 06 e capítulos alinhados ao índice; estado de leitura separado por modo; exibição integral dos artigos na Lei em Dia; estilo dos botões da lista de questões.
- Nenhum teste de produção foi executado; produção não foi alterada.

## Fases e retomada

| Fase | Situação verificável |
|---|---|
| 1 — Mapeamento e arquitetura compartilhada | Parcial: inventário corrigido em pontos, status/hierarquia completos pendentes; runtime compartilhado pendente. |
| 2 — CTB M01–M21 | M01 em produção e pendente de auditoria final; M02 ainda não iniciado porque M01 não foi validado. |
| 3 — Resoluções M22–M32 | Não iniciada; 34 referências triadas apenas no índice. |
| 4 — Lei nº 5.970/1973 M33 | Não iniciada. |
| 5 — Auditoria integral | Não iniciada. |
| 6 — Integração PRF/AMC | Não iniciada no runtime. |
| 7 — Testes e prévia | HTML isolado criado; deployment READY e inspecionada no navegador; testes móveis e integração runtime pendentes. |
| 8 — Homologação | Não iniciada. PR permanece draft; sem produção. |

## Commits desta sessão

- `5e9cd884bfedb7391da0c2ea5a92b40600ae0420` — parágrafo único e estrutura/status iniciais.
- `92e10fdbd7bebfcbb44d78fef781a6f2da2c01eb` — correção dos rótulos Anexo I.
- `4a6d2c4b237ccc1b69215a9564c7f7e2b33d2121` — revisão inicial de conteúdo M01 e questões.
- `69d95c80f171f43db26cece2a7b398a81d14bf26` — capítulos com IDs canônicos.
- `e0dda2e8078a7478a8395a98810f4b3b558a666a` — arte RG.
- `89135b0bc35dc4d773848c5663151f1dc5c5b3c9` — arte inserida somente na RG.
- `e3793fc09ce008af75ece929c11bd3961bc0a9cc` — prévia funcional isolada criada.
- `aeaba26ace0209ad4d764199914659eab932732a` — remoção das hierarquias não verificadas e atualização de limitações.
- `8d40657fd40` — Lei em Dia atualizada com o texto integral dos arts. 1º a 4º.
- `39af057430348b6f6860ab11c46ca6b69c6f97bc` — progresso local separado por modo e estilo dos botões de questão.
- Commit da atualização de progresso imediatamente anterior: `d648eae8b2cae30dd349381d8ee421a3e721b296`.

## Próxima ação

Concluir o glossário com definições integrais e explicações por tema; aprofundar o Conteúdo Completo e a seção Lei em Dia; fazer auditoria externa das 20 questões. Em seguida implementar reader, banco, navegação, progresso compartilhado e entrada de disciplina na Central real, sem substituir dados AMC. M01 segue reprovado e M02 não iniciado.

Último commit validado de conteúdo: `39af057430348b6f6860ab11c46ca6b69c6f97bc`.  
Último commit de conteúdo/funcionalidade validado: `39af057430348b6f6860ab11c46ca6b69c6f97bc`. O commit `d648eae8b2cae30dd349381d8ee421a3e721b296` registra este relatório de progresso.


## Atualização de execução — 30/11/2026

- Inventário: 389 artigos; 1.117 subdivisões (429 parágrafos, 604 incisos, 84 alíneas); 126 verbetes no Anexo I. Os indicadores conferidos por leitura programática dos arrays correspondem aos totais declarados. Arts. 1º a 4º cotejados no Planalto; demais artigos seguem auditoria progressiva por módulo.
- M01: 3 capítulos RG, 4 capítulos completos, 3 entradas Lei em Dia, 4 checks; 20 questões (10 RG + 10 completas). A RG foi complementada sobre o art. 1º, § 5º e as distinções parada/interrupção/estacionamento, passagem/ultrapassagem e categorias de agente. O conteúdo completo e as 3 entradas Lei em Dia ainda carecem de auditoria final após completar o glossário.
- Questões RG: reconstruídas com 5 gabaritos certos e 5 errados; IDs canônicos, fundamentos e segunda passagem interna registrados. Questões completas foram conferidas individualmente em segunda passagem. Auditor independente externo: pendente; não se declara aprovação final.
- Testes reais executados via leitura dos arquivos do branch: 13/13 verificações estruturais passaram (parse JSON, totais, contagem recalculada, equilíbrio do gabarito, IDs únicos, vínculo de capítulos, referências jurídicas e estados de auditoria). Não são testes de interface ou banco.
- Leitor real, navegação integrada, resolução com persistência real, sincronização entre editais/alunos e preview integrado: não implementados/testados nesta atualização. Filtros Qconcursos: 0 validados, mantidos indisponíveis. Sem teste mobile/tablet nesta atualização.
- Commits desta execução: `2deaf450a506501e2eb2b37513cf7c07b833c18c` (inventário) e `842c187de160829001064f0db11332ebae0e4ce5`, `6500cf07f2b25e5a460f2f2e9d0eda8968d13b1f` (questões e registro de segunda passagem). Nenhum deploy de produção.
- Percentuais: extração estrutural de artigos 389/389 (100%); subdivisões registradas 1.117/1.117 (100%), sem significar validação jurídica geral. Edital PRF mapeado no índice 36/36 fontes estruturais (100%), sem equivaler a conteúdo validado. Produção pedagógica: M01 parcial, 0/33 módulos aprovados (0%). Validação jurídica M01: arts. 1º–4º cotejados; glossário completo 0/126 (0%), M01 não aprovado. Integração técnica 0/33 (0%).

Último commit validado nesta atualização: `6500cf07f2b25e5a460f2f2e9d0eda8968d13b1f`.


## Retomada e evidências — execução corretiva nº 4 (30/11/2026)

O estado abaixo substitui os apontamentos anteriores sobre o glossário. As 20 questões existentes foram preservadas, não alteradas nesta sessão e **não estão aprovadas**.

### Glossário do Anexo I

- Fonte canônica: `content/transito/transito-anexo-i-glossario.json`.
- Tratamento concluído: 126/126 entradas. Cada registro contém ID permanente, nome, explicação simples, grupo temático, situação, fonte oficial, módulos/capítulos relacionados e estado de revisão. Os 125 verbetes vigentes têm texto legal; PATRULHAMENTO está separado como revogado, sem definição vigente. Foram incluídas referências históricas e grupos de comparação.
- Lotes: 1–25, 26–50, 51–75, 76–100 e 101–126, todos marcados como revisados no catálogo.
- Busca: `ui/transito-glossary-search.js`; busca sem acentos e por termos, filtro por tema e situação, e marcação própria para revogados.
- Verificações reproduzidas nesta sessão: JSON parseável; 126 nomes sem duplicação; 125 vigentes + 1 revogado; campos requeridos presentes; texto legal em todos os vigentes; histórico no revogado; testes da busca para consulta sem acento, consulta AND, filtro temático, filtro de situação e nenhum resultado. Passaram após corrigir as expectativas dos testes.
- Limite: o componente de busca ainda não está carregado pelo runtime central. A conclusão do artefato canônico não equivale à integração na aplicação.
- Commits do glossário e pesquisa: `2ebaaabb5a926c12b5d3df31a81b2f3446ef8cb3`, `7c51f027ced7d0b4bb21738d080d8228bb9f361d`, `9dc6d69d5973070d3435dc69dbe8f673f3464a98`, `9a09e6e94ebdf83e1c4acfb6fe7d4834ba725139`, `40781ce72416c18a3ba4d29cdb1320063c5d9395`, `6627c2d60dc25a9e812430fa48f38b0819cb26c0`, `ca51a12af3e57c1b81edd4d4b5df5a44db509bae`, `6bb9c480dd12a7f8a6831abaf8c132abb3f9d4b4`.

### Estado do M01 e integração

- Conteúdo M01: 3 capítulos de Revisão Guiada, 4 de Conteúdo Completo, 3 registros de Lei em Dia, check final e 20 questões existentes. A quantidade não atesta profundidade nem aprovação. O conteúdo e as referências de cada capítulo ainda requerem auditoria final; não houve alteração das questões nesta sessão.
- Central: a inspeção do runtime encontrou disciplinas e carregamento sob demanda apenas para CF, Penal, CPC, CPP, Civil e Administrativo. Trânsito ainda não tem curso na lista estática, grupo do carregador, IDs no gerador de progresso nem leitor integrado. Portanto o M01 segue **não integrado e reprovado para homologação**.
- Compartilhamento entre editais, persistência autenticada, isolamento de alunos, leitor responsivo, compatibilidade com outras disciplinas e prévia integrada: não testados, pois o caminho do M01 ainda não está conectado ao runtime.
- Dispositivo de preview sem login: não forneço URL antiga de HTML isolado como prévia integrada; nenhuma prévia integrada foi validada nesta execução. Produção permanece inalterada.
- M02: não iniciado; aguarda aprovação jurídica, pedagógica e funcional do M01.
- Filtros Qconcursos: não validados, permanecem indisponíveis. Questões internas suspensas por instrução do usuário.
- Percentuais honestos: inventário estrutural CTB 389/389 artigos e 1.117/1.117 subdivisões registrados; glossário 126/126 tratado; cobertura pedagógica M01 parcial e 0/33 módulos aprovados; validação jurídica integral dos dispositivos ensinados ainda pendente; integração técnica 0/33.

### Próxima ação

Auditar e completar o conteúdo e as referências do M01, depois integrar o módulo e o glossário ao carregamento/leitor real da Central, sem tocar nos materiais ou progresso da AMC. Só então testar os dispositivos e aprovar ou registrar falhas. Não iniciar M02 enquanto essas validações não passarem.



## Atualização de execução — 29/11/2026 (escopo definitivo)

Esta seção substitui os estados anteriores que descreviam o leitor e a integração como inexistentes. O escopo vigente limita a produção pedagógica à Revisão Guiada e ao Conteúdo Completo; Lei em Dia e questões permanecem fora do payload público e são exibidas como “Em produção”. Nenhum deploy em produção foi feito.

### Lote 1 — estado verificável

- **M01:** preservado e conectado ao leitor nativo. A projeção pública contém 3 capítulos de Revisão Guiada, 4 de Conteúdo Completo e Check Final com 4 itens. As 20 questões e os registros de Lei em Dia continuam preservados somente no arquivo-fonte e não são incluídos no leitor.
- **M02–M05:** conteúdo inicial produzido para cada módulo, com 3 capítulos de Revisão Guiada e 3 de Conteúdo Completo por módulo (12+12 capítulos). Foram criadas projeções separadas sem payload de questões ou Lei em Dia. Permanecem **em preparação**, aguardando revisão jurídica/pedagógica integral antes de aparecerem como disponíveis.
- **M05:** conferência oficial do art. 67-C detectou redação incorreta sobre períodos de direção; o texto foi corrigido conforme CTB compilado. O conteúdo também diferencia intervalos para carga e passageiros e registra a decisão na ADI 5.322. Revisão jurídica integral do módulo ainda pendente.
- **Catálogo:** 33 IDs canônicos preservados; M02–M05 receberam títulos de capítulo no índice, ainda marcados como “Em preparação”.
- **Glossário:** 126 verbetes preservados. Interface já declara 20 grupos com rótulos, filtros de vigência, comparação entre conceitos e links para o M01; o conteúdo legal dos verbetes foi mantido.
- **Arquitetura:** leitor generalizado para buscar projeção por módulo, mantendo progresso por conta + ID canônico + modo (Revisão/Completo). O gerador de projeções foi ampliado para M01–M33 e permite construir payload pedagógico sem Lei em Dia ou questões.
- **AMC:** nenhum arquivo de conteúdo da AMC foi alterado nesta execução.

### Verificações desta sessão

- Sintaxe JavaScript do leitor nativo: passou (new Function).
- JSON do índice, módulos M02–M05 e projeções M01–M05: parseado sem erros.
- Projeções M01–M05: todas têm arrays de Revisão Guiada e Conteúdo Completo; nenhuma contém perguntas internas ou Lei em Dia.
- Catálogo: 33 módulos; M01 é o único marcado disponível; M02–M05 permanecem em preparação.
- Contagem confirmada: M01 3/4 capítulos; M02–M05 cada um 3/3.
- Teste visual em navegador, responsividade real e persistência ponta a ponta: **pendentes**. A implantação Preview da Vercel foi bloqueada pelo limite diário de 100 implantações (HTTP 402; janela indicada de 24 h). O URL antigo não corresponde ao head atual e não é apresentado como prévia válida.
- Sem URL de prévia funcional disponível nesta sessão. Produção permanece inalterada.

### Percentuais desta execução

- Inventário estrutural do CTB: 389/389 artigos e 1.117/1.117 subdivisões registrados (não equivale à cobertura pedagógica).
- Glossário: 126/126 entradas preservadas e estruturadas.
- Módulos com algum conteúdo pedagógico no lote 1: 5/5 (M01 anterior + rascunhos M02–M05); módulos aprovados integralmente: 0/33 nesta sessão.
- Cobertura pedagógica comprovada por capítulos produzidos: M01 3 RG + 4 CC; M02–M05 12 RG + 12 CC. Estes números não significam auditoria jurídica integral ou disponibilidade ao aluno.
- Homologação integrada em browser: pendente.

### Próxima ação

Completar a revisão jurídica e pedagógica do lote 1, validar M02–M05 no leitor integrado quando estiver disponível uma implantação Preview, então avançar ao lote 2 (M06–M10). Não produzir artes, Lei em Dia ou questões; não alterar conteúdos AMC nem publicar em produção.


## Execução pedagógica corretiva — 30/11/2026

- **Lote atual:** 2 (M06–M10). Os módulos M02–M10 têm conteúdo de trabalho, mas continuam em preparação. M01 segue sem aprovação final.
- **Revisão Guiada / Conteúdo Completo:** M02 5/5 capítulos; M03 4/4; M04 6/6; M05 4/4; M06 3/4; M07 5/6; M08 4/4; M09 4/4; M10 4/5. Totais do M02–M10: 39 capítulos RG e 42 CC. M01 existente: 3 RG e 4 CC. Não contar esses números como aprovação jurídica integral.
- **Correções pedagógicas:** aprofundados CC M02–M05 para não reproduzir RG acrescida de parágrafo genérico; checks ligados ao conteúdo ensinado; M03 RG agora ensina a conversão à direita em vermelho quando sinalizada (art. 44-A); M07 RG reescrita em linguagem de primeiro contato e HTML de parágrafos aninhados corrigido; checks M08–M10 cotejados com a explicação RG e complementados quando faltava informação.
- **Escopo legal dos novos módulos:** M06 arts. 68–73; M07 arts. 74–95; M08 arts. 96–117; M09 arts. 120–129-B; M10 arts. 130–139-B. Cobertura foi distribuída em capítulos CC, sem aprovação integral artigo a artigo.
- **Atualização de M10:** adicionada referência oficial ao Ato Declaratório nº 96/2026 sobre encerramento da MP nº 1.360 em 15/09/2026; a consequência para redação temporal do art. 139-A permanece marcada para revisão jurídica antes de liberar o módulo. Consulta oficial da página do Congresso indicou ausência de decreto legislativo até 14/11/2026.
- **Índice:** capítulos RG de M02–M10 listados para navegação, todos permanecem em preparação/rascunho. O campo do próprio índice registra que a metadata ainda não está conectada ao leitor oficial e progresso compartilhado como não implementado; portanto não declarar integração de runtime concluída.
- **Funcionalidades suspensas:** não foram produzidas questões, filtros, artes ou Lei em Dia. Os dados prévios e o glossário não foram alterados. Nenhum arquivo AMC foi modificado.
- **Testes executados nesta sessão:** JSON parse e vínculo de capítulos para os nove módulos; verificações de projeção ainda pendentes. Não houve deployment, preview atual, browser, testes responsivos, banco autenticado ou runtime integrado. Nenhuma publicação de produção.
- **Commits de conteúdo/estrutura nesta sessão:** 88998886bd62e555e06243ea684263929ae4f8b3, d64fdf94b0d3541dc52e9418146f25eb9a2756f0, a749defb8d7842a4a00fea9e51a3f9a0dc26ecd5, 205ca856dc1257a0274a15e5cc30d7ec9e558262, 1ed9c2447e7c10a6453a4ce1690e9808531ff9dc, 08c7413c24398f78514159909cae82be11a95639, e1a013ce19e21f67b88ecbf777de5e38c2bd53e4, c256d71e2b069be9112edc76cb7dd2e540f8568d, ec361a0221c7f970cf78de93fb95fb60b0d7c27c, 4e37211a0f01c34967db698523283f546965769e, d35b088e82363eda860999124c339e4635e3e31e, a16d2d4e19ea915449155402b1ab56601a999993, d9d3df489619a9e7f994e95c376b55737a9bba97, f046a4b6b0bdac49a00445fc50f270d9db7ffa30, 64c6304e6353ee1c07518725ad6770f364b37345, 22006faf13129a81cb184e957057927081316055, 2d3915a267c931d1232ce1f2d467dd5db0b853f1, b14fb222b0b48f1f80c187a82fa6ea32d3e86136, ddd055ebdb5bb2f421734b683150812b92502c45, cae440e2130386319bc6f42fd7b34b4c763c2904, 4bec74c7c167ed70d93244ace9868a58e775d438, f1e18c522903a4f95ead28e83bb784ad9bab0c2c, c44149e882cd0a40ca0e967b0a2f8c9c6e7024f5, 9f0564b76c87edd06d8b7d2240a7aca8ace92165, d2d95f2e359d59d6e9af5b510f6ee0168c8035d7, 327fff83fc311bac1f543c703434657dce7c2b40 plus the native-index and progress commits from this update.
- **Próxima ação:** executar verificações estruturais complementares, revisar juridicamente por artigo os módulos M06–M10 e continuar conteúdo do M11. Manter M02–M10 indisponíveis até aprovação; não interromper produção por cota Vercel.


### Verificação de fechamento da sessão — 30/11/2026

- Reexecutada auditoria estrutural dos M01–M10: 10/10 JSONs e projeções analisados; capítulos RG/CC presentes, referências por capítulo presentes, checks encontrados (M01 usa o campo legado reviewCheckItems), HTML de parágrafos balanceado e projeções RG/CC sincronizadas. Resultado: 10/10 aprovados nos critérios estruturais.
- Contagem efetiva M01–M10: 41 capítulos RG e 46 capítulos CC; 53 itens de Check Final. M02–M10: 39 RG, 42 CC e 49 checks; estes são materiais em preparação, não aprovação jurídica final.
- Índice parseado com 33 módulos; capítulos M02–M10 registrados. Todos continuam em preparação. O índice ainda declara leitor oficial e progresso compartilhado não implementados; teste de runtime/browser não executado.
- Falha estrutural detectada e corrigida: parágrafos HTML aninhados na Revisão Guiada do M02 e do M05; projeções atualizadas. Questão do Check M08 reformulada para corresponder ao que a RG ensina; M10 explica explicitamente que uma infração gravíssima ainda satisfaz o limite, duas ou mais não.
- Conferência de fonte oficial: CTB compilado no Planalto para arts. 96–139-B; Ato Declaratório nº 96/2026 e página do Congresso para término da MP 1.360/2026. Sem extrapolar esse cotejo parcial para aprovação integral dos módulos.
- Commits relevantes de correção/teste: ab691d130169aab8dd9ac56a0b4ff5f7abee9f91, 3af744683ef25ca683145d04485aa44b0a81d5ef, 7ce55f8f87e7d97477f7025244ca00c10d161a45, 5f48ebe4d083e0d90ec9d03a5846dc8f055e65f9, db49a9d9437bebf7a577f3b6ff86a4e9c121e165, e007821f2157aeb500096cd08a8038225f0eb40a, 0d2fd968a3eb056f28ca668cb3e37268cd5ea414, d850a40118c492caa1175d0ebe3bb99d978cd673.
- Pendências ao encerrar: revisão jurídica integral artigo a artigo M01–M10; revisão pedagógica final após essa conferência; testes visuais na Central e viewports; conexão do reader/progresso autenticado; homologação preview. Nada foi implantado em produção.

**Próxima ação:** continuar a auditoria integral dos dispositivos de M06–M10 e, com as falhas corrigidas, iniciar produção do M11; não liberar rascunhos ao aluno.


## Continuidade — sessão de 30/11/2026

- Corrigidos os conteúdos M02, M03, M04, M08, M09 e M10: art. 7º-A e competências; escopo M03/M04 alinhado ao inventário; arts. 114–119 incluídos; situação temporal do art. 139-A atualizada após perda de eficácia da MP nº 1.360/2026.
- Lote 3 produzido: M11–M15, com Revisão Guiada, Conteúdo Completo e Check Final. Foram acrescentados arts. 147-A e 148-A ao escopo pedagógico do M11; art. 162, IV vetado e VII vigente foi corrigido no M14.
- Lote 4 iniciado e conteúdo produzido: M16–M21, nas três modalidades autorizadas. Foram completados os escopos com sufixos (242-A, 289-A/290-A, 310-A, 326-A/B/C e 338-A) diretamente do inventário.
- As 33 entradas do índice permanecem em preparação, exceto status preexistente; nenhum módulo M11–M21 foi declarado aprovado. Conteúdo de questões internas, Lei em Dia, artes e filtros externos não foi criado nesta etapa.
- Atualizada a navegação canônica dos capítulos M02–M21. A integração continua sendo metadado: o índice ainda declara que não está conectado ao leitor de produção e que a persistência compartilhada não foi implementada.
- Não houve deployment nem publicação.

### Contagem desta sessão (arquivos fonte canônicos)

| Módulos | Revisão Guiada | Conteúdo Completo | Checks |
|---|---:|---:|---:|
| M11–M15 | 19 capítulos | 19 capítulos | 24 itens de Check |
| M16–M21 | 18 capítulos | 18 capítulos | 29 itens de Check |

**Testes realizados:** parse JSON de arquivos criados/atualizados; conferência de distribuição de IDs contra inventário; sincronização fonte/projeção; presença de referências por capítulo e Check Final. Testes de interface, responsividade e runtime não executados.

**Pendências reais:** auditoria jurídica individual por dispositivo ainda necessária em M02–M21; auditoria pedagógica detalhada e correções subsequentes; integração do índice/leitor/progresso na Central; homologação visual quando Vercel estiver disponível.

### Verificação final da sessão

- Escopo dos módulos M02–M21 comparado automaticamente aos IDs de artigos do inventário: **20/20 correspondentes**.
- Conteúdo canônico e projeção comparados em Revisão Guiada, Conteúdo Completo, Check e escopo: **20/20 sincronizados**.
- Estrutura JSON, referências por capítulo, IDs de capítulos únicos dentro de cada modalidade e contagem de tags HTML básicas: **0 falhas estruturais**.
- Ajustes jurídicos feitos após a primeira verificação: arts. 201–205 do M12 corrigidos (cruzamento ferroviário está no art. 212); arts. 289-A/290-A e 319-A/320-A/338-A especificados; art. 320 do M21 atualizado conforme Lei nº 15.153/2025, sem reproduzir percentuais históricos como regra vigente.
- A validação acima é estrutural e de alinhamento de escopo. Não equivale à aprovação jurídica integral de cada dispositivo nem a testes de execução da Central.
- Check items desta etapa: M11–M15 = **24**; M16–M21 = **29**. IDs/capítulos permanecem reutilizáveis entre concursos.



## Continuidade — lotes 5 e 6 e início da auditoria geral (30/11/2026)

- PR #425 / branch `codex/biblioteca-legislacao-transito-prf`; sem deployment e sem publicação em produção.
- Produzidos M22–M33 no formato autorizado: Revisão Guiada, Conteúdo Completo e Check Final. Cada módulo tem 3 capítulos; total: **36 capítulos RG, 36 capítulos CC e 36 itens de Check Final**. Os 12 módulos permanecem `in_preparation`.
- Criadas as projeções `*-study-content.json` para os 12 módulos; cada par canônico/projeção foi comparado e está idêntico.
- Índice canônico atualizado com 36 capítulos de navegação para M22–M33. Lei em Dia, questões internas e externas e filtros constam como “Em produção”; nenhum desses conteúdos foi criado ou liberado.
- Matriz histórica registrou individualmente as **34 resoluções CONTRAN de referência da PRF 2021**, com assunto, situação/sucessor, e referência ao catálogo oficial. A pesquisa corrigiu, entre outros, a sucessão Res. 24/98 → 968/22 (desde 01/01/2025); Res. 740/18 → 870/21 → 1.004/23; Res. 806/20 → 871/21 → 980/22; e Res. 623/16 → 1.025/26. A Res. 809/20 foi substituída pela 1.027/26; a Res. 432/13 pela 1.031/26, com vigências distintas para artigos e atualização do anexo MBFT.
- A triagem individual e o registro de sucessores não equivalem ao cotejo integral de todos os textos, anexos e regras de transição. A validação final das 34 cadeias, anexos técnicos e datas de produção de efeitos permanece pendente; não aprovar módulos CONTRAN até fechar essa conferência.
- Início da auditoria geral: M20 ampliado com quadro de penas/requisitos dos arts. 291–312, parâmetros de alcoolemia e precedentes STF Tema 907/STJ Súmula 575; M21 aprofundado (arts. 313–341, art. 320 atualizado pela Lei 15.153/2025, leilão e regras vetadas/revogadas). Foi removido o texto genérico e a referência repetida do M21. M31/M33 corrigidos à luz do texto oficial da Lei 5.970/1973 e CPP, art. 6º, I; M33 agora descreve a hipótese legal e o boletim sem atribuir à lei exigência que ela não contém.
- As pendências registradas para a auditoria final permanecem: (a) retirar qualquer anotação de dúvida jurídica em conteúdo pedagógico; (b) individualizar, com classificação, valor/multiplicador, penalidade e medida administrativa, os tipos dos arts. 184–220, 181–183, 162–180, 221–233 e 161/234–255, em M12–M16; (c) revisão completa de jurisprudência/requisitos/penas de M20 apesar do aprofundamento inicial; (d) conferência dispositivo por dispositivo e eliminação de texto genérico/referências duplicadas em M01–M33. Não se declara auditoria jurídica integral concluída.
- Verificação estrutural executada em M20–M21 e M22–M33: parse JSON, igualdade canônico/projeção, referências por capítulo, existência de Check, estado `in_preparation`, ausência de campos de questões/Lei em Dia/artes/filtros e alinhamento dos 36 capítulos no índice. Resultado: **zero falhas estruturais**; a matriz contém 34 linhas históricas para M22–M31.

### Retomada — integração da prévia privada (30/11/2026)

- PR #425 atualizado na mesma branch com merge de `main` e resolução dos conflitos em `central-v119.html` e `ui/exam-verticalized-v1.js`; o lado de `main` foi preservado para AMC/GMF. PR continua em rascunho; nenhuma publicação em produção.
- Revisão específica do M31 expandiu RG e CC sobre Lei nº 5.970/1973, CTB e Resoluções CONTRAN nº 810/2020 e 851/2021. O M31 permanece `in_preparation`; isso não substitui a auditoria restante dos atos e anexos.
- Prévia privada do visitante agora tem entrada de navegação para abrir a biblioteca e permite percorrer os 33 módulos, identificando conteúdo ainda não aprovado como “Prévia privada”. Essa regra depende exclusivamente do sinal de visitante de Preview e não altera o acesso em produção.
- O Edital Vertical da PRF foi conferido no navegador: os 41 tópicos de trânsito permanecem “Em preparação”, sem alegação de cobertura concluída. A entrada da biblioteca permite revisar RG/CC fora desse checklist histórico.
- M33 concluído nesta retomada: os arts. 1º, parágrafo único, e 2º da Lei nº 5.970/1973 foram cotejados integralmente com o texto oficial; a Revisão Guiada foi simplificada e os requisitos legais foram separados das recomendações operacionais. O CPP, art. 6º, I, é explicado sem converter a exceção da Lei 5.970 em autorização geral. Status global continua `in_preparation` até homologação do conjunto.
- Commits informados para recuperação (`883209f` e `5307a6f`) não estão disponíveis como objetos Git no checkout nem foram localizados na história alcançada; recuperação de mudanças exclusivas desses objetos não pode ser afirmada.
- Verificações feitas nesta retomada: `npm run verificar` OK; `npm run security:static` OK; testes direcionados PRF 15/15, Concursos 25/25 e GMF 31/31. Suíte geral `npm test`: 602 testes, 601 aprovados, 0 falhas, 1 ignorado. O teste separado `gmf-standard-browser.mjs` não iniciou por ausência do Chromium local do Playwright; a interface foi conferida no deploy Vercel de Preview.
- A confirmação de acesso sem login foi feita no navegador: modo “Visitante de teste” e “MODO DE TESTES”; APIs de escrita/dados continuam bloqueadas pelos testes existentes. O deploy atualizado após a inclusão do atalho ainda requer READY e conferência final de M31 pela interface.
- Pendências não encerradas: auditoria jurídica e pedagógica integral M01–M21; cotejo integral das normas e anexos M22–M32; homologação da nova entrada da biblioteca no próximo deploy. Nenhum módulo foi aprovado nesta retomada.
- Não executados testes de interface, dispositivos móveis, persistência, cache, integração do reader ou Edital Vertical. O índice continua declarando a integração de runtime como não implementada. Não houve prévia funcional nem deployment.
- Materiais AMC preservados; não foram modificados.

**Último commit validado antes desta atualização de progresso:** `e3cd6a949814e0dd0a5fc4b4237ee07ce181d991` (head do PR consultado em 30/11/2026). Esta atualização gera novo commit subsequente no mesmo branch.

**Próxima ação:** continuar a auditoria geral pelos itens pendentes, começando pela individualização jurídica e pedagógica de M12–M16; depois concluir revisão de M01–M21 e cotejar, em fonte oficial, o texto integral/anexos/vigências das 34 resoluções. Fazer homologação visual somente quando o serviço estiver disponível; não publicar em produção.


## Consolidação final — início da auditoria (30/11/2026)

- Reconfirmado: PR #425 está aberta/em rascunho e o GitHub informa `mergeable: false`. Comparação com `main`: branch atrás por 1 commit; esse commit inclui arquivos recentes de AMC/GMF, alterações em `central-v119.html`, banco offline, Edital Vertical e funcionalidades de questões. A comparação também mostra conflito no arquivo central modificado pela PR. **Não sincronizei nem sobrescrevi arquivos**, pois não há checkout Git local nesta sessão para mesclagem/testes de conflitos; precisa importar o commit de `main` preservando os dois lados e executar suíte antes de atualizar PR.
- Correções concretas nesta sessão: M22 agora separa Res. 24/1998 (critério de identificação VIN, sucedido pela 968/2022 desde 01/01/2025) de placas (Res. 969/2022). M26 agora distingue a Res. 943/2022 (mototáxi/motofrete em motocicletas/motonetas) da Res. 955/2022 (carga/bicicletas na parte externa de automóveis, caminhonetes, camionetas e utilitários); 955 não é fonte para requisitos de motofrete.
- Revalidados parse JSON e igualdade entre conteúdo canônico e projeção para M22/M26; ambos continuam `in_preparation`, com 3 capítulos em cada modo e checks presentes. Ainda não são módulos aprovados.
- Não executados build, testes de browser, segurança, cache, persistência, responsividade, leitor ou Edital Vertical. Integração e homologação continuam pendentes.
- Auditoria integral solicitada de M01–M33 e revisão técnica continuam em execução; não declarar dispositivos ou resoluções integralmente auditados apenas pela correção de escopo acima.

## Retomada de produção pedagógica — 30/11/2026

- PR #425 e branch `codex/biblioteca-legislacao-transito-prf`; nenhuma publicação ou implantação foi realizada.
- Tabelas individualizadas de infrações verificadas e atualizadas: M12 (74 linhas de dispositivo/enquadramento), M14 (34), M15 (56) e M16 (61). Linhas incluem dispositivos revogados/vetados identificados como históricos, sem tratá-los como regra vigente. No M15, arts. 231, V e X foram corrigidos para explicitar cálculo por bloco de 200 kg ou fração e faixas de natureza, valores e pontuação; valores conferidos no CTB oficial e MBFT/SENATRAN.
- M20 aprofundado: quadros dos arts. 291–301 e individualização dos tipos e penas dos arts. 302–312-B; diferenciados perigo concreto/abstrato, dolo/culpa, requisitos, majorantes e jurisprudência do STF (Tema 907) e STJ (Súmula 575). Corrigida a leitura do art. 312-B: afastamento do requisito do art. 44, I, do CP nos dois tipos ali indicados, sem dispensar os demais requisitos da substituição.
- M21 ampliado com quadro dispositivo a dispositivo dos arts. 313–341, separando regras vigentes, transitórias exauridas, revogação e veto. Conferência no CTB compilado do Planalto corrigiu a classificação dos arts. 331–334, 337–339 e detalhou §§ 11–18 do art. 328, art. 330 e os indicadores do Pnatrans.
- M33 ampliado na Revisão Guiada, com sequência de decisão, exemplo de via bloqueada/desobstruída e limites da autorização da Lei nº 5.970/1973. Referências oficiais preservadas.
- A limpeza pedagógica removeu 19 fragmentos genéricos repetidos de capítulos M11–M15. Nenhum conteúdo de questões, Lei em Dia, artes ou filtros foi produzido ou alterado; campos existentes protegidos foram comparados com o head anterior.
- Projeções atualizadas para os módulos-fonte alterados. Corrigido no gerador um sufixo literal `\\n` que tornava inválidos os JSONs gerados.
- Validação executada: 33 fontes e 33 projeções parseadas; 33/33 pares sincronizados; 225 linhas nas tabelas M12/M14/M15/M16; totais estruturais do inventário ainda 389 artigos/1.117 subdivisões; questões, Lei em Dia e filtros inalterados; `git diff --check` sem erros.
- Limite jurídico: os textos do CTB consultados e os enquadramentos enumerados acima foram cotejados com fonte oficial, mas a auditoria integral de todos os artigos/parágrafos/incisos/alíneas de M01–M21 não está concluída. O inventário permanece como fonte de cobertura estrutural, não certificação global; módulos e dispositivos não explicitamente conferidos continuam pendentes. Não se declara nenhum módulo aprovado nesta retomada.
- CONTRAN: foram mantidos os aprofundamentos pedagógicos já adicionados a M22–M30 e M32, mas as cadeias históricas, textos integrais e anexos técnicos de M22–M32 ainda exigem cotejo oficial módulo a módulo. M31 não recebeu alteração de conteúdo nesta retomada.
- Cópia de segurança do worktree anterior preservada em `pr425-backups` antes desta retomada. O worktree recuperado estava na base remota `745fea6`; dois commits exclusivamente locais da sessão anterior (`883209f` e `5307a6f`) não estavam presentes no armazenamento recuperado. Os materiais de AMC permanecem no worktree original sem edição. Cópia recuperável da branch validada com `git bundle verify` após o commit desta retomada; sidecar SHA-256 criado. O branch remoto foi atualizado pelo conector GitHub, pois o push HTTPS local não tinha credenciais. PR permanece aberta, em rascunho, sem merge ou publicação em produção.

**Próxima ação:** continuar a auditoria jurídica M01–M21 pelos dispositivos ainda marcados como pendentes no inventário; depois cotejar integralmente as resoluções e anexos de M22–M32 e concluir a revisão de M33. Não aprovar nem publicar módulo sem conferência integral do conteúdo ensinado.


## Retomada — integração de main e lote M31 (30/11/2026)

- Recuperado o branch remoto exato `53dee122e4542bf28f2d5d17c2fa3dab7b30c56c` e preservado bundle verificável antes da integração. Um segundo bundle foi criado antes do merge.
- Integrado `main` (`a43659c6d4d4123bc69ce3c22ff095624b4e1642`, AMC Fortaleza #424). Os únicos conflitos foram `central-v119.html` e `ui/exam-verticalized-v1.js`. A resolução manteve scripts/dados/tests de AMC e GMF de `main`, além dos grupos de carregamento, IDs canônicos e leitura de progresso de Trânsito do branch PRF. O cache do manifesto offline foi alinhado aos mesmos arquivos versionados da abertura.
- Execução solicitada sobre os commits técnicos `883209f` e `5307a6f`: ambos não existem como objetos no checkout/histórico remoto recuperado (`git cat-file`/GitHub retornaram commit inexistente); não há alterações desses SHAs recuperáveis para reaplicar. Não foram inferidas mudanças técnicas a partir dos nomes.
- **M31:** substituídos os textos genéricos somente em `review` e `complete`, sem criar ou modificar check, questão, Lei em Dia, arte ou filtro. Cotejados CTB compilado, Lei nº 5.970/1973, CPP art. 6º, I, Resolução CONTRAN nº 810/2020 e alteração nº 851/2021. O texto agora distingue os arts. 176/177/178, a hipótese estrita da Lei nº 5.970, os anexos e critérios de dano, efeitos de restrição, regularização de dano médio, reenquadramento de dano grande, transferência e baixa.
- Projeções de estudo reconstruídas pelo gerador canônico; somente M31 mudou em relação ao conteúdo-fonte. Os 33 módulos permanecem em preparação; esta revisão de M31 não aprova todo o módulo CONTRAN nem substitui auditoria técnica integral dos outros atos.
- Verificações após o merge: `npm run test:prf-verticalized` 15/15; `npm run test:concursos` 25/25; `npm run test:gmf` 31/31; `npm run security:static` sem segredo de alto risco; `npm run verificar` sem erro e com referências/versões coerentes; `npm test` 601 aprovados, 0 falhas e 1 ignorado. Os testes são automatizados de repositório; ainda falta o teste visual integrado na prévia do branch.
- Estado da prévia: não reimplantada após merge e M31; URL antiga não deve ser apresentada como integrada ao head atual. Nenhum deployment de produção ou alteração de produção ocorreu. PR #425 segue como o único PR deste trabalho.
- Próximos lotes pendentes: auditoria jurídica/pedagógica M01–M21; conferência integral das sucessoras, textos e anexos de M22–M30 e M32 (incluindo M31 após consolidação final); fechamento do M33; prévia integrada sem login e teste final após completar os módulos.


## Retomada — checkpoint M22 (30/11/2026)
- **Lote concluído nesta etapa:** revisão pedagógica do M22 em Revisão Guiada e Conteúdo Completo. A RG agora explica, em linguagem de primeiro contato, registro versus identificação, placas versus sinais gravados, diferenças entre CRV/CRLV, transferência e vistoria. O CC registra expressamente a Resolução CONTRAN nº 1.032/2026 para vistoria, além das regras já citadas da Res. 968/2022, 969/2022 e 1.027/2026.
- Fonte oficial consultada: índice de resoluções do Ministério dos Transportes, que lista a Res. 1.027/2026 para registro/licenciamento/transferência e sua revogação das Res. 809/2020, 817/2021 e 999/2023, e a Res. 1.032/2026 sobre vistoria, revogando 941/2022 e 977/2022. O cotejo integral dos textos e anexos ainda não foi feito.
- Fonte canônica e projeção do M22 foram sincronizadas. Verificação remota: JSON parseável; 3 capítulos em cada modo; HTML balanceado; referências presentes; Check Final preservado; sem criação de questões, Lei em Dia, imagens ou filtros; status continua `in_preparation`.
- **Limite:** este checkpoint é aprofundamento pedagógico e atualização de referência, não auditoria jurídica integral do M22 nem aprovação do módulo. A auditoria restante de M01–M21, o cotejo integral das resoluções M22–M32, a conferência técnica e a homologação visual permanecem pendentes.
- **Backup/checkpoint remoto:** commits sequenciais na branch para fonte/projeção: `9fb81c452ae27db4b410f40bcfdbd609de01c3b9`, `c1cee64e54c1c3cc558a9de38d6c1e1d35535125`, `e896e01025d487e114c193d7c47be187d4caabd8` e `9297f00d61df91372f0b4243db5326454ce2daa4`. A trilha do GitHub mantém cada versão recuperável; PR #425 continua aberta/em rascunho e não foi publicada em produção.


## Correção técnica — referências de cache após integração de main (30/11/2026)
- O workflow `Verificar a Central` executado no commit `89fca1d` falhou porque três arquivos trazidos na integração de `main` estavam com versões de cache antigas: `central-home-progress-data.js`, `central-structural-v66119/runtime.js` e `ui/exam-verticalized-v1.js`. O log também apontou ausência de `@neondatabase/serverless` no ambiente desse workflow, impedindo a conferência das disciplinas extras.
- Correção técnica aplicada no commit `195bae48922a5b4b7befe4933d9d9187d032f3bd`: versões de referência alinhadas em `central-v119.html`, `index.html`, `sw.js` e `central-offline-files-v66172.json`. Os arquivos funcionais de progresso, runtime GMF e edital vertical foram preservados; apenas as referências de versão/cache e o identificador geral de build mudaram.
- Checagem remota depois do commit: build geral igual entre shell, service worker e manifesto; três referências atualizadas presentes e alinhadas; fonte/projeção do M22 ainda sincronizadas; PR aberta, draft e mergeable. A execução do workflow para este novo head ainda está pendente, então o conserto não está validado pelo CI até o resultado.
- **Backup/checkpoint remoto:** commit de árvore única `195bae48922a5b4b7befe4933d9d9187d032f3bd`, recuperável no histórico da branch. Não houve publicação em produção.


## Lote M01 — revisão dos arts. 1º a 4º (30/11/2026)
- Cotejadas as explicações do M01 com o CTB compilado no Planalto: alcance do Código e conceito de trânsito (art. 1º e §§ 1º–5º, com § 4º vetado), classificação de vias e regra de circunscrição (art. 2º e parágrafo único), aplicação subjetiva (art. 3º) e remissão ao Anexo I (art. 4º). As três definições de agentes usadas no módulo foram conferidas no Anexo I.
- Ajuste pedagógico apenas na RG e no CC do capítulo 2: removidas repetições e reorganizada a explicação de vias privadas de uso coletivo, circunscrição, direito ao trânsito seguro e responsabilidade objetiva, preservando exemplos e limites jurídicos.
- Fonte canônica e projeção foram sincronizadas. Os demais capítulos, o Check Final, o conteúdo do glossário existente e qualquer material fora de RG/CC permaneceram intactos. M01 não foi marcado como aprovado: os outros módulos M02–M21 ainda aguardam revisão, e a validação integrada do reader continua pendente.
- Conferência estrutural remota antes do commit: JSONs válidos; capítulos sincronizados; Check Final idêntico; campos de questões e Lei em Dia não foram alterados. Fonte oficial: CTB compilado — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm
- **Backup/checkpoint do lote:** commit único após backup versionado no GitHub, pai `undefined`; as versões anterior e posterior dos dois JSONs e deste relatório permanecem recuperáveis no histórico da branch. Nenhuma publicação em produção.


## Lote M02 — competências municipais e convênios (30/11/2026)
- Revisados os seis capítulos de RG e CC (CTB, arts. 5º–25-A) contra o texto compilado do Planalto. Foi corrigida uma referência jurídica na RG que atribuía ao art. 25-A a integração municipal ao SNT: essa integração consta do art. 24, § 2º; o convênio direto pela Prefeitura, inclusive em consórcio quando não há órgão municipal executivo, está no art. 25, § 2º; o art. 25-A é hipótese distinta para agentes policiais da Câmara e do Senado, com condições próprias.
- O CC do capítulo municipal agora separa integração, delegação por convênio, competências concorrentes/privativas e hipótese das Casas Legislativas. Também foram corrigidos fragmentos editoriais de referência à fonte oficial. Não houve alteração dos Checks, questões preexistentes, Lei em Dia, imagens ou filtros.
- Fonte canônica e projeção sincronizadas; os 6 capítulos de cada modalidade e os checks foram conferidos estruturalmente. M02 continua em preparação; revisão global dos outros módulos e homologação do runtime permanecem pendentes.
- Fonte oficial: CTB compilado — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm
- **Backup/checkpoint do lote:** commit atômico com pai `0feb800723a7bb09a4fbd23c5328c2f7e80111f5`; fonte, projeção e este relatório ficam recuperáveis na história da branch. Sem publicação em produção.


## Lote M03 — ultrapassagens e regras de circulação (30/11/2026)
- Conferidos os arts. 26–41 do CTB compilado para a Revisão Guiada e o Conteúdo Completo. No capítulo de preferência/ultrapassagem, o CC mencionava arts. 29–31, mas deixava sem explicação os arts. 32 e 33, embora estivessem no escopo. Também resumia de forma insuficiente o dever de quem é ultrapassado e a proteção de pedestres ao passar por transporte coletivo parado.
- O CC e a RG agora explicam os deveres do art. 30, a cautela específica do art. 31, os locais do art. 32 e a proibição autônoma do art. 33 em interseções e proximidades. As referências foram ajustadas para os arts. 29–33. Removidas do CC do módulo as menções dispersas aos arts. 42 e 43, que pertencem ao M04, e reparados textos editoriais de referência ao Planalto.
- Fonte e projeção sincronizadas; três capítulos por modalidade preservados. Check Final e demais campos não foram alterados. M03 permanece em preparação.
- Fonte oficial: CTB compilado — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm
- **Backup/checkpoint do lote:** commit atômico com pai `c2fa302a534ae262045236f36c73ecf02d749823`; versões anterior e posterior ficam recuperáveis no histórico da branch. Sem publicação em produção.


## Lote M04 — retenção infantil e regras de circulação (30/11/2026)
- Conferidos os arts. 42–67 do CTB no texto compilado oficial e o capítulo de retenção infantil com a Resolução CONTRAN nº 819/2021 e seu Anexo, em fonte oficial do Ministério dos Transportes.
- A RG foi ajustada para separar a regra central dos arts. 64, 65 e 67 e incluir o mapa básico dos dispositivos infantis. O CC agora explica categorias e faixas do Anexo, limites do fabricante, exceções para tipos de veículo, hipóteses de banco dianteiro, cintos traseiros de dois pontos e cuidados com airbag.
- A norma distingue a dispensa das exigências de retenção (para as categorias enumeradas no art. 2º, § 2º) da regra geral do art. 64; em transporte remunerado individual, essa dispensa vale durante a prestação efetiva do serviço. O texto foi redigido com essa delimitação.
- Fonte canônica e projeção sincronizadas, com sete capítulos em cada modalidade. Check Final e os demais campos protegidos não foram alterados; sem questões, Lei em Dia, imagens ou filtros. M04 permanece em preparação; a revisão dos outros módulos e a homologação final seguem pendentes.
- Fontes oficiais: CTB compilado — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm ; Resolução CONTRAN 819/2021 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao8192021.pdf
- **Backup/checkpoint:** alterações registradas na branch do PR #425 em commits sequenciais da fonte, projeção e relatório. Nenhuma publicação em produção.


## Lote M07 — atualização do art. 78 e referência ao SPVAT (30/11/2026)
- Na leitura dos arts. 74–95 do CTB, a Revisão Guiada e o Conteúdo Completo do M07 foram conferidos contra a compilação oficial. No capítulo dos arts. 74–79, foi acrescentada a ressalva de que a redação compilada do parágrafo único do art. 78 menciona o SPVAT, enquanto a LC nº 211/2024 revogou expressamente a LC nº 207/2024.
- A explicação evita inferir cobrança ou repasse operacional atual apenas da menção na compilação. O art. 78 caput e os demais capítulos não foram alterados nesta correção.
- Fonte canônica e projeção sincronizadas. Checks, questões, Lei em Dia, imagens e filtros não foram alterados. M07 continua em preparação.
- Fontes oficiais: CTB compilado — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm ; LC 211/2024 — https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp211.htm
- **Backup/checkpoint:** commits sequenciais no branch do PR #425 para os arquivos de M07 e este relatório. Sem publicação em produção.


## Lote M10 — transporte remunerado, escolar e motofrete (30/11/2026)
- Conferidos os arts. 130–139-B do CTB; no motofrete, também a MP nº 1.360/2026 e o Ato Declaratório CN nº 96/2026. A Revisão Guiada passou a distinguir a autorização do art. 135 para transporte remunerado de passageiros dos requisitos próprios do transporte escolar dos arts. 136–137.
- Corrigida no Conteúdo Completo a exceção do art. 139-A, § 2º: o texto permite gás de cozinha e galões com água mineral quando transportados com auxílio de side-car, nos termos do CONTRAN; não se trata de uma exceção geral para pequenas quantidades destinadas a aquecimento/cozinha.
- A cronologia da MP foi mantida: vigorou de 19/05 a 15/09/2026; para fatos posteriores, a explicação registra a volta prospectiva do texto permanente, com a reserva do art. 62, § 11, da Constituição para relações/atos do período, após o prazo do decreto legislativo terminar sem edição. Fontes oficiais foram adicionadas ao capítulo.
- Fonte e projeção sincronizadas. Checks e demais campos fora de RG/CC não foram alterados. Nenhuma questão, Lei em Dia, imagem ou filtro foi produzido. M10 segue em preparação.
- Fontes: CTB compilado — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm ; MP 1.360 — https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/mpv/mpv1360impressao.htm ; Ato Declaratório CN 96 — https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/congresso/adc-96-mpv1.360.htm
- **Backup/checkpoint:** commits sequenciais no branch existente do PR #425 para fonte, projeção e relatório; sem publicação em produção.


## Lote M11 — atualização de categorias e renovação no RNPC (30/11/2026)
- Cotejados os capítulos de habilitação do M11 com o CTB compilado e as Leis nº 15.428/2026 e nº 15.503/2026. A categoria B agora explica a autorização específica do art. 143, § 2º-A: veículo elétrico ou híbrido de tração predominantemente elétrica, PBT até 4.250 kg e eventuais critérios adicionais do CONTRAN.
- O Conteúdo Completo passou a explicitar a renovação automática prevista no art. 268-A, § 7º, para CNH/ACC vencendo enquanto o condutor está cadastrado no RNPC; permanece obrigatória a avaliação de aptidão física e mental. As alterações da Lei nº 15.428/2026 a arts. 148 e 159 e a revogação do art. 147, §§ 6º–7º já estavam refletidas e foram mantidas.
- Fonte canônica e projeção sincronizadas. Check, materiais fora de RG/CC e status de preparação mantidos; M11 continua sem aprovação final.
- Fontes oficiais: CTB compilado — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm ; Lei 15.428/2026 — https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15428.htm ; Lei 15.503/2026 — https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15503.htm
- **Backup/checkpoint:** commits sequenciais na branch do PR #425 para fonte, projeção e este registro. Sem publicação em produção.


## Lote M17 — renovação automática no RNPC (30/11/2026)
- Revisitados os arts. 256–268-A do CTB. A RG e o CC já citavam a alteração de 2026, mas não deixavam explícitos o momento e o limite da hipótese do art. 268-A, § 7º.
- O texto agora registra as duas condições decisivas: o condutor deve estar cadastrado no RNPC quando a CNH/ACC vence; mesmo com renovação automática, permanecem os exames de aptidão física e mental. A regra não é universal nem afasta todas as exigências do art. 147.
- Fonte e projeção sincronizadas; demais capítulos e campos fora de RG/CC preservados. M17 permanece em preparação, sem aprovação final.
- Fontes oficiais: CTB compilado — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm ; Lei nº 15.428/2026 — https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15428.htm
- **Backup/checkpoint:** commits sequenciais no branch do PR #425. Sem publicação em produção.


## Lote M19 — correção do art. 289-A (30/11/2026)
- Cotejados os arts. 280–290-A com o CTB compilado no Planalto. Foi removida uma afirmação contraditória no Conteúdo Completo: o art. 289-A não trata de publicidade de dados; ele prevê prescrição da pretensão punitiva se os recursos não forem julgados nos prazos do art. 285, § 6º, e do art. 289.
- A referência correta já aparecia no início do mesmo capítulo e foi mantida; a redação repetida ao final foi alinhada ao texto legal. Revisão Guiada, demais capítulos, Check Final e campos fora de RG/CC não foram modificados. M19 permanece em preparação.
- Fonte oficial: CTB compilado, arts. 285–290-A — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm
- **Backup/checkpoint:** commits sequenciais da fonte, projeção e relatório no branch do PR #425. Sem publicação em produção.


## Lote M31 — Resolução CONTRAN nº 810/2020 e alteração nº 851/2021 (30/11/2026)
- Conferidos no texto oficial os arts. 1º–14 da Resolução nº 810/2020, inclusive anexos de classificação, e o texto da Resolução nº 851/2021. Revisão Guiada e Conteúdo Completo foram aprofundados; os títulos do capítulo 3 foram alinhados ao conteúdo real.
- Corrigido o escopo do recurso do art. 9º: ele é facultado tanto para DGM como DMM, visando a categoria imediatamente inferior. O conteúdo agora explicita oito vistas fotográficas, laudo e ART, prazo de 90 dias, prazo ordinário de 15 dias úteis para decisão, interrupção do prazo por requisição de avaliação, apresentação do veículo em 10 dias úteis, aprovação tácita após 60 dias e possível reavaliação de itens NA.
- Corrigida a descrição do art. 14 após a Resolução nº 851/2021: prazo de transferência conforme CTB, art. 123, § 1º (30 dias); transações sujeitas à adequação dos sistemas; nas transferências interestaduais, sistemas de origem e destino devem estar adequados. O antigo § 3º que vedava comercialização/comunicação de venda antes do art. 7º foi revogado. A vedação de circulação até a regularização do art. 7º permanece.
- A fonte canônica e a projeção pública foram sincronizadas nos campos de RG e CC; Check Final e campos fora desses modos foram preservados. M31 continua em preparação e sem aprovação jurídica final.
- Fontes oficiais: Resolução nº 810/2020 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao8102020.pdf ; Resolução nº 851/2021 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao8512021.pdf ; CTB compilado — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm
- **Backup/checkpoint:** commits fonte/projeção: `234c74a0dc0a864b279e3ed0b049d192c35bb3e8`, `7c2ad23f16d9b68cae453eaff4d696e4f0fa6b03`; sincronização anterior: `948c4b8ab622efcb00b89cae2ca5856a85938698`, `963a2ab996cd0cae95cb34d48972e24799404967`. Sem publicação em produção.


## Lote M23 — equipamentos, iluminação e cronotacógrafo (30/11/2026)
- Conferidos os textos oficiais acessíveis das Resoluções CONTRAN nº 993/2023, 970/2022 e 938/2022 e a alteração nº 1.024/2026 no índice oficial. A RG foi reescrita em linguagem introdutória, removendo as três notas genéricas repetidas. Agora separa equipamento ausente/inoperante/de acordo, sistema de iluminação versus sinalização e escopo do tacógrafo.
- No CC, registrada a atualização de 2026 da Res. 970: veículos usados na operação/manutenção da Rede Hidrometeorológica Nacional foram incluídos entre prestadores de serviço de utilidade pública. O texto delimita luz âmbar, autorização e condições de uso e diferencia essa hipótese dos veículos de emergência. O regime detalhado continua sujeito aos anexos por modelo/categoria.
- A Res. 938/2022 foi cotejada quanto aos dados mínimos e aos efeitos distintos de equipamento ausente, desconforme ou defeituoso; não se infere excesso de velocidade/jornada apenas de defeito do registrador. O art. 105, II, do CTB foi mantido com seus grupos e limites de lotação/PBT.
- Fonte canônica e projeção sincronizadas em RG/CC; Check Final e outros campos preservados. Ainda faltam conferir integralmente os anexos técnicos e todas as alterações/cadeias de cada ato do M23; o módulo segue em preparação, não aprovado.
- Fontes oficiais: Res. 993/2023 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao9932023.pdf ; Res. 970/2022 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/resolucao9702022.pdf ; Res. 938/2022 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao9382022.pdf ; índice oficial (Res. 1.024/2026) — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-Senatran/resolucoes-contran
- **Backup/checkpoint:** commits fonte/projeção: `03b7a91d6eee8d12e396d1105ec23bc18e1d8538`, `abb208e4f88f09a16bf9cb6e3135b50cb5b46c9a`. Sem publicação em produção.


## Lote M24 — sinalização, películas e fiscalização de velocidade (30/11/2026)
- Conferidos o CTB e os textos oficiais das Resoluções nº 960/2022 e 989/2022; consultado o índice oficial para a cadeia das Resoluções 973/2022 (alterações 986/2022, 1.012/2024 e 1.013/2024) e 798/2020 (alteração 804/2020).
- Corrigido erro jurídico material na tabela de transmitância: a Res. 989/2022 alterou o art. 4º, II, da Res. 960/2022. A tabela não apresenta mais 28% como mínimo geral para áreas não indispensáveis à dirigibilidade; diferencia as áreas e registra as condições aplicáveis, inclusive retrovisores externos bilaterais quando pertinente. A RG recebeu a mesma correção em linguagem simples.
- Os três capítulos da RG foram reescritos, removendo lembretes genéricos repetidos e distinguindo hierarquia/responsabilidade da sinalização, medição de película e fiscalização de velocidade. O CC passou a identificar as alterações relevantes do regulamento de sinalização e a alteração nº 804/2020 para radares.
- Fonte canônica e projeção sincronizadas; Check Final e conteúdos fora de RG/CC preservados. A conferência não abrange todos os volumes de sinalização nem a revisão técnica completa dos anexos; M24 continua em preparação, sem aprovação integral.
- Fontes oficiais: Res. 960/2022 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao9602022.pdf ; Res. 989/2022 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao9892022.pdf ; índice de resoluções (alterações das Res. 973/2022 e 798/2020) — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-Senatran/resolucoes-contran
- **Backup/checkpoint:** commits fonte/projeção: `80d7716e34742318d4f49c4e4ed83c1ec98702ea`, `fd9d1d35ca6ad78c0737de0374ba0ef44200be61`. Sem publicação em produção.


## Lote M25 — pesos, dimensões, CVC e AET (30/11/2026)
- Cotejados os principais limites do art. 4º e art. 6º da Resolução nº 882/2021 com as alterações 994/2023, 1.005/2024 e 1.015/2024. Atualizados na RG e no CC parâmetros dimensionais especiais para tratores, comprimento de caminhão-trator com semirreboque e regra de eixo dianteiro/PBT/PBTC para as propulsões listadas na Res. 1.015.
- Corrigida a tabela que ainda mantinha 18,60 m para caminhão-trator com semirreboque: a alteração nº 1.005/2024 elevou o limite regulamentar a 19,30 m nas condições aplicáveis. A largura geral passou a distinguir 2,60 m para demais veículos e até 2,80 m para tratores enquadrados; o CC registra também o comprimento próprio dessa categoria e o limite de 7 t por eixo dianteiro isolado com dois pneus mais acréscimo de 1 t ao PBT/PBTC para tecnologias de propulsão cobertas pela Res. 1.015, observando o art. 8º.
- Reescrita a RG dos três capítulos, removendo os lembretes genéricos repetidos e explicando limites por configuração, distinção CVC/CTV/CTVP, AET/AE e vínculo com rota/documento. Os quadros gerais continuam indicando que o Anexo e a configuração real governam os limites por eixo/PBTC.
- Fonte e projeção sincronizadas; Check Final e conteúdo não relacionado preservados. AET/AE e tabelas de eixos/anexos ainda requerem conferência integral antes de considerar M25 aprovado; permanece em preparação.
- Fontes oficiais: Res. 882/2021 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao8822021.pdf ; Res. 1.015/2024 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao10152024.pdf ; índice oficial das Res. 994/2023 e 1.005/2024 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-Senatran/resolucoes-contran ; PRF, restrições de tráfego 2026 — https://www.gov.br/prf/pt-br/seguranca-viaria/restricao-de-trafego/restricao-de-trafego-2026
- **Backup/checkpoint:** commits fonte/projeção: `89b88bc27e318e4c31fc7e2146c1a68282f8bd79`, `9979aad5e50980e9e4dd73a5f059d993b2b4cf5a`. Sem publicação em produção.


## Lote M27 — habilitação e atualização normativa (30/11/2026)
- Conferidos pontos centrais da Resolução CONTRAN nº 1.020/2025: curso teórico sem carga horária mínima pré-fixada; exame teórico com mínimo de 20 acertos e retentativas sem limite; prática mínima de duas horas por categoria A/B, dispensada para ACC; PPD por um ano. Foram removidos textos genéricos que remetiam ao leitor à checagem futura de vigência.
- Incluída a exceção da categoria B da Lei nº 15.503/2026 para certos veículos elétricos/híbridos com PBT de até 4.250 kg, sujeita a critérios do CONTRAN. Registrada também a Res. nº 1.033/2026 como prorrogação excepcional, limitada a CNH/ACC com vencimento de 05/06/2026 a 08/12/2026; o material deixa claro que não altera a regra permanente.
- A RG foi reescrita em linguagem de primeiro contato nos três capítulos. Conteúdo Completo, Resolução nº 1.020/2025 e exceção temporária foram atualizados; campos fora de RG/CC preservados. Fonte e projeção sincronizadas.
- Fontes oficiais: Res. 1.020/2025 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao10202025.pdf ; Res. 1.033/2026 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/resolucao10332026.pdf ; CTB compilado — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm ; Lei nº 15.503/2026 — https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15503.htm
- **Limite:** a Res. 1.020/2025 tem numerosos anexos e comandos operacionais do órgão máximo executivo; a conferência completa deles e dos tratados de habilitação estrangeira ainda está pendente. M27 permanece em preparação, sem aprovação final.
- **Backup/checkpoint:** commits fonte/projeção: `b8745a847f6e4ffe9e53561f728f80d251fc8cda`, `4deb688a10d107c66a93a2f6659b56069fb41c20`. Sem publicação em produção.


## Lote M28 — álcool, velocidade e enquadramento (30/11/2026)
- Cotejados os pontos de procedimento da Resolução CONTRAN nº 1.031/2026 e do índice oficial quanto às vigências: arts. 1º–13 desde 18/08/2026; alteração do anexo da Res. 985/2022 após 60 dias, em outubro. Também foi confirmada a alteração nº 804/2020 da Res. 798/2020.
- Correção material e aprofundamento no capítulo de álcool: pré-teste passivo é somente triagem e não sustenta autuação isoladamente; a recusa sem dois ou mais sinais documentados conduz ao art. 165-A; com pelo menos dois sinais, a resolução direciona ao art. 165. Os autos dos arts. 165 e 165-A não devem ser lavrados simultaneamente pela mesma abordagem. Diferenciados meios de prova para álcool, outras substâncias, recusa e crime do art. 306.
- A RG foi reescrita em linguagem simples nos capítulos de álcool e MBFT, removendo generalidades repetidas. A seção de velocidade identifica a Res. 804/2020 como alteração da 798. Fonte e projeção sincronizadas; Check Final e dados fora de RG/CC preservados.
- Fontes oficiais: Res. 1.031/2026 — https://anttlegis.antt.gov.br/action/ActionDatalegis.php?acao=abrirTextoAto&cod_menu=7145&cod_modulo=420&nomeTitulo=codigos&numeroAto=00001031&orgao=CONTRAN%2FMT&seqAto=000&tipo=RES&valorAno=2026 ; Ministério dos Transportes — https://www.gov.br/transportes/pt-br/assuntos/transito/noticias/2026/copy_of_08/contran-atualiza-regras-da-lei-seca-e-procedimentos-de-fiscalizacao ; índice Res. 798/2020–804/2020 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-Senatran/resolucoes-contran
- M28 continua em preparação: ainda faltam conferir todos os códigos e alterações do MBFT, exigências metrológicas e anexos de velocidade; não há aprovação final do módulo.
- Backup/checkpoint: commits fonte/projeção  ceaddf4067f8660ed60a6c5813078ffb5d98a2a1 e 3e71a361f9b57cfb0507f416e7c77824d2b04f16. Sem publicação em produção.


## Lote M26 — carga, transporte escolar e passageiros (30/11/2026)
- Revisada a Revisão Guiada dos três capítulos, que antes continha orientações genéricas. Agora separa amarração (Res. 945/2022), sólidos a granel (946/2022), cargas/bicicletas externas em automóveis e utilitários (955/2022), mototáxi/motofrete (943/2022) e transporte excepcional de pessoas em compartimento de carga (508/2014), com exemplos de primeiro contato.
- Aprofundado o Conteúdo Completo com parâmetros expressos: proibição geral de corda como dispositivo de amarração (ressalva para fixar lona), verificação de tensionamento, cobertura e contenção de sólidos a granel, respeito aos limites e às restrições do fabricante para carga externa, cumulação não automática de infrações e requisitos do CTB para autorização escolar, condutor e competência municipal.
- Para transporte escolar, o art. 138 foi especificado: idade superior a 21 anos, CNH categoria D, curso especializado e não ter cometido mais de uma infração gravíssima nos últimos 12 meses. Para a Res. 508/2014, foram registrados o caráter eventual e precário, a autorização pela autoridade com circunscrição sobre a via, declaração de inexistência de linha regular, requisitos de segurança e cálculo de 35 dm² por pessoa.
- As fontes oficiais consultadas foram os PDFs das Resoluções 943, 945, 946, 955 e 508 e o índice oficial CONTRAN. O índice atual lista a Res. 943/2022 em vigor; a situação foi conferida na fonte oficial, sem confundir linhas concatenadas do resultado de busca.
- Fonte canônica e projeção sincronizadas nos campos RG/CC. Não foram alterados checks ou outros conteúdos. A auditoria não percorreu todos os cálculos/ensaios dos anexos técnicos nem todas as regras setoriais de ANTT/DNIT; M26 permanece em preparação, sem aprovação final.
- **Backups/checkpoints:** fonte `eb7922795845298468cc48cc22af5a89a27ab334`; projeção `8363eb863f2a60a2a6eed4b28011437767d727be`; ajuste de requisito do condutor registrado em commit adicional do mesmo lote. Sem publicação em produção.


## Lote M33 — Lei nº 5.970/1973 e encerramento pedagógico (30/11/2026)
- Fechada a revisão da Revisão Guiada e do Conteúdo Completo, incluindo hipótese legal, boletim circunstanciado, limites da autorização, cenários que não se confundem e art. 2º (vigência e revogação das disposições em contrário).
- Correção jurídica material identificada na conferência literal da lei: seu preâmbulo exclui expressamente, para os casos tratados, a aplicação do CPP, arts. 6º, I, 64 e 169. Removida a explicação anterior que tratava o art. 6º, I, como obrigação de preservar o local antes da remoção autorizada. Agora o conteúdo separa a exceção legal dos demais meios de apuração/prova.
- Conferência final: fonte e projeção têm RG/CC idênticos, 3 capítulos em cada modo; revisão final não encontra comando remanescente para preservar o local até a perícia nem contradiz a exceção da lei. Fonte Planalto oficial consultada.
- Check Final e demais campos foram preservados. M33 tem revisão local concluída, mas fica com status geral de preparação até a homologação do conjunto; não significa que os demais módulos estejam aprovados.
- Fonte canônica/projeção: commits `dfbea8c959dc8446f991887acc2cce5d44cd8b3c` e `2200f66867230f4d02dc349730511ca3897e36d7`; checkpoints intermediários de correção jurídica também permanecem no histórico do branch. Sem publicação em produção.


## Lote M32 — equipamentos, retenção infantil e estacionamento reservado (30/11/2026)
- A Revisão Guiada foi reescrita nos três capítulos para explicar capacete e viseira, classificação do veículo, retenção infantil por idade/altura/peso e critérios para vaga/credencial, em linguagem de primeiro contato.
- Conteúdo Completo refinado com as exceções precisas da Res. 819/2021 para DRC até 7 anos e meio, classificação por Anexo e manual; a Res. 940/2022 (certificação, jugular, viseira/óculos, cabine fechada e limites); e a Res. 965/2022 alterada pela Res. 1.012/2024 (credencial física/digital, vínculo temporário a um veículo, forma de exibição e transporte do beneficiário).
- Incluída a transição de credenciais antigas sem prazo até 31/05/2027, prevista no MBFT alterado pela Res. 1.012/2024. A explicação não confunde credencial digital consultada on-line com versão impressa no painel.
- Fonte e projeção sincronizadas em RG/CC. Conferência estrutural confirmou JSON válido, 3 capítulos por modo e igualdade entre fonte e projeção.
- A auditoria desta sessão não revisou integralmente todos os ensaios dos anexos da Res. 940, todos os modelos do Anexo da Res. 819, nem cada código do MBFT e sinalização. M32 permanece em preparação e sem aprovação final.
- Fontes oficiais: CTB compilado; Res. 940/2022 e Anexo; Res. 819/2021; Res. 965/2022; Res. 1.012/2024; índice CONTRAN. Sem publicação em produção.
- **Backups/checkpoints:** fonte `9e1893bc28fb6a8d3dfa2d22031acbab76a775bc`; projeção `c3ed1f3d2a5fc572d3170a7eeb2eacacb6f5b752`.

## Lotes M29–M30 — jornada profissional e campanhas educativas (30/11/2026)
- M29: removidas notas pedagógicas genéricas repetidas. Revisão Guiada e Conteúdo Completo distinguem tempo de direção, descanso, espera e interrupções; registram o alcance da ADI 5322 e a eficácia prospectiva fixada pelo STF a partir de 12/07/2023.
- M30: reescrita a Revisão Guiada nos três capítulos. O Conteúdo Completo foi aprofundado sobre a estrutura dos arts. 74–79 e 326–326-A, o calendário vigente de 2026 (Res. CONTRAN 1.014/2025) e a revogação da LC 207/2024 pela LC 211/2024.
- Corrigida divergência detectada na última validação: o Conteúdo Completo agora atribui ao art. 77 a campanha nacional de primeiros socorros e aos arts. 77-A a 77-E as mensagens educativas em publicidade. Fonte e projeção sincronizadas; Check Final e campos fora de RG/CC preservados.
- M29 permanece em preparação; M30 permanece em preparação porque anexos anuais e regulamentação de publicidade ainda exigem cotejo integral. Esta revisão não representa aprovação jurídica integral do módulo.
- Fontes oficiais: CTB compilado — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm ; STF, ADI 5322 — https://portal.stf.jus.br/processos/detalhe.asp?incidente=4778925 ; Res. CONTRAN 1.014/2025/calendário 2026 — https://www.gov.br/transportes/pt-br/assuntos/transito/senatran/calendario-de-campanhas-educativas-de-transito-2026 ; LC 211/2024 — https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp211.htm
- **Backups/checkpoints:** M29 fonte/projeção `b7018726c896bc2a92bcf9bad057f612f3d9c770`, `167a8883a8895b963d2844dde8d9f778c8edaefe`; M30 fonte/projeção `802c55714d91b6777e0f0e22953feb2abb28bd35`, `856f93c4c25ede5a4a7236a335a5f23dae911d1c`; correção e sincronização do art. 77: `704726aff1c86f11b8ef8a30fe16cd21139048aa`, `2b1f1a40ab54af068fbb2527b13458eb2053bff3`. Sem publicação em produção.

## Auditoria jurídica/pedagógica — M01–M03 (30/11/2026)
- Revisados o escopo declarado, a Revisão Guiada e o Conteúdo Completo dos três módulos à luz do CTB compilado. M01 trata dos arts. 1º–4º e Anexo I; M02 dos arts. 5º–25-A, incluindo vetos e competências; M03 dos arts. 26–41.
- Corrigido no M03 um trecho truncado que incorporava o art. 42 (freada brusca) apesar de o módulo encerrar no art. 41 e o conteúdo seguinte ser objeto de outro módulo. A correção remove a frase e conserva o conteúdo de retorno, luzes e buzina (arts. 39–41).
- Conferidos no M03 os deveres de segurança, preferência em interseção não sinalizada, passagem/ultrapassagem, ultrapassagem de coletivo parado, locais proibidos e exceção textual do art. 32, além de manobras, ingresso e conversões. O CTB oficial confirma que a exceção do art. 32 depende de sinalização permitindo ultrapassar.
- A verificação deste lote não fecha toda a auditoria dos módulos: M01–M02 não demandaram correção textual nesta passada, mas continuam sujeitos ao cotejo granular de todos os incisos, alterações e jurisprudência aplicável; M03 também segue sem homologação integral.
- Fonte oficial: CTB compilado, arts. 1º–41 — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm
- **Backup/checkpoint:** commits M03 fonte/projeção `35af281f1f363dfb69c0c30ecbe57e5c957a03de` e `6b315ee24670f6c7cf394bb522e7ec377298768b`. Sem publicação em produção.

## Auditoria jurídica/pedagógica — M04–M06 (30/11/2026)
- Revisados escopo, títulos e textos de Revisão Guiada/Conteúdo Completo do M04 (arts. 42–67 e vetos indicados), M05 (arts. 67-A a 67-E e ADI 5.322) e M06 (arts. 68–73). Esta passada não encontrou correção material adicional a registrar; não equivale a cotejo integral de cada inciso, anexo e precedente.
- Conferidos especialmente no M04 o limite sinalizado versus velocidade compatível, a regra de parada/carga, dispositivos vetados, classificação de vias/limites sem placa, retenção infantil e conversão à direita no vermelho apenas com sinalização; no M05, a distinção entre condução, descanso, exceções registradas e controle; no M06, as situações urbana/rural do pedestre, preferência na faixa e dever de resposta por escrito sem inventar prazo numérico não contido no CTB.
- O CTB compilado confirma a exceção expressa do art. 32 (sinalização permissiva) e a redação aberta do art. 73 (“dentro de prazos mínimos”), sem indicar quantidade geral de dias no próprio artigo. Permanecem necessários cotejo granular de legislação superveniente e decisões nos módulos M04–M06; todos seguem sem homologação integral.
- Fonte oficial: CTB compilado — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm ; STF, ADI 5.322 e embargos — https://portal.stf.jus.br/processos/detalhe.asp?incidente=4778925
- **Backup/checkpoint:** conteúdo analisado já está nos commits canônicos do branch; checkpoint desta auditoria registrado neste commit. Sem publicação em produção.

## Auditoria jurídica/pedagógica — M07–M09 (30/11/2026)
- Revisados estrutura, abrangência, linguagem de Revisão Guiada e Conteúdo Completo dos arts. 74–95 (M07), 96–117 (M08) e 118–129-B (M09), incluindo registros de dispositivos vetados/revogados e remissões a atos posteriores.
- M07 mantém a separação entre campanhas e publicidade, inclui o art. 77 como campanha de primeiros socorros e arts. 77-A a 77-E como mensagens em publicidade, distingue hierarquia de sinalização e exige permissão, sinalização e comunicação em obras/eventos. M08 diferencia classificação, alteração, peso/AET, inspeção, equipamentos e identificação. M09 distingue registro, transferência, débitos/exceções, baixa e circulação internacional.
- Não surgiu nesta passada outra divergência material que justificasse alteração textual. Isso não conclui cotejo integral dos atos complementares (especialmente anexos técnicos de inspeção, identificação veicular, placas, AET e procedimentos eletrônicos); os três módulos permanecem em revisão e sem homologação integral.
- Fonte oficial principal: CTB compilado — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm ; atos CONTRAN citados em cada módulo devem ser validados nos respectivos anexos antes da homologação.
- **Backup/checkpoint:** revisão registrada neste commit; os módulos não foram alterados neste lote. Sem publicação em produção.

## Auditoria jurídica/pedagógica — M10–M12 (30/11/2026)
- Revisados os módulos de licenciamento e transporte escolar/motofrete (M10), habilitação (M11) e infrações de circulação e velocidade (M12), com cotejo do CTB compilado e das alterações de 2026 relevantes ao M10/M11.
- M10: a leitura temporal da MP nº 1.360/2026 foi confirmada com o Ato Declaratório do Congresso nº 96/2026: vigência encerrada em 15/09/2026; o conteúdo distingue atos/ relações formados durante a vigência e aplicação prospectiva do texto permanente do art. 139-A. A confirmação não substitui a auditoria integral da transição constitucional e da regulamentação do serviço.
- M11: fontes do Planalto confirmam a Lei nº 15.428/2026 sobre peritos/exames e renovação via RNPC, e a Lei nº 15.503/2026 sobre categoria B para veículos elétricos/híbridos até 4.250 kg. Personalizadas as quatro dicas finais da Revisão Guiada, removendo texto genérico repetido. Fonte e projeção sincronizadas; Conteúdo Completo e outros campos preservados.
- M12: leitura inicial do quadro de infrações confirmou a distinção entre descrição da conduta, natureza, multiplicador e elementos de prova; a auditoria linha a linha dos dispositivos do CTB/Anexo II/MBFT e alterações permanece pendente. Nenhum módulo deste lote é homologado integralmente.
- Fontes oficiais: CTB — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm ; MP nº 1.360/2026 — https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/mpv/mpv1360impressao.htm ; Ato Declaratório CN nº 96/2026 — https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/congresso/adc-96-mpv1.360.htm ; Lei nº 15.428/2026 — https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15428.htm ; Lei nº 15.503/2026 — https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15503.htm
- **Backup/checkpoint:** M11 fonte/projeção `03183c107e1c23aa9837663815118e765889b189` e `485e010bc8a933ace270d32a9678a7ad94605138`; registro deste lote neste commit. Sem publicação em produção.

## Auditoria pedagógica e legal inicial — M13–M15 (30/11/2026)
- Revisados os três módulos das infrações de parada/estacionamento (arts. 181–183), infrações relacionadas ao condutor (arts. 162–180) e infrações relacionadas ao veículo (arts. 221–234). As tabelas de enquadramento já existentes foram preservadas; não foram reconstruídas nem consideradas auditadas linha a linha neste lote.
- Substituídos, somente na Revisão Guiada, os lembretes genéricos repetidos por instruções concretas de aplicação em cada capítulo (identificar local/inciso; separar parada voluntária de imobilização imposta; distinguir hipóteses dos arts. 165 e 165-A; separar sinistro com/sem vítima; individualizar irregularidade, limite e prazo). Conteúdo Completo e demais campos não foram alterados.
- Consultado o CTB oficial para conferir em especial art. 183 e a previsão expressa do art. 234, além dos artigos delimitadores do escopo. Continua pendente o cotejo de cada linha das tabelas com a redação vigente e o Anexo II/MBFT; M13–M15 não estão homologados.
- Fonte oficial: CTB compilado — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm
- **Backup/checkpoint:** M13 fonte/projeção `f1ac49529e40f71edb7ad4e3f4db3c99c9e45ef6`, `133ce1cf3c70dccf1b72effc0c42d1999a5eb367`; M14 `fc5ec98c6ea7fd3505bf6f1f8bdb84f5f63cf746`, `ecfe07ba482a95a92591a9c13fc76845c19d1ae5`; M15 `9e4bee9a200046e2426abd4c9773f334b04404de`, `5cee062063a328b948b760bfa748b1f975824255`; registro deste lote neste commit. Sem publicação em produção.

## Auditoria jurídica/pedagógica — M16–M18 (30/11/2026)
- Revisados os textos de Revisão Guiada e Conteúdo Completo sobre infrações remanescentes (M16), penalidades (M17) e medidas administrativas (M18). As tabelas e demais campos foram preservados.
- M18: corrigido erro material que atribuía o recolhimento de animal solto ao art. 278. A lei situa essa medida no art. 269, X; o art. 278 trata da evasão de ponto de pesagem obrigatória, com retorno para pesagem e penalidade do art. 209. Corrigida também a descrição do art. 279: em sinistro com vítima envolvendo veículo com registrador, apenas perito oficial pode retirar a unidade de registro; art. 279-A foi delimitado à remoção de veículo abandonado/sinistrado, sem exigir infração. Revisão Guiada e Conteúdo Completo foram sincronizados.
- M17: removido lembrete genérico repetido da Revisão Guiada e incluídas dicas específicas sobre responsabilidade/espécies de sanção, cálculo de pontos e garantias do processo. O texto de RNPC foi cotejado com a Lei nº 15.428/2026, que introduziu a regra no art. 268-A, § 7º.
- M16–M18 continuam sem homologação integral: segue pendente cotejo dispositivo a dispositivo, incluindo todos os tipos, consequências, resoluções e jurisprudência aplicável.
- Fontes oficiais: CTB compilado, arts. 256–279-A — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm ; Lei nº 15.428/2026 — https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/lei/l15428.htm
- **Backup/checkpoint:** M17 fonte/projeção `0fe4d51ed66921a0532452c941e1e2135b300eaa`, `fdea889752828ecca7e2dfdbd9563706fd8000cc`; M18 `c9d18283f8e7fcf4ca52d1641f92145bc69bf1d4`, `a6104b3faac093dbd88b1a446b6b7c4c963be88f`; registro desta auditoria neste commit. Sem publicação em produção.

## Auditoria jurídica/pedagógica — M19–M21 (30/11/2026)
- Revisados escopo e conteúdo de processo administrativo (M19), crimes/jurisprudência (M20) e disposições finais/anexos (M21). Substituídos, na Revisão Guiada de M19 e M20, lembretes genéricos por roteiros específicos de análise das fases processuais e dos elementos de cada tipo. Demais campos preservados.
- M19: verificados inicialmente prazos de expedição de notificação, defesa prévia, recurso e etapas JARI/instância superior; as tabelas de prazos e dispositivos dos arts. 280–290-A ainda necessitam cotejo integral, inclusive legislação superveniente e jurisprudência.
- M20: mantidas as distinções entre ilícito administrativo e crime; entre crimes de resultado e tipos de perigo; e a Súmula 575/STJ para o art. 310. Revisão de precedentes continua parcial, sem declaração de homologação.
- M21: atualizado Conteúdo Completo e Revisão Guiada para a Resolução CONTRAN nº 1.025/2026 (vigente, revoga 623/2016): SIVEC, remoção/guarda/liberação/leilão, guarda monitorada condicionada à autorização e mudança para notificações exclusivamente pelo SNE a partir de 01/01/2027, com transição anterior. Lei nº 15.153/2025 confirma a destinação vinculada das multas e o custeio de habilitação para inscritos no CadÚnico.
- Nenhum módulo M19–M21 está homologado integralmente; permanece necessária a conferência granular de artigos, decisões, procedimentos e anexos.
- Fontes oficiais: CTB — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm ; Res. CONTRAN 1.025/2026 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-Senatran/resolucoes-contran ; texto integral — https://anvisalegis.datalegis.net/action/ActionDatalegis.php?acao=abrirTextoAto&cod_menu=9373&cod_modulo=630&link=S&numeroAto=00001025&orgao=CONTRAN%2FMT&seqAto=000&tipo=RES&valorAno=2026 ; Lei nº 15.153/2025 — https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15153.htm
- **Backup/checkpoint:** M19 fonte/projeção `80bb4a17fb03f0637c79c0b9077a2d200e0863b5`, `a67bef555517abd2e911bac2c7ade67d3ce0a3b7`; M20 `e6103ae7c1e5d38a7194a0c92df884b142f65f34`, `3300584cb8727ee7961a38b079f5f0de3ac81b58`; M21 `162572138743e1ea107b9bda82aa3f759a342846`, `6c17fc38659a642e658eba8c5e6a4f28181c4706`; registro deste lote neste commit. Sem publicação em produção.

## Validação prioritária do M31 — danos veiculares e Lei nº 5.970/1973 (30/11/2026)
- Feita conferência dirigida da Resolução CONTRAN nº 810/2020 e alteração nº 851/2021 com os textos oficiais e anexos citados no módulo. Conferidos os critérios próprios por tipo de estrutura, registros fotográficos do BAT versus oito vistas do recurso, marcações “NA”, prazos de envio/lançamento da restrição, requisitos e prazos do recurso do art. 9º, efeitos da DMM/DGM, transferência e revogação do antigo § 3º do art. 14.
- Encontrada e corrigida contradição jurídica remanescente no Conteúdo Completo do capítulo 1: removida a afirmação de que o CPP, art. 6º, I, exige preservar o local até a chegada dos peritos nos acidentes cobertos pela Lei nº 5.970/1973. O texto agora explicita que a lei especial exclui CPP, arts. 6º, I, 64 e 169, e separa essa exceção do dever pessoal do condutor previsto no CTB, art. 176, III. Fonte canônica e projeção foram sincronizadas; validação direcionada confirmou três capítulos em cada modo e ausência da frase contraditória.
- **Limite de escopo:** o Check Final do M31 não foi alterado, porque este trabalho está restrito a Revisão Guiada e Conteúdo Completo. A resposta existente do primeiro item ainda contém linguagem de preservação de vestígios incompatível com a exceção legal; fica registrada como pendência fora do escopo autorizado, sem declarar M31 aprovado.
- Fontes: Res. CONTRAN 810/2020 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao8102020.pdf ; Res. 851/2021 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao8512021.pdf ; Lei nº 5.970/1973 — https://presidencia.gov.br/ccivil_03/leis/1970-1979/l5970.htm ; confirmação legislativa Senado — https://legis.senado.gov.br/norma/547846/publicacao/15644181
- **Backup/checkpoint:** commits de base do aprofundamento M31 `234c74a0dc0a864b279e3ed0b049d192c35bb3e8`, `7c2ad23f16d9b68cae453eaff4d696e4f0fa6b03`; correção desta validação `7335a901c92be5f861ac28aa5f8c412ea2d2397c`, `b3e64c7e3496752b5c761e0dd7a8da639b36784a`. Sem publicação em produção.

## Validação complementar — M22–M25 (30/11/2026)
- Revisada amostra orientada a vigência das Resoluções M22–M25 e a linguagem introdutória de cada Revisão Guiada. A amostra não encontrou correção adicional imediata nos textos exibidos; não conclui auditoria integral dos anexos.
- M22: mantida a distinção entre registro, identificação física, placa e licenciamento; Res. 968/2022 (identificadores/VIN), 969/2022 (PIV), 1.027/2026 (registro/licenciamento/transferência) e 1.032/2026 (vistoria) são atos sucessores vigentes a considerar na aplicação. M23: confirmada no índice oficial a cadeia 14→912→993 para equipamentos, alteração 1.024/2026 da Res. 970 para RHN e vigência da Res. 938/2022 do cronotacógrafo. M24: preservadas as correções anteriores de transmitância pela Res. 989/2022 e as cadeias vigentes de sinalização/velocidade. M25: parâmetros já atualizados para as alterações 994/2023, 1.005/2024 e 1.015/2024, sem presumir um único limite para todo eixo/configuração.
- Limite registrado: faltam cotejar integralmente anexos de placas/vistoria, equipamentos por espécie, volumes do Regulamento de Sinalização, metrologia e tabelas de eixos/CVC/AET/AE. M22–M25 seguem em preparação; nenhum é homologado por esta amostra.
- Fontes oficiais: índice de Resoluções CONTRAN/SENATRAN — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-Senatran/resolucoes-contran ; Res. 969/2022 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao9692022.pdf ; Res. 993/2023 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao9932023.pdf ; Res. 882/2021 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao8822021.pdf
- **Backup/checkpoint:** registro desta validação complementar neste commit; os conteúdos fonte e projeção desses módulos permanecem nos commits previamente anotados no histórico do PR. Sem publicação em produção.


## Correção complementar — M29 (30/11/2026)
- Corrigido erro material no art. 67-C: o limite máximo de direção ininterrupta de 5h30 vale tanto para transporte de cargas como para transporte rodoviário coletivo de passageiros. O intervalo é que varia: 30 minutos dentro de cada 6 horas para carga e 30 minutos a cada 4 horas para passageiros, com fracionamento conforme o artigo.
- Corrigidos Revisão Guiada, Conteúdo Completo e quadro comparativo, em ambos os arquivos fonte e projeção; nenhuma questão/checklist foi alterado.
- Fonte primária: CTB compilado, art. 67-C, Planalto — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm (confirmado em 30/11/2026).
- **Backup/checkpoint:** fonte M29 `196d25f646141fb0972fc51fb3325113e4e8384e`; projeção M29 `d6e8b53a70c50d50155e2a6161dca24f9ebc5900`. Conteúdo continua em preparação, sem publicação em produção.


## Retomada de validação — 30/11/2026
- Corrigido no M29 erro de interpretação do CTB, art. 67-C: 5h30 ininterruptas é o limite para carga e transporte coletivo de passageiros; as pausas são de 30 minutos dentro de cada 6 horas para carga e a cada 4 horas para passageiros. Correção sincronizada em RG/CC e tabela nos dois arquivos. Fonte primária Planalto, art. 67-C. Commits: `196d25f646141fb0972fc51fb3325113e4e8384e` e `d6e8b53a70c50d50155e2a6161dca24f9ebc5900`.
- Revalidação estrutural no head após as correções: **33/33 módulos**, **240 seções** de Revisão Guiada/Conteúdo Completo, JSON válido em fonte e projeção, conteúdo RG/CC e escopo legal sincronizados em todos; nenhuma falha estrutural. Isso não equivale à homologação jurídica dos módulos: todos seguem em preparação.
- Conferências oficiais dirigidas M22–M32 incluíram atualização do índice CONTRAN/SENATRAN até 04/11/2026, Res. 1.020/2025, 1.025–1.033/2026, Res. 1.031/2026, 945/2022, 946/2022, 943/2022, 955/2022, 940/2022, 819/2021 e 1.012/2024. M31 tem leitura dos textos/anexos das Res. 810/2020 e 851/2021 e da Lei 5.970/1973, com a correção em RG/CC registrada acima. Ainda falta o cotejo integral das demais resoluções/anexos, MBFT e tabelas para aprovação definitiva de M22–M32.
- M33: Revisão Guiada e Conteúdo Completo concluídos quanto à Lei 5.970/1973; conteúdo fonte/projeção está sincronizado. O status geral de preparação permanece até homologação da biblioteca.
- Commits técnicos informados `883209f` e `5307a6f`: tentativas diretas à API GitHub retornaram HTTP 422 “No commit found for SHA”; a busca no histórico também não localizou esses objetos. Não se afirma recuperação de alterações exclusivas deles.
- Conflitos/main: comparação atual da branch com `main` informa `behind_by: 0`, branch adiantada em 425 commits; PR informa `mergeable: true`. A lista de arquivos alterados do PR não contém caminhos AMC/GMF; os arquivos comuns de runtime permanecem no diff e precisam dos testes regressivos correspondentes.
- Testes no head atual: workflows existentes foram acionados, mas ainda estão `queued`; não registrar aprovação antes de concluir. Status Vercel no GitHub aponta falha por `build-rate-limit`. A API Vercel recusou criar deploy de staging por limite de 100 deploys diários e orienta aguardar 24 horas. O deploy READY disponível usa commit antigo `c2fa302a534ae262045236f36c73ecf02d749823`; a verificação HTTP 200 mostrou título/tela “Entrar — Base Completa”, sem modo visitante ou entrada da biblioteca. Portanto não é prévia integrada atual nem atende ao requisito sem login. Nenhum deploy em produção foi feito.
- Próximas pendências: finalizar auditoria jurídica/pedagógica M01–M21 e cotejo integral de resoluções/anexos M22–M32; aguardar e conferir os workflows do head final; gerar uma nova prévia pública e integrada após liberação da cota da Vercel, mantendo a branch em rascunho.


## Correção normativa — M27 e Resolução 1.020/2025 (30/11/2026)
- O cotejo direto dos arts. 48–51 da Resolução CONTRAN 1.020/2025 encontrou omissão no material da PPD: o CTB mantém os requisitos de infração impeditiva, mas a Resolução prevê emissão automática da CNH/ACC ao fim do ano de PPD mesmo sem decisão administrativa definitiva; se a decisão posterior confirmar infração impeditiva, ocorre cancelamento de ofício e reinício integral do processo.
- Corrigidos Revisão Guiada e Conteúdo Completo no arquivo canônico e na projeção do leitor; preservadas as demais etapas/exames e o prazo excepcional da Res. 1.033/2026.
- Fonte primária: Res. CONTRAN nº 1.020/2025, arts. 48–51 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao10202025.pdf (art. 50 e 51, especialmente).
- **Backup/checkpoint:** M27 fonte `8a21794f58a17c35eb43cd2c688acaa3279f0bac`; projeção `86a969e274b078315a06382a9356a3e242ecf641`. Nenhuma questão ou checklist foi alterado.

## Correção complementar — M11 / PPD (30/11/2026)
- A revisão de M01–M21 encontrou no M11 uma formulação simplificada demais para os efeitos de infração durante a Permissão para Dirigir. Ela podia sugerir que a CNH/ACC não seria emitida ao fim do período enquanto houvesse processo administrativo pendente.
- Revisão Guiada e Conteúdo Completo foram alinhados ao fluxo dos arts. 48–51 da Resolução CONTRAN nº 1.020/2025: emissão automática após o ano de PPD mesmo sem decisão definitiva; se decisão posterior confirmar infração impeditiva, cancelamento de ofício e reinício integral do processo. Projeção de estudo sincronizada. M05 foi conferido nesta retomada e já traz corretamente o limite de 5h30 para carga e passageiros, com pausas distintas.
- Fonte: Resolução CONTRAN nº 1.020/2025, arts. 48–51 — https://anttlegis.antt.gov.br/action/ActionDatalegis.php?acao=abrirTextoAto&cod_menu=7145&cod_modulo=420&desItem=&desItemFim=&nomeTitulo=codigos&numeroAto=00001020&orgao=CONTRAN%2FMT&seqAto=000&tipo=RES&valorAno=2025 ; CTB, art. 148, §§ 2º–4º — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm
- **Checkpoint:** fonte e projeção M11 neste commit; sem alteração em checks, questões, Lei em Dia ou demais módulos. M11 segue em preparação.

## Correção normativa complementar — M21 / guarda monitorada (30/11/2026)
- A conferência da Resolução CONTRAN nº 1.025/2026 encontrou ato técnico superveniente já publicado: Portaria SENATRAN nº 971, de 5/11/2026 (DOU de 6/11/2026), que detalha homologação e operação das soluções de guarda monitorada.
- Revisão Guiada e Conteúdo Completo do M21 agora esclarecem que o uso é facultativo ao órgão, exige solução homologada pela Senatran e autorização do órgão competente para cada caso; a homologação da tecnologia não substitui a autorização. O Conteúdo Completo registra também que alerta tecnológico isolado não confirma descumprimento sem avaliação do órgão. Fonte canônica e projeção sincronizadas.
- Fonte oficial: Portaria SENATRAN nº 971/2026 — https://www.gov.br/transportes/pt-br/assuntos/transito/arquivos-senatran/portarias/2026/portaria9712026.pdf ; Resolução CONTRAN nº 1.025/2026 — https://anvisalegis.datalegis.net/action/ActionDatalegis.php?acao=abrirTextoAto&cod_menu=9373&cod_modulo=630&link=S&numeroAto=00001025&orgao=CONTRAN%2FMT&seqAto=000&tipo=RES&valorAno=2026
- **Checkpoint:** M21 RG/CC em fonte e projeção, e esta anotação; demais módulos e campos fora do escopo preservados. M21 segue em preparação.

## Correção normativa complementar — M18 / remoção e custódia (30/11/2026)
- O Conteúdo Completo e a Revisão Guiada do M18 foram atualizados para identificar a Resolução CONTRAN nº 1.025/2026 como sucessora da Res. 623/2016 no procedimento de remoção, guarda, liberação e leilão de veículos, com registro no Sivec.
- Foi explicitado que a notificação prevista para veículo removido (até dez dias se o proprietário/condutor não estiver presente) é distinta da notificação de autuação; a partir de 1º/01/2027 as notificações do procedimento serão exclusivamente pelo SNE, observadas as regras transitórias até então. Arquivos fonte e projeção sincronizados; sem alteração fora de RG/CC e das referências do módulo.
- Fonte oficial: Resolução CONTRAN nº 1.025/2026, arts. 14–15 e 45 — https://anvisalegis.datalegis.net/action/ActionDatalegis.php?acao=abrirTextoAto&cod_menu=9373&cod_modulo=630&link=S&numeroAto=00001025&orgao=CONTRAN%2FMT&seqAto=000&tipo=RES&valorAno=2026
- **Checkpoint:** arquivos M18 e esta anotação neste lote; M18 segue em preparação.

## Ajuste de precisão — M20 / art. 291, § 1º, III (30/11/2026)
- Na revisão de Conteúdo Completo, a notação “≥50 km/h acima do limite” foi substituída pela formulação do próprio CTB: “velocidade superior à máxima permitida para a via em 50 km/h”. A alteração evita acrescentar uma leitura matemática de limite que o texto legal não expressa dessa forma e mantém a regra ligada às exceções processuais do art. 291, §§ 1º e 2º.
- Ajustados Revisão Guiada/Conteúdo Completo nas fontes canônica e de projeção. Não foram modificados tipos penais, questões ou outras áreas.
- Fonte oficial: CTB compilado, art. 291, § 1º, III — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm
- **Checkpoint:** fonte e projeção M20 e este registro no lote; M20 segue em preparação.

## Correção normativa complementar — M08 / motor elétrico auxiliar (30/11/2026)
- A leitura atualizada da disciplina de modificações veiculares encontrou a Resolução CONTRAN nº 1.021/2026, que aprova a Deliberação nº 276/2026 e altera a Res. 916/2022. M08 agora explica, na Revisão Guiada e no Conteúdo Completo, a hipótese específica de instalação de motor elétrico auxiliar em caminhão/caminhão-trator produzido a partir de 1º/01/2014, sujeita à homologação compulsória e CAT do instalador, com requisitos de segurança e registro como veículo híbrido.
- Fonte canônica/projeção sincronizadas; sem alteração em checks, questões, Lei em Dia, filtros ou outros módulos.
- Fontes oficiais: índice de Resoluções CONTRAN — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-Senatran/resolucoes-contran ; Deliberação CONTRAN nº 276/2026 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/deliberacoes/Deliberacao2762025.pdf
- **Checkpoint:** M08 RG/CC em ambos os arquivos fonte/projeção e este registro neste lote. M08 segue em preparação.

## Atualização normativa complementar — M09 / Resolução CONTRAN 1.027/2026 (30/11/2026)
- A revisão do capítulo de transferência do M09 foi alinhada à Resolução nº 1.027/2026, que entrou em vigor em agosto de 2026, regulamenta registro/licenciamento/transferência e revogou as Resoluções 809/2020, 817/2021 e 999/2023.
- Revisão Guiada e Conteúdo Completo agora distinguem transferência convencional, eletrônica e eletrônica custodiada; registram integração ao Renavam, a vistoria de identificação como requisito de conclusão, as hipóteses que aguardam fluxos específicos e que a disponibilidade operacional depende da implantação dos serviços. Fonte canônica e projeção sincronizadas.
- Fonte oficial: Resolução CONTRAN nº 1.027/2026 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/resolucao10272026.pdf/@@display-file/file ; notícia oficial de implantação — https://www.gov.br/transportes/pt-br/assuntos/noticias/2026/copy_of_08/contran-regulamenta-transferencia-eletronica-de-veiculos
- **Checkpoint:** M09 RG/CC em ambos os arquivos fonte/projeção e este registro. M09 segue em preparação.

## Correção normativa complementar — M09 / RENAVE (30/11/2026)
- Cotejada a Resolução CONTRAN nº 1.026/2026, sua retificação publicada em 07/07/2026 e a Circular SENATRAN nº 2/2026. Revisão Guiada e Conteúdo Completo do M09 agora explicam o escopo da escrituração eletrônica do RENAVE, a distinção entre entrada/saída de estoque e transferência de propriedade, a obrigatoriedade de adesão para estabelecimentos de veículos novos, a necessidade de regularização para circulação, o período de adequação e o cronograma oficial de implantação. Evita-se inferir que todas as funcionalidades estejam disponíveis apenas com base nas datas previstas.
- Arquivos canônicos e projeção do leitor atualizados; AMC e GMF não foram tocados. O módulo continua em preparação, sem aprovação integral da auditoria M01–M21.
- Fonte oficial: índice de Resoluções CONTRAN (itens 1.026, retificação e Circular nº 2) — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-Senatran/resolucoes-contran ; PDF da Resolução — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resoluo1026.pdf/@@display-file/file ; Circular nº 2/2026 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/circular022026.pdf/@@display-file/file
- **Checkpoint:** M09 RG/CC, projeção e este registro.

## Verificação e checkpoint — M31 e regressão do lote (30/11/2026)
- Reconferidos os pontos sensíveis de M31 contra os textos oficiais da Resolução CONTRAN nº 810/2020 e Resolução nº 851/2021 e o índice vigente consultado em 30/11/2026. O índice mantém 810/2020 como alterada pela 851/2021. A Revisão Guiada e o Conteúdo Completo já refletem essa cadeia, os critérios distintos dos anexos, os prazos e efeitos do recurso, a transferência/regularização e a Lei nº 5.970/1973. Nenhuma nova alteração foi necessária nos dois modos. O Check Final continua fora do escopo deste trabalho e permanece como pendência; M31 não está homologado.
- Testes após o lote M09: `npm test` — 602 testes, 601 aprovados, 0 falhas, 1 ignorado; `npm run verificar` — aprovado, 1.425 JS, 3 páginas principais e 450 referências; `npm run security:static` — aprovado em 2.783 arquivos; `git diff --check` — aprovado; JSON parse dos 66 arquivos de módulos — aprovado.
- A API do GitHub confirmou que os SHAs 883209f e 5307a6f não existem no repositório; `git cat-file` também confirmou que não estão nos objetos locais.
- **Checkpoint:** alterações do M09 e este relatório salvos localmente e sincronizados na branch da PR #425. A PR continua aberta, em rascunho e mergeable; workflows de CI do HEAD ainda aparecem enfileirados. Prévia integrada sem login continua bloqueada pelo limite diário da Vercel. Sem produção.

## Ajuste de precisão e fechamento de conteúdo — M33 (30/11/2026)
- No cotejo da Lei nº 5.970/1973, ajustado RG e Conteúdo Completo para não sugerir que a existência de feridos seja condição autônoma para a remoção dos veículos. A redação separa a remoção imediata de pessoas lesionadas da condição expressa dos veículos (estar no leito da via pública e prejudicar o tráfego) e lembra que, sem vítima, o art. 178 do CTB também incide quando a retirada for necessária à segurança e à fluidez.
- Os três capítulos de RG e os três de CC do M33 mantêm os títulos e escopo originais. HTML validado sem aninhamento inválido de parágrafos; arquivo fonte e projeção sincronizados. Checklists/questões existentes não foram criados ou alterados.
- Fontes primárias conferidas: Lei nº 5.970/1973 — https://legis.senado.leg.br/norma/547846/publicacao/15644181 ; CTB — https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm ; CPP — https://www.planalto.gov.br/ccivil_03/decreto-lei/del3689compilado.htm .
- M33 RG/CC considerado finalizado quanto ao escopo desta etapa; o módulo segue em preparação para a homologação geral do projeto.
- **Checkpoint:** M33 fonte, projeção e este registro salvos localmente; sincronização na PR #425 após o commit.

## Correção de sincronização — M11 fonte canônica (30/11/2026)
- A checagem automatizada de paridade entre os 33 arquivos-fonte e suas projeções encontrou que o Conteúdo Completo e um capítulo de Revisão Guiada do M11 já continham a formulação corrigida da Resolução CONTRAN nº 1.020/2025 na projeção, mas a fonte canônica preservava texto anterior.
- Recuperado no arquivo-fonte o texto da projeção em RG e CC: CNH/ACC é expedida automaticamente ao fim do prazo da PPD mesmo sem decisão administrativa definitiva; se a decisão posterior confirmar infração impeditiva, o documento é cancelado de ofício e o processo deve ser reiniciado. Mantido o aprofundamento canônico sobre requisitos das categorias C/D/E, exames e validade; fonte e projeção agora coincidem nas 240 seções RG/CC.
- Não foi necessário recuperar os SHAs informados (não encontrados); esta correção foi reconstruída com segurança a partir da projeção versionada na própria branch e do cotejo normativo já registrado.
- **Checkpoint:** M11 canônico e este relatório. Validação de paridade: 240/240 seções idênticas entre fonte e projeção; sem alterações AMC/GMF.



## Lote M22 — vistoria veicular e SISV (30/11/2026)
- Atualizados Revisão Guiada e Conteúdo Completo com cotejo da Resolução CONTRAN nº 1.032/2026, publicada em 28/10/2026: hipóteses obrigatórias, exceções, instituição do SISV, relação entre vistoria eletrônica e física e diferença para inspeção de segurança/CSV.
- Registradas a revogação das Resoluções nº 941/2022 e 977/2022, a alteração do art. 7º da Res. nº 1.027/2026 e a transição por Unidade da Federação até operação integrada do SISV ou os prazos regulamentares. O texto distingue vigência normativa de disponibilidade operacional local.
- Fonte canônica e projeção sincronizadas; 3 capítulos RG e 3 CC preservados. Verificação JSON e igualdade das seções RG/CC entre fonte e projeção passaram localmente antes da indisponibilidade do ambiente de execução.
- Fonte primária: Resolução CONTRAN nº 1.032/2026, arts. 1º–3º, 35–37 e 67–73 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/resolucao10322026.pdf/@@display-file/file
- M22 permanece em preparação; o cotejo integral do Anexo I técnico e dos manuais de operação do SISV ainda é necessário antes de homologação. AMC/GMF e campos fora de RG/CC não foram alterados. Nenhuma publicação em produção.
- **Checkpoint M22:** atualizado no branch da PR #425 neste lote.



## Lote M23 — equipamentos de quadriciclos (01/12/2026)
- Cotejada a Resolução CONTRAN nº 1.022/2026 no texto oficial e integrada ao M23: quadriciclos usam os equipamentos previstos na Res. 993/2023 e também os requisitos adicionais do art. 7º (diferencial, suspensão independente e airbag frontal nos modelos com cabine fechada). Registrada a exceção específica de ABS/CBS para quadriciclo elétrico com cabine fechada.
- Atualizados RG/CC e histórico normativo, com indicação de que a Res. 1.022/2026 revogou a 573/2015 e alterou o anexo da Res. 985/2022. Texto distingue a exceção técnica das demais categorias e remete à classificação L6/L7.
- Fonte e projeção sincronizadas; número de capítulos RG/CC preservado; sem questões, Lei em Dia, imagens ou filtros criados. AMC/GMF e produção não foram alterados.
- Fonte primária: Resolução CONTRAN nº 1.022/2026, arts. 2º, 7º–8º e Anexo I — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/resolucao10222026c.pdf/@@display-file/file
- M23 continua em preparação; permanecem necessárias as verificações finais do Anexo I da Res. 993/2023 por tipo de veículo, dos anexos de iluminação e da regulamentação metrológica do cronotacógrafo.
- **Checkpoint M23:** fonte, projeção e relatório atualizados neste lote.



## Lote M24 — atualização de free flow e cotejo dirigido (01/12/2026)
- Cotejados os dispositivos relevantes da Res. 960/2022, alteração 989/2022, Res. 973/2022 e alterações 986/2022, 1.012/2024 e 1.013/2024, além das Res. 798/2020 e 804/2020. A revisão dirigida não encontrou contradição material adicional nos trechos de películas, medidores de velocidade e sinalização examinados.
- Conteúdo Completo e histórico normativo atualizados para o regime free flow: Res. 1.028/2026 aprovou a Deliberação 277/2026; a transição excepcional de 200 dias terminou em 16/11/2026. Desde 17/11/2026, a regra ordinária prevê 30 dias contados da confirmação de processamento da passagem junto à Senatran. O texto não apresenta a transição encerrada como regra atual nem altera a Revisão Guiada.
- Fonte e projeção atualizadas; 3 capítulos RG/CC preservados. AMC/GMF, checks, questões, Lei em Dia e demais modos não foram alterados.
- Fontes oficiais: Res. CONTRAN nº 1.028/2026 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/resolucao10282026.pdf/@@display-file/file; Deliberação nº 277/2026 — https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/deliberacoes/Deliberacao2772026.pdf; comunicação oficial sobre encerramento do período — https://www.gov.br/transportes/pt-br/assuntos/noticias/2026/11/free-flow-registra-120-milhoes-de-pagamentos-durante-periodo-de-transicao .
- M24 permanece em preparação enquanto as tabelas integrais dos anexos de sinalização e o MBFT aplicável não forem aprovados.
- **Checkpoint M24:** fonte, projeção e relatório salvos na branch PR #425 neste lote.


## Lote M25 — pesos, dimensões, CVC e autorizações (01/12/2026)
- Cotejo dirigido da Res. CONTRAN nº 882/2021 e alterações relevantes (Deliberações 250/2021 e 270/2023; Resoluções 899/2022, 994/2023, 1.005/2024 e 1.015/2024), além dos regimes especializados de CTV/CTVP (Res. 735/2018) e CVC de cana-de-açúcar (Res. 872/2021, alterada pelas Res. 974/2022 e 990/2023).
- Corrigida a definição pedagógica da AE: não é uma autorização geral para veículos antigos; aplica-se às hipóteses específicas da Res. 882/2021. Esclarecido que 57 t não é teto geral para toda CVC; o PBTC varia com configuração, limites técnicos e norma aplicável.
- Revisão Guiada e Conteúdo Completo distinguem CVC, CTV/CTVP, AET e AE; registram a relação entre autorização, conjunto/rota/prazo, responsabilidade por danos e restrições sazonais da PRF.
- Fonte e projeção sincronizadas; três capítulos RG e três CC preservados. Nenhuma produção de questões, Lei em Dia, imagens ou filtros; AMC/GMF não foram alterados.
- Fontes oficiais: índice CONTRAN (https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-Senatran/resolucoes-contran); Res. 882/2021 (https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao8822021.pdf); Res. 1.005/2024 (https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao10052024.pdf/@@download/file); Res. 735/2018 (https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/resolucao7352018.pdf); PRF — restrições 2026 (https://www.gov.br/prf/pt-br/seguranca-viaria/restricao-de-trafego/restricao-de-trafego-2026).
- M25 permanece em preparação: falta o cotejo integral dos anexos/tabelas de cada configuração de CVC e dos requisitos detalhados de CTV/CTVP e AET/AE antes de homologação.
- **Checkpoint M25:** fonte, projeção e relatório de progresso salvos neste lote na PR #425.


## Lote M26 — carga, transporte escolar e serviços remunerados (01/12/2026)
- Cotejados no catálogo oficial o status das Resoluções 943/2022, 945/2022, 946/2022, 955/2022 e 508/2014; conferidos trechos oficiais sobre amarração, transporte alternado de passageiros/cargas em mototáxi/motofrete, carga externa, granel e passageiros em compartimento de carga.
- Confirmada a proibição de usar cordas como dispositivo de amarração, com exceção restrita à lona quando cabível; a regra especial da Res. 946/2022 permite cordas no transporte de cana inteira entre 1,50 m e 3,00 m, e o texto não generaliza essa exceção para outras cargas.
- Especificada na Revisão Guiada e no Conteúdo Completo a condição geográfica da Res. 508/2014: mesmo município ou municípios limítrofes, sem linha regular de ônibus, além de autorização precária e requisitos técnicos. Art. 107 do CTB integrado como regra geral de segurança do transporte coletivo, sem confundir com autorização escolar.
- Fonte/projeção sincronizadas; três capítulos RG e três CC preservados. Nenhuma questão, Lei em Dia, imagem ou filtro criado; AMC/GMF e produção não alterados.
- Fontes oficiais: CTB compilado (https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm); Res. 943, 945, 946 e 955/2022 e Res. 508/2014 (URLs registradas no arquivo M26); catálogo CONTRAN (https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-Senatran/resolucoes-contran).
- M26 continua em preparação até concluir o cotejo integral dos anexos técnicos e cruzar as tipificações do MBFT correspondentes aos casos ensinados.
- **Checkpoint M26:** fonte, projeção e relatório de progresso salvos neste lote na PR #425.


## Lote M27 — formação, habilitação e documentos de condutores (01/12/2026)
- Cotejados os arts. 140–160 do CTB e os pontos ensinados da Res. CONTRAN nº 1.020/2025, vigente e sucessora da Res. 789/2020, inclusive curso teórico sem carga mínima predefinida, mínimo de duas horas práticas nas hipóteses aplicáveis, exame teórico com 20 acertos, PPD, decisão administrativa definitiva e reconhecimento de habilitação estrangeira. Os capítulos conferidos mantêm-se coerentes com os textos oficiais consultados.
- Confirmada a alteração posterior do art. 144 do CTB pela Lei nº 15.503/2026: exceção de categoria B para veículo elétrico ou híbrido de tração predominantemente elétrica com PBT até 4.250 kg, sujeita a eventuais critérios adicionais do CONTRAN. Registrado também que a prorrogação da Res. 1.033/2026 abrange documentos CNH/ACC com vencimento de 05/06 a 08/12/2026, regra excepcional e com janela delimitada.
- Fonte e projeção sincronizadas, sem alteração dos capítulos pedagógicos existentes; três capítulos RG/CC. Nenhuma questão, Lei em Dia, imagem ou filtro produzido. AMC/GMF e produção não alterados.
- Fontes oficiais: CTB compilado; Res. 1.020/2025; Lei 15.503/2026; Res. 1.033/2026; índice oficial CONTRAN.
- M27 segue em preparação enquanto não for completada a conferência de todos os anexos, hipóteses transitórias e dispositivos do MBFT usados em exemplos de fiscalização.
- **Checkpoint M27:** arquivos de conteúdo e relatório salvos na PR #425.


## Lote M28 — álcool, velocidade e fiscalização (01/12/2026)
- Cotejados os arts. 165, 165-A, 218, 269, 276–277, 280–281 e 306 do CTB; Res. CONTRAN 1.031/2026 e transição do Anexo da Res. 985/2022; e Res. 798/2020 alterada pela 804/2020. O catálogo oficial confirma as vigências examinadas.
- Confirmadas as regras da Res. 1.031/2026: teste passivo apenas triagem; recusa sem pelo menos dois sinais segue art. 165-A, com pelo menos dois sinais incide art. 165; sem autuações simultâneas na mesma abordagem; etilômetro sujeito a aprovação/verificação metrológica; aparelhos para outras substâncias precisam de certificação SBAC por organismo acreditado pelo Inmetro e dão resultado qualitativo. Anexo atualizado do MBFT está em vigor após o prazo de 60 dias.
- Conteúdo Completo atualizado para explicitar a certificação do aparelho para outras substâncias; escopo jurídico do módulo ampliado para incluir os arts. 280–281 e 306, já abordados nos capítulos. RG e capítulos existentes mantidos; 3 RG e 3 CC.
- Fonte/projeção sincronizadas. Nenhuma questão, Lei em Dia, imagem ou filtro criado; AMC/GMF e produção não alterados.
- Fontes oficiais: CTB compilado; Res. 1.031/2026 e notícia explicativa do Ministério dos Transportes; Res. 798/2020 e 804/2020; catálogo oficial CONTRAN.
- M28 segue em preparação enquanto a comparação integral da ficha MBFT aplicável e dos anexos técnicos de velocidade for concluída.
- **Checkpoint M28:** conteúdo e progresso salvos na PR #425.


## Lote M29 — tempo de direção e descanso (01/12/2026)
- Cotejados CTB, arts. 67-A a 67-E e 230, XXIII e § 1º, Res. CONTRAN 525/2015 e a decisão/embargos na ADI 5.322. Confirmado o campo da Res. 525/2015, inclusive transporte escolar, passageiros acima de 10 lugares e carga com PBT superior a 4.536 kg; regras de direção contínua e pausas variam conforme carga ou passageiros.
- Confirmada a classificação do art. 230, XXIII: infração média, multa e retenção para cumprimento do descanso; reincidência da mesma infração em 12 meses converte a penalidade em infração grave. Os efeitos ex nunc das disposições trabalhistas invalidadas pela ADI começam na publicação da ata do mérito em 12/07/2023; foram mantidas separadas as consequências trabalhistas da fiscalização de trânsito.
- Removida duplicação literal na Revisão Guiada do capítulo 1; os capítulos de Conteúdo Completo já distinguiam direção, descanso e efeitos da ADI. Fonte e projeção sincronizadas; 3 capítulos RG/CC mantidos.
- Nenhuma questão, Lei em Dia, imagem ou filtro criado; AMC/GMF e produção não alterados.
- Fontes oficiais: CTB compilado; Res. 525/2015 (Ministério dos Transportes); STF, ADI 5.322 e embargos.
- M29 continua em preparação enquanto o cotejo integral do MBFT aplicável e dos anexos de controle documental não for fechado.
- **Checkpoint M29:** conteúdo e progresso salvos na PR #425.


## Lote M30 — segurança viária e campanhas educativas (01/12/2026)
- Cotejados CTB arts. 74–79, 326 e 326-A, calendário atual da SENATRAN e cadeia de atos anteriores. Confirmadas a Semana Nacional de Trânsito (18–25 de setembro) e a mensagem publicada pela SENATRAN para 2026: “Desacelere. Seu bem maior é a vida.”
- Encontrada divergência oficial no identificador do calendário 2026: a página SENATRAN atribui o texto à “Resolução 1.014, de 14/10/2025”, enquanto o índice oficial do CONTRAN registra a Res. 1.014, de 14/10/2024, como calendário de 2025. Não foi localizado, nesta conferência, o ato correspondente no DOU. Conteúdo alterado para não apresentar o número duvidoso como confirmado; pendência jurídica explicitada e M30 continua não homologado até o cotejo no DOU.
- Revisão Guiada e Conteúdo Completo preservam os capítulos e o calendário oficial; número do ato omitido como fato confirmado. Mantida a correção sobre a revogação da LC 207/2024 pela LC 211/2024.
- Fonte/projeção sincronizadas; nenhuma questão, Lei em Dia, imagem ou filtro criado. AMC/GMF e produção não alterados.
- Fontes oficiais: calendário SENATRAN 2026 (https://www.gov.br/transportes/pt-br/assuntos/transito/senatran/calendario-de-campanhas-educativas-de-transito-2026); índice CONTRAN (https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-Senatran/resolucoes-contran); CTB; LC 211/2024.
- **Checkpoint M30:** conteúdo e relatório salvos na PR #425.


## Lote M31 — sinistros, danos e regularização veicular (01/12/2026)
- Cotejados CTB arts. 176–178, 230, VIII, 279-A, 123, §1º, 126 e 240; Lei 5.970/1973; Res. CONTRAN 810/2020 e alteração 851/2021. Conferidos os Anexos I–IV: limites DPM/DMM/DGM por categoria, definição de “NA”, registros fotográficos, avaliação de caminhões/chassis e categorias próprias para ônibus/micro-ônibus.
- Confirmados prazos/documentos: BAT e imagens; envio da restrição em até 60 dias do sinistro; lançamento em até 10 dias úteis após recebimento; desbloqueio de DMM mediante documentos/reparo/CSV/vistoria; recurso com 90 dias, apreciação em 15 dias úteis, atendimento a convocação em 10 dias úteis e aprovação tácita após 60 dias nas condições do art. 9º; transferência conforme art. 14 alterado pela Res. 851/2021 e sistemas estaduais adequados.
- Revisão Guiada já diferenciava deveres dos arts. 176–178 e a hipótese restrita de remoção da Lei 5.970/1973. Conteúdo Completo aprofundado para incluir veículos sinistrados antes do cadastro, roubados/furtados com avaria e veículos transportados envolvidos em sinistro, nos termos dos arts. 11–13 da Res. 810/2020.
- Fonte e projeção sincronizadas; capítulos existentes e modos alheios preservados. Nenhuma questão, Lei em Dia, imagem ou filtro criado; AMC/GMF e produção não alterados.
- Fontes oficiais: CTB compilado; Lei 5.970/1973; Res. 810/2020 (https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao8102020.pdf/@@display-file/file); Res. 851/2021 (https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao8512021.pdf); índice oficial CONTRAN.
- M31 permanece em preparação até a checagem do MBFT em todos os tipos ensinados, uma revisão pedagógica final da projeção e o ciclo de validação global.
- **Checkpoint prioritário M31:** fonte, projeção e progresso salvos nesta rodada da PR #425.


### Correção de metadados do checkpoint M31
- Corrigida a lista de artigos no campo `legalScope.articles` e no parágrafo de auditoria: o M31 trata de CTB arts. 123, § 1º, 126, 176–178, 230, VIII, 240 e 279-A; referências aos arts. 67-A–67-E e 74–79 não pertencem a este módulo. O corpo pedagógico permanece inalterado por esta correção.
- Fonte e projeção M31 sincronizadas novamente; checkpoint corrigido na mesma PR.


## Lote M32 — capacetes, retenção infantil e vagas especiais (01/12/2026)
- Conferidos CTB arts. 54–55, 64, 168, 181–182 e 244; Res. 940/2022, 819/2021, 965/2022 e 1.012/2024; parâmetros de classificação da Res. 996/2023; e a Res. 1.022/2026 para quadriciclos. Índice oficial não indica revogação das Resoluções 819/2021 ou 940/2022.
- Confirmadas as regras de viseira/óculos, viseira cristal à noite, proibição de película e exceção de capacete para triciclo/quadriciclo com cabine fechada. A Res. 1.022/2026 foi acrescentada como referência de segurança/circulação dos quadriciclos, sem confundi-la com capacete ou afirmar que revogou a 940/2022.
- Validada a faixa de aplicação do art. 64 e da Res. 819, inclusive dispensa das exigências específicas de DRC até 7 anos e meio nos veículos listados; credenciais físicas/digitais para vagas especiais e validade transitória das antigas credenciais sem prazo até 31/05/2027 conforme a Res. 1.012/2024.
- Metadados de escopo e referências atualizados; fonte/projeção sincronizadas. Nenhuma questão, Lei em Dia, imagem ou filtro criado; AMC/GMF e produção não alterados.
- M32 continua em preparação até cotejar cada ficha do MBFT dos arts. 168, 181–182 e 244, além do teste global da projeção.
- **Checkpoint M32:** conteúdo e progresso salvos nesta rodada da PR #425.


## Lote M33 — Lei nº 5.970/1973 (01/12/2026)
- Revisão Guiada e Conteúdo Completo cotejados com o texto oficial da Lei nº 5.970/1973, arts. 1º, parágrafo único, e 2º; CTB arts. 176, 178, 279 e 279-A; e CPP para identificar a exceção que a lei expressamente estabelece.
- Confirmados competência da autoridade/agente policial que primeiro toma conhecimento, remoção sem exame prévio nos pressupostos legais, conteúdo mínimo do boletim e vigência desde publicação. O material não converte a autorização em remoção automática nem em conclusão de responsabilidade pelo acidente.
- Mantida a leitura da condição “no leito da via pública e prejudicando o tráfego” conforme a redação da lei; a aplicação a cada cenário deve considerar a situação concreta e os demais deveres do CTB. O art. 178 do CTB para sinistro sem vítima continua como referência própria quando a retirada for necessária à segurança e à fluidez.
- Fonte e projeção sincronizadas; 3 capítulos RG e 3 CC. Nenhuma questão, Lei em Dia, imagem ou filtro criado. AMC/GMF e produção não alterados.
- Fontes oficiais: Planalto (Lei 5.970/1973 e CTB), Senado Federal (texto/publicação), CPP compilado.
- **M33 concluído no plano de conteúdo;** permanece em preparação somente até a revisão global e homologação da biblioteca.
- **Checkpoint M33:** fonte, projeção e progresso salvos na PR #425.


## Correção de estado — M01 e glossário (01/12/2026)
- O glossário canônico do Anexo I está concluído: 126/126 entradas, conforme os checkpoints de 30/11; nenhum verbete foi refeito neste lote.
- Corrigido o status do arquivo-fonte M01, que ainda dizia “pending_complete_glossary”. O estado agora registra revisão jurídica/pedagógica em andamento, glossário concluído e integração ao runtime pendente.
- Atualizada a data de cotejo do CTB para 01/12/2026. A projeção do leitor continua espelhando os capítulos de Revisão Guiada e Conteúdo Completo; a revisão final M01–M04 segue pendente até conferir cada dispositivo e a pedagogia.
- Fonte primária de cotejo: CTB compilado no Planalto (arts. 1º–67), acessado em 01/12/2026. Não foi reaberta nenhuma produção de questões, Lei em Dia, imagens ou filtros.
- Checkpoint gravado na PR #425; sem alterações em AMC/GMF e sem publicação em produção.


## Lote de revisão M01–M04 — 01/12/2026
- Revisão dirigida jurídica e pedagógica dos arts. 1º–67 do CTB (M01–M04), com leitura das seções completas e conferência da projeção entregue ao leitor. M01–M04: títulos, escopos, contagens e referências foram preservados; fonte e projeção têm paridade exata em Revisão Guiada e Conteúdo Completo.
- Conferidos especialmente: incidência territorial e definições legais (arts. 1º–4º); composição e competências do SNT, circunscrição municipal/rodoviária e convênios (arts. 5º–25-A); regras de preferência, ultrapassagem e manobras (arts. 26–41); velocidade, estacionamento, motocicletas, bicicletas, transporte infantil, cinto e competições (arts. 42–67). O texto vigente do CTB foi consultado no Planalto.
- Para transporte de crianças, conferidos os arts. 2º–4º e o Anexo da Resolução CONTRAN nº 819/2021 em fonte oficial. Não foi encontrada divergência material nos trechos pedagógicos auditados; não acrescentei conteúdo redundante.
- Corrigidos os metadados de revisão e data de cotejo dos arquivos-fonte M01–M04. O glossário Anexo I permanece concluído em 126/126; não foi refeito. Nada foi produzido em questões, Lei em Dia, imagens ou filtros.
- Verificação estrutural remota M01–M21: todos os 21 pares fonte/projeção foram parseáveis; paridade exata das seções RG/CC nos 21; referências em todos os capítulos; nenhum dos modos fora do escopo foi encontrado como campo na projeção pública. Esta verificação estrutural não substitui revisão substantiva dos módulos M05–M21.
- Fonte primária: CTB compilado, https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm ; Resolução CONTRAN nº 819/2021, https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao8192021.pdf .
- Checkpoint M01–M04 salvo nesta PR; AMC/GMF não tocados; produção não alterada.


## Ajuste técnico e jurídico M09 — 01/12/2026
- Conferida a atualização recente da Resolução CONTRAN nº 1.027/2026, incluindo as três modalidades de transferência e a revogação das Resoluções 809/2020, 817/2021 e 999/2023. O conteúdo já distinguia a escrituração RENAVE da transferência e não exigiu reescrita.
- Corrigido o registro bibliográfico que armazenava a URL da Res. 1.027/2026 como texto solto; agora tem título, URL, data de cotejo e escopo estruturados. A fonte do CTB e a Res. 1.026/2026 também foram cotejadas em 01/12/2026.
- Fonte primária: catálogo oficial CONTRAN e comunicação oficial sobre transferência eletrônica: https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-Senatran/resolucoes-contran e https://www.gov.br/transportes/pt-br/assuntos/noticias/2026/copy_of_08/contran-regulamenta-transferencia-eletronica-de-veiculos .
- Fonte M09 e progresso sincronizados na PR #425. Nenhuma outra disciplina foi modificada.


## Atualização normativa M10 — 01/12/2026
- A revisão do módulo de licenciamento identificou norma superveniente relevante ausente: Resolução CONTRAN nº 1.027/2026, que normatiza registro, licenciamento e transferência e revoga as Resoluções nº 809/2020, 817/2021 e 999/2023.
- Acrescentado o vínculo legal à Revisão Guiada e ao Conteúdo Completo do M10. A distinção permanece clara: o art. 130 do CTB fundamenta o licenciamento anual; a Res. 1.027/2026 disciplina procedimentos e documentos.
- Normalizados também os registros bibliográficos anteriormente guardados como texto simples, incluindo a Constituição Federal e a MP nº 1.360/2026.
- Fonte/projeção sincronizadas; 4 capítulos RG e 5 CC preservados. Fontes primárias: CTB compilado e Resolução CONTRAN nº 1.027/2026, https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/resolucao10272026.pdf ; catálogo oficial https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-Senatran/resolucoes-contran .
- Checkpoint M10 salvo na PR #425; AMC/GMF preservados; sem questões, Lei em Dia, imagens ou filtros.

- Revisão pós-gravação do M10: corrigida a marcação HTML das inserções para manter parágrafos fechados e a Resolução nº 1.027/2026 visível nas referências dos dois capítulos. Fonte/projeção seguem com paridade exata.


## Atualização normativa cruzada M14/M18 — 01/12/2026
- Conferida a Resolução CONTRAN nº 1.031/2026, vigente para os procedimentos de fiscalização de álcool/outras substâncias nos arts. 165, 165-A, 276 e 277; o próprio Ministério informa que não cria infração nem altera penalidades do CTB e que as fichas alteradas do MBFT têm vigência diferida de 60 dias.
- Incluída referência curta em Revisão Guiada e Conteúdo Completo do M14 e M18. O tratamento detalhado dos procedimentos permanece no M28, evitando repetição.
- Fonte/projeção atualizadas nos dois módulos. Fonte oficial: https://www.gov.br/transportes/pt-br/assuntos/transito/noticias/2026/copy_of_08/contran-atualiza-regras-da-lei-seca-e-procedimentos-de-fiscalizacao .
- Checkpoint M14/M18 salvo; nenhuma questão, Lei em Dia, imagem ou filtro criado. AMC/GMF preservados; produção inalterada.


## Revisão M11 — habilitação (01/12/2026)
- Conferidos os arts. 140–160 do CTB, a Resolução CONTRAN nº 1.020/2025 (arts. 48–51 sobre PPD e expedição automática da CNH/ACC) e as Leis nº 15.428/2026 e 15.503/2026 citadas no módulo.
- Mantida a correção já recuperada na fonte canônica: CNH/ACC substitui automaticamente a PPD ao final de um ano; eventual confirmação posterior de infração impeditiva gera o tratamento administrativo subsequente previsto na resolução, sem ensinar suspensão obrigatória da expedição enquanto o processo estiver pendente.
- Normalizados título, URL, data e escopo das fontes oficiais e incluída a Res. 1.020/2025 nas referências visíveis de RG/CC. Fonte/projeção sincronizadas; 4 capítulos em cada modo.
- Fontes oficiais: CTB compilado; Resolução CONTRAN nº 1.020/2025, https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao10202025.pdf ; Leis nº 15.428/2026 e 15.503/2026.
- Checkpoint M11 salvo na PR #425, sem alterações nos modos fora do escopo.


## Verificação estrutural integrada — 01/12/2026
- Releitura remota dos 33 pares de módulos após os últimos lotes: 66 arquivos JSON parseáveis; as seções Revisão Guiada e Conteúdo Completo coincidem exatamente entre fonte e projeção nos 33 módulos; cada capítulo tem referências.
- Checagem de marcação HTML em todos os capítulos: tags p, section, table, thead, tbody, tr, td, th, div e figure equilibradas; nenhum erro encontrado. A projeção não expõe campos superiores de questões, Lei em Dia ou filtros.
- Glossário do Anexo I permaneceu íntegro e sem alteração; escopo da checagem: arquivo canônico, não nova produção de verbetes.
- Esta validação é estrutural e remota. Não substitui a revisão substantiva M05–M08, M12–M13, M15–M17 e M19–M21, nem os anexos pendentes indicados nos checkpoints; testes de runtime e preview integrado ainda serão reavaliados no fechamento.
- Checkpoint gravado nesta PR; nenhuma publicação em produção.


## Revisão complementar — M08 e Resolução CONTRAN nº 1.023/2026 (01/12/2026)
- Cotejada a Resolução CONTRAN nº 1.023, de 26/06/2026, publicada no DOU em 03/07/2026 e listada como em vigor no índice oficial. O ato define veículos automotores de uso exclusivo fora de estrada para emprego recreativo, esportivo ou turístico; em regra proíbe sua circulação em vias públicas, admitindo exceção somente por autorização do órgão com circunscrição, com estudo técnico e ato normativo, além de requisitos de registro, habilitação, segurança e operação. UTV/ATV dispensam placa dianteira; a resolução exclui o transporte recreativo de passageiros regulado pela Res. 813/2020.
- Inserida referência didática curta na Revisão Guiada e explicação delimitada no Conteúdo Completo do capítulo de classificação do M08, sem generalizar a regra para qualquer veículo fora de estrada. Check e campos fora de RG/CC preservados; fonte e projeção sincronizadas.
- Fonte primária: Resolução CONTRAN nº 1.023/2026, especialmente arts. 1º–6º e 8º–10º; índice oficial CONTRAN/SENATRAN.
- Validação remota: JSON válido; 5 capítulos RG e 5 CC; paridade exata entre fonte e projeção em RG, CC, fontes e Check. Status do módulo permanece em revisão; esta correção pontual não equivale à auditoria completa de todos os atos M08.
- **Backup/checkpoint:** commits M08 `01cf08cb6246c8859b4f6e2bfde6ced4e696581b` (fonte) e `25baf87ef4e3ca3bb006442df86545f06c13da1f` (projeção). Sem alteração de AMC/GMF e sem publicação em produção.

## Revisão jurídica e pedagógica — M05–M07 (01/12/2026)
- M05: conferidos arts. 67-A a 67-E, distinção entre motorista e atividade abrangida, dispositivos revogados/vetados, pausas distintas para carga e passageiros, teto de 5h30 contínuas, descanso de 11h e hipóteses distintas dos §§ 2º e 8º do art. 67-C. O texto da ADI 5.322 e dos embargos foi cotejado com o STF; a eficácia ex nunc desde a publicação da ata de mérito (12/07/2023) e a autonomia coletiva permanecem descritas no Conteúdo Completo.
- M06: cotejados arts. 68 a 73. Corrigida a generalização da regra de travessia: fora de interseção, sem faixa/passagem, cruza perpendicularmente ao eixo da via; em interseção sem faixa, atravessa na continuação do passeio (art. 69, I e III). A preferência na faixa, o semáforo, o limite de 50 metros e os deveres de proteção/resposta do órgão foram conferidos.
- M07: cotejados arts. 74 a 95, inclusive campanhas (arts. 74–79), publicidade educativa e o art. 77-F vetado, classes/hierarquia da sinalização, insuficiência de sinal, obstáculos, polos geradores e permissão/sinalização/aviso de obras e eventos. Nenhuma outra divergência material foi identificada nesta revisão dos textos ensinados.
- Fontes primárias: CTB compilado no Planalto; STF, processo e embargos da ADI 5.322. M05–M07 permanecem em revisão global, sem homologação integral de todos os atos e anexos associados.
- Check Final e demais campos fora de Revisão Guiada/Conteúdo Completo foram preservados. Validação remota: JSON válido; RG/CC e escopo com paridade fonte/projeção em 3/3 módulos; checks preservados.
- **Backup/checkpoint:** M05 fonte/projeção `59003c35383da22ecad2578062e5f8d7e6522794` / `94d627ad5f7281e421a53b0c25f1c948f46459bd`; M06 `fcdb3ef1ccc4870a39426e49b081c18f6b5f2831` / `4c29e52ef83d5685193a05c91490d62b6b4f6aae`; M07 `ed8a2f0a31485cd9a4e3e0346382ea5d77ac31c8` / `2a31d354e256f52e563e12bade8502786f6e9357`. Sem alteração de AMC/GMF e sem publicação em produção.

## Auditoria de tabelas e revisão pedagógica — M12–M13 (01/12/2026)
- Conferidas as tabelas existentes dos arts. 184–220 (M12) e 181–183 (M13) contra o CTB compilado: conduta descrita, natureza, valor-base/pontos, multiplicadores quando expressos, penalidade/medida e exceções explicitadas. As tabelas foram preservadas como base e não recriadas. A conferência dos códigos e procedimentos detalhados do MBFT continua pendente.
- Encontrado no M12, art. 187, II: a linha corretamente dizia que o inciso foi revogado, mas ainda exibia natureza média, R$ 130,16 e quatro pontos, o que podia ser lido como enquadramento vigente. A célula foi corrigida para registrar que não há natureza, multa ou pontuação vigentes nesse inciso. O Planalto confirma expressamente a revogação pela Lei nº 9.602/1998.
- A Revisão Guiada do M12 teve seus lembretes genéricos repetidos substituídos por critérios de análise específicos por bloco, sem alterar os dados das tabelas, Check Final ou outros campos. M13 não exigiu nova correção material nesta passagem.
- Fonte primária: CTB compilado no Planalto, especialmente arts. 181–220 e Anexo I; a validação não conclui auditoria do MBFT, Anexo II ou de todas as alterações regulamentares operacionais.
- Validação remota: JSON válido; tabela M12 com 74 linhas de infrações e tabela M13 com 30 linhas; fonte/projeção com paridade exata em RG, CC, escopo e fontes; checks preservados nos dois módulos.
- **Backup/checkpoint:** M12 fonte/projeção `2ea89e8a1daa9d20a20cd2496b659662d4fa3ed1` / `59f1448aeb83addc5407c964a17c6d7090042d73`; M13 `e06b38e79e5f413d7d97db66c256143ffa1c0d2c` / `ccfe0879df575a451d276a4a1426a5511a46a13a`. Sem alterações de AMC/GMF e sem publicação em produção.

## Auditoria jurídica/pedagógica — M15–M17 (01/12/2026)
- M15: conferidas as 56 linhas de enquadramento dos arts. 221–234 contra o CTB compilado, com foco nos verbos dos tipos, natureza, valores, medidas e exceções; conferidos em especial os cálculos do art. 231, V (faixas por excesso total e cobrança por bloco de 200 kg ou fração) e as faixas de natureza do art. 231, X por excesso de CMT. Nenhuma divergência material nova foi identificada nesta passagem. A resolução integral do MBFT e seus códigos operacionais continua pendente.
- M16: conferidas as 61 linhas existentes relativas aos arts. 161 e 234–255, inclusive células históricas/vetadas, consequências e distinção entre tipos. Os dispositivos revogados ou vetados já aparecem sem natureza, valor ou pontos vigentes; não foi necessária nova alteração tabular nesta passagem.
- M17: CTB arts. 256–268-A cotejados com o Planalto e a Lei nº 15.428/2026. Ajustada formulação da lista de penalidades: o art. 256 separa cassação da CNH e cassação da Permissão para Dirigir; removida a expressão ambígua que agrupava CNH/PPD antes de repetir a Permissão. Os limites de pontos, advertência do art. 267 e condição de exames do RNPC foram conferidos no texto compilado.
- Na RG do M16, os lembretes genéricos repetidos foram substituídos por critérios concretos de análise de documentos, transporte e bloqueio. Check Final e tabelas foram preservados.
- Fontes primárias: CTB compilado no Planalto; Lei nº 15.428/2026. A checagem de M15/M16 abrange as tabelas legais do CTB, não aprovação completa dos anexos MBFT, instruções de fiscalização ou dos módulos.
- Validação remota: JSON válido e paridade exata RG/CC/escopo/fontes/checks nas projeções dos três módulos; contagens de tabelas mantidas.
- **Backup/checkpoint:** M15 fonte/projeção `30d2f9c6122a8c48a12c092de37cce1b1cde497b` / `81072b3bc00d638f7d9e553fdb8ac3f863e0cb3b`; M16 `c8b4161856a278d5216da5c7181cbdaeb80824d4` / `03ccf21e4c07656eb18141f24f7cbc017426ced3`; M17 `2029fe256781e9eafd981c332b0eda9d1648f4f4` / `fb71fd77e32eea20f936d7c21d0fa03e15befb92`. AMC/GMF preservados; nenhuma publicação em produção.

## Auditoria jurídica/pedagógica — M19–M21 (01/12/2026)
- M19: cotejados arts. 280–290-A do CTB compilado. Corrigida atribuição errada ao art. 289-A: o dispositivo trata de prescrição da pretensão punitiva quando recursos não são julgados nos prazos do art. 285, § 6º, e do art. 289; não trata de divulgação de dados/decisões. O art. 290-A impede suspensão de prazos processuais salvo força maior comprovada conforme regulamento do CONTRAN. Removidos lembretes genéricos repetidos e referências duplicadas/obsoletas; referências curtas ao CTB foram mantidas ao final de cada capítulo.
- M20: cotejados os tipos/penas e teses citados no material com o CTB compilado, STF Tema 907 (RE 971.959) e STJ Súmula 575. Mantidas as distinções entre crime e infração administrativa; perigo concreto nos arts. 309 e 311, perigo abstrato no art. 310; elementos dos arts. 302–312-B, inclusive o alcance específico do art. 312-B e os demais requisitos da substituição penal.
- M21: revisados os dispositivos finais, vetos/revogações, regras transitórias, destinação das multas, art. 328 e atualização regulamentar da Res. CONTRAN nº 1.025/2026/Portaria SENATRAN nº 971/2026. O texto mantém prazos históricos separados das regras atuais e a guarda monitorada como condicionada, não automática. Nenhuma correção adicional foi identificada nesta passada.
- Check Final e dados fora de RG/CC preservados. Validação remota: JSON válido; paridade exata RG/CC/escopo/fontes/checks nas projeções de 3/3 módulos; M19 sem a falsa atribuição ao art. 289-A.
- Fontes primárias: CTB compilado no Planalto; STF, Tema 907; STJ, Súmula 575; índice CONTRAN/SENATRAN e Portaria 971/2026.
- **Backup/checkpoint:** M19 fonte/projeção `6b3863b4a691401769eafe24a79b5dd85cb5b175` / `a621b3f867c0ca7bb4df6184adb1de660f2fe041`; M20 `f0a40551c0cc11cac085f5379106804eb25515b6` / `9ec36c0009675778cada97ac9319a277a663b625`; M21 `66847e5f6a20397d9f6a52863f67784aa62080d8` / `41aa2202f3572aa65d2dcd025b0cdfc7b2db167e`. AMC/GMF preservados; nenhuma publicação em produção.

## Revalidação documental — M30 e M31 (01/12/2026)
- M30: reexaminadas as fontes oficiais do calendário de campanhas de 2026. A página SENATRAN 2026 contém o cabeçalho “Resolução CONTRAN nº 1.014, de 14 de outubro de 2025”, enquanto o catálogo CONTRAN e a publicação no DOU identificam a Resolução nº 1.014, de 14 de outubro de 2024, para o calendário de 2025. A página oficial da Semana Nacional de Trânsito 2026 confirma a mensagem institucional, mas não resolve a identificação do ato.
- Mantida a posição didática prudente: apresentar o calendário e a mensagem como informação institucional oficial; não ensinar “Res. 1.014/2025” como número normativo confirmado sem publicação própria corroboradora. RG/CC e metadados agora apontam claramente para a divergência e para as fontes oficiais que a demonstram.
- M31: cotejados novamente os arts. 176–178 e 279-A do CTB, a Lei nº 5.970/1973, os arts. 1º–14 e Anexos I–IV da Resolução CONTRAN nº 810/2020 e as alterações da Resolução nº 851/2021. Confirmados o limite da remoção sob a Lei 5.970 (pessoas lesionadas e veículos no leito da via pública que prejudiquem o tráfego, autorizada pela autoridade/agente que primeiro souber do fato, com boletim circunstanciado), os critérios por categoria, o cômputo de “NA”, prazos de envio/registro, regularização, recurso, transferência e baixa. Não foi encontrada correção material adicional nos textos de RG/CC nesta conferência.
- Fonte/projeção M30 permanecem sincronizadas: RG, CC, escopo e fontes idênticos; três capítulos em cada modo. Check Final mantido sem alteração.
- Fontes oficiais conferidas: SENATRAN, Calendário 2026; SENATRAN, Calendário 2025; DOU, Res. 1.014/2024; SENATRAN, Semana Nacional 2026; Resoluções 810/2020 e 851/2021; Lei 5.970/1973 (Planalto/Senado); CTB compilado.
- **Backup/checkpoint M30:** commits fonte/projeção `694078504d2984a451576e8c19b6a8192b4a6791` / `210c771d31f3ec72d3d9c01cf5096fd1f4004e69`; blobs atuais `92910b3e90cb309dd3716886f01d14df4c124345` / `8665a5de5c5457b410b5edb5082ee89e60ce9fa0`.
- **Checkpoint M31:** revisão documental salva no relatório. Conteúdo-fonte e projeção permaneceram inalterados por não haver divergência material; RG/CC cotejados, Check preservado.
- M22–M32 continuam em revisão normativa global; este lote não equivale a validação integral de todos os anexos, códigos MBFT e prazos operacionais. Sem alterações AMC/GMF; nenhuma questão, Lei em Dia, imagem ou filtro criado; sem publicação em produção.


## Correção jurídica — M24, free flow (01/12/2026)
- No cotejo da Resolução CONTRAN nº 1.028/2026 e da Deliberação nº 277/2026 com a orientação oficial da ANTT, identifiquei uma nuance temporal que faltava no Conteúdo Completo: para passagens feitas durante a transição, aplicava-se o prazo mais favorável entre 16/11/2026 e 30 dias após a confirmação do processamento. A data de 16/11 não era vencimento universal para cada passagem.
- Acrescentei essa ressalva ao capítulo de fiscalização do M24. Mantive a regra ordinária de 30 dias para o regime após a transição. Revisão Guiada, Check Final, demais módulos e campos fora de RG/CC não foram alterados.
- Fontes oficiais: Deliberação CONTRAN nº 277/2026 e Resolução nº 1.028/2026; ANTT, “Perdeu o prazo para pagar o Free Flow?”, publicada em 23/11/2026 (https://www.gov.br/antt/pt-br/assuntos/ultimas-noticias-antt/perdeu-o-prazo-para-pagar-o-free-flow-saiba-como-regularizar-e-contestar-cobrancas-indevidas); Ministério dos Transportes, encerramento do período de transição (https://www.gov.br/transportes/pt-br/assuntos/noticias/2026/11/free-flow-registra-120-milhoes-de-pagamentos-durante-periodo-de-transicao).
- JSON parseável; Revisão Guiada e Conteúdo Completo conferidos entre fonte e projeção; Check Final preservado. M22–M32 ainda não estão homologados como lote integral. Sem alterações AMC/GMF e sem publicação em produção.

## Revalidação pontual — M27 e M32 (01/12/2026)
- M27: a Resolução CONTRAN nº 1.033/2026 aprova a Deliberação nº 279/2026, que prorroga excepcionalmente CNH e ACC com vencimento original entre 05/06/2026 e 08/12/2026. O texto do módulo já apresenta a regra como temporária e com a janela correta; não ampliei a exceção para vencimentos fora desse período.
- M32: cotejadas as regras ensinadas sobre capacetes e exceção para cabine fechada (Res. 940/2022), retenção de crianças e suas exceções (Res. 819/2021), credencial digital de estacionamento (Res. 1.012/2024) e classificações/circulação de bicicletas elétricas e autopropelidos (Res. 996/2023). A Res. 1.022/2026 foi mantida como regime específico dos quadriciclos, sem substituir a regra de capacete da Res. 940/2022. Não identifiquei correção material necessária nesses pontos.
- Escopo desta revalidação é limitado aos temas indicados; não equivale à conferência integral de todos os anexos técnicos, fichas do MBFT ou da resolução completa de cada módulo. M25–M29 ainda requerem cotejo integral antes da homologação de M22–M32.
- Fontes oficiais: Res. 1.033/2026 (https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/resolucao10332026.pdf/@@display-file/file); Res. 940/2022 (https://www.gov.br/transportes/pt-br/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao9402022.pdf); Res. 819/2021 (https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao8192021.pdf); Res. 1.012/2024 (https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao10122024.pdf); Res. 996/2023 (https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-contran/resolucoes/Resolucao9962023.pdf); índice oficial CONTRAN/SENATRAN.
