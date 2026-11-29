# Base Completa — relatório da Biblioteca Nacional de Legislação de Trânsito

Data de referência: 29/11/2026 (America/Fortaleza)  
PR: [#425 — Biblioteca compartilhada de Legislação de Trânsito](https://github.com/Diogooliveira-bot/central-de-estudos-2026/pull/425)  
Branch: `codex/biblioteca-legislacao-transito-prf`  
Estado: PR aberto/em rascunho; nenhuma publicação em produção.

## Marco desta sessão

Corrigidos pontos estruturais específicos do inventário e ampliado o M01. O M01 **continua reprovado para homologação final**: o glossário integral e sua explicação didática não estão concluídos; a hierarquia só foi verificada nos arts. 1º e 2º; os 389 artigos ainda não tiveram status jurídico auditado dispositivo por dispositivo; o runtime oficial ainda não consome a biblioteca.

## Inventário legal

Arquivo: `docs/architecture/transito-ctb-inventario-granular.json` (schema 3).

- 389 artigos continuam listados e distribuídos entre os módulos do CTB.
- 1.116 subdivisões extraídas continuam registradas: 428 parágrafos, 604 incisos e 84 alíneas, sujeitos à validação contextual.
- O art. 2º, parágrafo único, foi inserido no inventário granular com linha 22 da fonte oficial e hierarquia conferida.
- Hierarquia explícita validada nesta sessão: arts. 1º e 2º. Para os outros 387 artigos, o arquivo agora declara que a ordem da fonte foi extraída, mas a relação pai/filho permanece sem validação. Não se presume estrutura.
- O art. 1º, § 4º, está marcado como vetado. Situação por dispositivo nos outros artigos permanece pendente, sem presumir vigência.
- Todos os 124 rótulos detectados do Anexo I foram corrigidos para UTF-8 limpo. O termo “PATRULHAMENTO” está marcado como revogado conforme nota no texto compilado; os demais status continuam pendentes de cotejo individual.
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
- Questões: 10 de Revisão Guiada + 10 de Conteúdo Completo. Corrigidos ID inconsistente da questão RG 06, identificadores e capítulos canônicos; reescritas questões da revisão sobre competência e alcance subjetivo; ajustadas dificuldades superestimadas. Auditoria independente final: pendente; **0/20 aprovadas**.
- Artes: 1 SVG em produção, apenas referenciada pela Revisão Guiada; ainda não aprovada em visualização responsiva.
- Filtros Qconcursos: 0 validados e 0 inventados; continuam pendentes.
- Glossário Anexo I com 124 termos e respectivas definições legais atuais + explicações temáticas: pendente. A indexação nominal existente não é o glossário solicitado.

## Prévia isolada e limites de integração

- Criado `content/transito/m01-preview.html`: leitor isolado com modos RG, Conteúdo Completo, Lei em Dia e questões; navegação por capítulo; gravação de leitura por ID canônico no navegador; resposta comentada e aproveitamento calculado a partir das respostas da sessão; layout responsivo por CSS.
- A prévia não é o reader integrado da Central, não compartilha estado entre dispositivos/contas, e não altera o Edital Vertical.
- O mecanismo já existente `BC_PREVIEW_GUEST_TOKEN` foi configurado como segredo criptografado exclusivamente para Preview e restrito à branch deste PR. Ele só habilita sessão sintética de leitura, sem acesso a contas ou banco de alunos; Production não foi alterado.
- O deployment de preview para o commit `39af057430348b6f6860ab11c46ca6b69c6f97bc` ficou READY e a rota autorizada abriu diretamente sem login. A URL canônica exibida após o acesso não contém o token; o token deve ser compartilhado apenas no link seguro entregue ao responsável pelo projeto.
- Teste real na prévia: os modos abriram; a leitura de Conteúdo Completo foi salva em 1/4 (25%); ao trocar para Revisão Guiada, a marcação ficou separada (0/3), corrigindo o defeito de estado cruzado. Lei em Dia exibiu o texto integral dos arts. 1º a 4º e indicou o § 4º do art. 1º como vetado. A lista de questões e seus botões C/E renderizaram; o teste de interação de resposta na deployment atual ainda precisa de nova confirmação após o ajuste visual.
- A tela observada no navegador tinha largura desktop. A CSS contém breakpoints responsivos, mas viewport móvel/tablet real ainda não foi testado; portanto a responsividade não está aprovada.
- O deployment automático de branch é somente preview, não produção. Nenhuma publicação de produção ocorreu.

## Percentuais e denominadores

1. Cobertura estrutural do CTB: 389/389 artigos identificados e distribuídos (100% da lista extraída); 1.116/1.116 subdivisões listadas (100% da extração). Hierarquia validada: 2/389 artigos. Status jurídico por todos os dispositivos: pendente, exceto marcações explícitas parciais. Anexo I: 124/124 rótulos limpos/indexados; 0/124 definições aprovadas no glossário pedagógico.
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

Retomar pelo teste de resposta às questões e por viewport móvel na prévia. Depois concluir o glossário legal temático com cotejo oficial, auditoria das 20 questões e aprofundamento do Conteúdo Completo. Em paralelo, conferir a hierarquia e o status dispositivo a dispositivo; somente então concluir o M01 e integrar o runtime compartilhado da Central. Não iniciar/aprovar M02 até o M01 superar essas validações.

Último commit validado de conteúdo: `39af057430348b6f6860ab11c46ca6b69c6f97bc`.  
Último commit de conteúdo/funcionalidade validado: `39af057430348b6f6860ab11c46ca6b69c6f97bc`. O commit `d648eae8b2cae30dd349381d8ee421a3e721b296` registra este relatório de progresso.
