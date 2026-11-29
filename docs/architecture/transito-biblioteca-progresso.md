# Base Completa — relatório da Biblioteca Nacional de Legislação de Trânsito

Data de referência do trabalho: 2026-11-29  
PR: [#425 — Planejamento da biblioteca compartilhada](https://github.com/Diogooliveira-bot/central-de-estudos-2026/pull/425)  
Branch: `codex/biblioteca-legislacao-transito-prf`  
Commit registrado no início desta sessão: `8d3d3bbfdbce1c68b56640eb187c7f80848a8cb6`

## Escopo e ponto de partida

- O PR #425 estava aberto, em rascunho, compatível com `main`, e continha somente `docs/architecture/transito-biblioteca-planejamento.json`.
- O planejamento lista 33 módulos: 21 CTB, 11 grupos temáticos de resoluções e 1 norma complementar.
- A biblioteca canônica ainda não está implementada; nenhum capítulo ou questão foi produzido neste PR.
- O plano informa 34 referências históricas do edital PRF 2021. Conferência do edital oficial confirmou a lista de 34 resoluções, além do CTB e da Lei nº 5.970/1973.
- O PR #424 foi consultado sem alterações. Ele contém quatro arquivos de conteúdo AMC (`content/amc/traffic-m01.json` a `traffic-m04.json`), 8 arquivos de questões de trânsito (`content/questoes/transito/m01.js` a `m08.js`) e testes de unidade para alguns módulos. O próprio PR #424 documenta 7 módulos AMC, 36 capítulos de Revisão Guiada, 36 de Conteúdo Completo e 140 questões autorais comentadas; isso é evidência do escopo do PR, não uma auditoria independente de cada item.
- A matriz inicial de cobertura está em `docs/architecture/transito-biblioteca-matriz.json`. Ela identifica os agrupamentos legais e seus módulos, mas **não** substitui o mapeamento artigo por artigo, parágrafo, inciso, alínea e anexo.

## Registro da auditoria — etapa 1

### Fontes oficiais consultadas

1. Edital verticalizado oficial do concurso PRF 2021: <https://www.gov.br/prf/pt-br/concurso-2021/etapa1/provas/edital-verticalizado-1.pdf>
2. CTB compilado no Planalto: <https://www.planalto.gov.br/ccivil_03/leis/l9503compilado.htm>
3. Relação de resoluções CONTRAN da SENATRAN: <https://www.gov.br/transportes/pt-br/assuntos/transito/conteudo-Senatran/resolucoes-contran>
4. Página oficial de concurso da PRF: <https://www.gov.br/prf/pt-br/concurso-prf>

### Conteúdo programático de trânsito confirmado no edital PRF 2021

- Lei nº 9.503/1997 (CTB) e alterações, inclusive a Lei nº 14.071/2020.
- Lei nº 5.970/1973.
- 34 resoluções CONTRAN: 04/1998, 14/1998, 24/1998, 36/1998, 92/1999 (exceto anexos), 110/2000, 160/2004, 210/2006, 211/2006, 216/2006, 227/2007 (exceto anexos), 253/2007, 254/2007, 290/2008, 349/2010, 360/2010, 432/2013, 441/2013, 471/2013, 508/2014, 520/2015, 525/2015, 552/2015 (exceto anexos), 561/2015 (exceto fichas), 667/2017 (exceto anexos), 735/2018 (exceto anexos), 740/2018, 780/2019, 789/2020 (Anexo I), 798/2020, 803/2020, 806/2020, 809/2020 e 810/2020.
- A página oficial de concursos da PRF localizada nesta conferência direciona ao concurso de 2021; não foi localizado edital posterior de novo concurso para policial rodoviário federal. Reconfirmar imediatamente antes de fechar a biblioteca.

### Estado de vigência — observações ainda parciais

A relação oficial atual do CONTRAN indica atos posteriores e estados diferentes para normas do edital antigo. Os materiais auditados no PR #424 e a página oficial apontam, entre outros exemplos:

- Resolução 24/1998: substituída pela Resolução 968/2022 para identificação veicular.
- Resolução 432/2013: revogada/substituída pela Resolução 1.031/2026, segundo o material de trânsito AMC já submetido a teste no PR #424; a referência deve ser confirmada no ato oficial antes de integrar conteúdo.
- Resolução 789/2020: substituída pela Resolução 1.020/2025, conforme a auditoria registrada nos testes do PR #424; confirmar publicação e dispositivo revogador no ato oficial antes da aprovação jurídica.
- Resolução 985/2022 (MBFT): a listagem oficial indica alterações; consultar texto consolidado e cada ato modificador.
- A situação das demais 30 resoluções históricas ainda está **pendente de auditoria individual**. A referência histórica de edital não será apresentada como norma vigente.

A checagem de novos editais é uma verificação pontual, não monitoramento contínuo.

## Matriz e arquitetura

- Matriz de cobertura criada como inventário inicial de blocos legais, faixas de artigos/capítulos e identificadores canônicos candidatos.
- Os IDs planejados `ctb-01` a `ctb-21`, `contran-01` a `contran-11` e `transito-complementar-01` são estáveis no planejamento, mas ainda precisam ser verificados contra colisões com os IDs nativos existentes da Central.
- IDs de capítulos devem ser únicos e permanentes; o progresso de leitura será associado ao conteúdo canônico. O vínculo e a conclusão no Edital Vertical devem permanecer separados por edital. **Arquitetura de persistência ainda não validada.**
- Reaproveitamento AMC é candidato a migração por capítulo, preservando conteúdo e progresso existentes; nenhum conteúdo do PR #424 foi alterado.

## Progresso por fase

| Fase | Estado | Evidência/pendência |
|---|---|---|
| 1 — Mapeamento e arquitetura compartilhada | Em execução | Edital PRF 2021 e planejamento examinados; matriz inicial criada. Falta enumerar todos os dispositivos do CTB e auditar uma a uma as 34 resoluções; arquitetura de IDs/progresso ainda sem implementação ou teste. |
| 2 — CTB M01–M21 | Não iniciada | Nenhum módulo pedagógico produzido ou aprovado. |
| 3 — CONTRAN M22–M32 | Não iniciada | Nenhum módulo pedagógico produzido ou aprovado. |
| 4 — Lei nº 5.970/1973 M33 | Não iniciada | Nenhum módulo pedagógico produzido ou aprovado. |
| 5 — Auditoria integral | Não iniciada | Depende da produção. |
| 6 — Integração PRF/AMC | Não iniciada | Depende da arquitetura e dos módulos validados. |
| 7 — Testes e prévia funcional | Não iniciada | Nenhuma prévia criada. |
| 8 — Homologação | Não iniciada | PR permanece em rascunho; produção não foi tocada. |

## Indicadores

Os indicadores abaixo não tratam assunto mapeado como assunto produzido/validado. Denominadores granulares serão fixados após a enumeração artigo a artigo e capítulo a capítulo.

1. **Cobertura do CTB:** não calculável ainda. Há somente agrupamento inicial por capítulo/faixa; não há inventário validado de todos os dispositivos.
2. **Cobertura do edital PRF:** edital identificado; resolução vigente e conteúdo correspondente ainda sem auditoria integral. Percentual de cobertura não calculável.
3. **Produção pedagógica:** 0/33 módulos concluídos; 0 capítulos de revisão/conteúdo aprovados.
4. **Validação jurídica:** 0/33 módulos aprovados; auditoria de vigência parcial e exploratória.
5. **Integração técnica:** 0/33 módulos integrados/testados; arquitetura compartilhada não implementada.

## Questões, artes, filtros e testes

- Questões desta biblioteca aprovadas: 0.
- Artes aprovadas: 0.
- Filtros externos validados para esta biblioteca: 0.
- Verificação executada nesta sessão: matriz JSON recarregada do branch e analisada por `JSON.parse`; conferidos 21 IDs CTB únicos, 34 referências históricas distintas e 2 anexos. Não foram executados testes de aplicação, pois nenhum código de integração foi modificado.
- Evidência técnica reutilizável consultada no PR #424: testes AMC de trânsito validam matérias históricas/atuais específicas, 23 capítulos de Revisão Guiada nos quatro JSON examinados, estrutura de 10 questões por versão para alguns módulos e vínculos AMC. Isso não prova que o material cubra o edital PRF ou que possa ser migrado sem mapeamento capítulo a capítulo.

## Problemas e correções

- Problema: o plano chama as normas por números históricos de 2021, que em parte foram revogadas, substituídas ou alteradas.
- Tratamento: separar no catálogo a referência histórica de edital da norma vigente; manter a produção pendente até consulta ao ato oficial consolidado.
- Problema: ainda não existe matriz dispositivo a dispositivo nem arquitetura implementada.
- Tratamento: criada matriz inicial com status explícito de pendência; próximo passo é completar o inventário granular e, só então, aprovar IDs e estratégia de compartilhamento.

## Commit e próxima ação

- Commit de base analisado: `8d3d3bbfdbce1c68b56640eb187c7f80848a8cb6`.
- Último commit validado desta sessão: `1f046d5047e5c5c692095a644fa319cde6d1ad29` (validação estrutural da matriz JSON, contagem e unicidade de módulos e referências).
- Próxima ação: completar a matriz de dispositivos do CTB por artigo e subdivisão; auditar os atos atuais correspondentes às 34 resoluções do edital e registrar fonte e status de vigência individual. Em seguida, comparar IDs/progresso e pontos de integração com a estrutura atual da Central e dos conteúdos AMC, sem alterar o PR #424.
- PR #425 segue em rascunho e não será publicado em produção sem autorização.
