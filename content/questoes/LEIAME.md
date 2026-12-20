# Banco de questões — como acrescentar

Cada módulo tem um arquivo: `content/questoes/<disciplina>/mNN.js` (disciplinas: `adm`, `cpc`, `pt`, `penal`, `cpp`, `cf`, `civil`, `rlm`, `info`; Informática tem os 13 módulos com 10 questões cada).

## Acrescentar questões a um módulo existente
1. Abra o arquivo do módulo e inclua novos objetos no fim da lista, com `id` seguindo a numeração (`adm-m03-autoral-11`, `-12`, …).
2. Rode `npm run questoes:check`. Ele confere o formato e as regras abaixo e diz exatamente o que corrigir.
3. Rode `npm test` e faça o commit. O teste do projeto também roda essa conferência.

## Módulo novo
Crie `content/questoes/<disciplina>/mNN.js` copiando o formato de outro módulo e rode `npm run questoes:index` (atualiza `content/questoes/index.js`, que é gerado; não edite à mão).

## Formato de cada questão
```js
{ id: 'adm-m03-autoral-11',
  origem: 'autoral-ia',
  q: 'Enunciado…',
  options: ['A…', 'B…', 'C…', 'D…', 'E…'],   // 5 alternativas diferentes
  answer: 2,                        // índice da correta: 0=A … 4=E
  explanation: 'Comentário: por que a certa está certa e onde está o erro das principais erradas.',
  lawRef: 'Lei 9.784/1999 (Lei do Processo Administrativo Federal), art. 54' }
```

## Regras (a conferência barra o que descumprir)
- 5 alternativas diferentes, gabarito de 0 a 4, comentário completo (mín. 150 caracteres; 100 em Português e Raciocínio Lógico).
- Cada letra A–E correta em 10% a 30% das questões do módulo; a certa só pode ser a mais longa em até 30%.
- Toda lei citada vem com o nome (`Lei 9.784/1999 (Lei do Processo Administrativo Federal)`). Todo artigo citado no comentário vem com o que ele diz.
- Questão **autoral** nunca recebe banca, ano, órgão, cargo ou prova. Este banco não tem questões de banca real.

## Como o aluno vê
- Menu **Questões** (atalho do topo e menu "Mais" no celular): disciplina → módulo → questões do módulo (quantas houver).
- Em cada módulo, o cartão **Questões do módulo** (depois da Lei em Dia) abre as mesmas questões já no módulo.
- Títulos dos módulos: `content/questoes/titulos.js`. O progresso fica no aparelho do aluno.


## Entrega no servidor (desde 13/11/2026)
Os arquivos `content/questoes/<disciplina>/mNN.js` agora são lidos **só pelo servidor** (`lib/questoes-handler.js`):
o navegador recebe os enunciados sem gabarito e a correção só depois que o aluno responde. O plano Gratuito tem
limite diário (veja `docs/QUESTOES_LIMITE_DIARIO_20261113.md`). O formato dos arquivos não mudou: continue
acrescentando questões como antes e rode `npm run questoes:check` e `npm run questoes:index`.

## Trânsito (disciplina `ctb`) — questões de Certo/Errado
- Os 33 módulos da biblioteca de Trânsito (`content/transito/transito-mNN.json`, fonte) trazem `questions.review` (10) e `questions.complete` (10) de Certo/Errado e `leiEmDia`. **Esses JSON-fonte nunca são entregues ao navegador** (`lib/protected-content.js` e `sw.js`).
- `node scripts/build-transito-questoes.mjs` gera `content/questoes/ctb/mNN.js` (30 questões por módulo: 10 revisão, 10 completo e 10 de letra da lei; ids `ctb-mNN-rg-NN`, `ctb-mNN-cc-NN` e `ctb-mNN-ll-NN`; alternativas fixas `Certo`/`Errado`; `answer` 0 = Certo, 1 = Errado). Depois rode `npm run questoes:index` e confira os títulos em `titulos.js`.
- `node scripts/build-transito-lei-em-dia.mjs` gera `content/transito/lei-em-dia/transito-mNN-lei-em-dia.json` (aba Lei em Dia do leitor; exige a teoria completa). `npm run build:transito` gera as projeções públicas e a Lei em Dia.
- O validador trata módulos `certo_errado` à parte (`validarCertoErrado` em `tools/questoes-lib.mjs`): 20 questões, 10 de revisão e 10 do completo, 8 a 12 certas.
- O servidor aceita escolha 0/1 nessas questões; qualquer outra dá 400 sem gastar a cota diária do plano Gratuito.

## Direito Penal — série de letra da lei (dez/2026)
Cada um dos 17 módulos de `penal` tem 20 questões: as 10 autorais originais e 10 de letra da lei (ids `penal-mNN-autoral-11` a `-20`), de nível médio, sem jurisprudência nem doutrina, conferidas contra o texto oficial.

## Direito Civil — série de letra da lei (dez/2026)
Cada um dos 15 módulos de `civil` tem 20 questões: as 10 autorais originais e 10 de letra da lei (ids `civil-mNN-autoral-11` a `-20`), nível médio, sem jurisprudência nem doutrina, conferidas contra o texto compilado do Código Civil.

## Direito Processual Penal — série de letra da lei (dez/2026)
Cada um dos 22 módulos de `cpp` tem 20 questões: as 10 autorais originais e 10 de letra da lei (ids `cpp-mNN-autoral-11` a `-20`), nível médio, sem jurisprudência nem doutrina. Ficaram de fora dispositivos suspensos, revogados ou arcaicos (ex.: juiz das garantias, arts. 3º-A a 3º-F).

## Direito Processual Civil — série de letra da lei (dez/2026)
Cada um dos 20 módulos de `cpc` tem 20 questões: as 10 autorais originais e 10 de letra da lei (ids `cpc-mNN-autoral-11` a `-20`), nível médio, sem jurisprudência nem doutrina. Ficaram de fora os trechos do CPC alterados pela Lei 15.484/2026 e dispositivos com notas de ADI/ADPF.

## Direito Administrativo — série de letra da lei (dez/2026)
Os módulos 1 a 20 de `adm` têm 20 questões: as 10 autorais originais e 10 de letra da lei (ids `adm-mNN-autoral-11` a `-20`), nível médio, sem jurisprudência nem doutrina. Os módulos 21 e 22 (AMC e regime municipal) ficaram de fora por não terem texto oficial de referência. Evitados dispositivos revogados, vetados, suspensos ou com nota de ADI.

## Direito Constitucional — série de letra da lei (dez/2026)
Cada um dos 15 módulos de `cf` tem 20 questões: as 10 autorais originais e 10 de letra da lei (ids `cf-mNN-autoral-11` a `-20`), nível médio, sem jurisprudência nem doutrina, conferidas contra o texto compilado da Constituição e as leis do módulo 12. Evitados pontos alterados pelas emendas mais recentes (EC 142/2026 e outras com nota de vigência).

## Legislação da Criança e do Adolescente (ECA) — edital do Conselho Tutelar (dez/2026)
A disciplina `eca` tem 11 módulos de 20 questões de letra da lei (ids `eca-mNN-autoral-01` a `-20`), nível médio, sem jurisprudência nem doutrina, conferidas contra o texto compilado de cada lei: m01–m07 ECA (Lei 8.069/1990), m08 leis correlatas (12.318/2010, 13.010/2014, 13.257/2016, 13.431/2017, 14.344/2022), m09 LOAS/SUAS (8.742/1993), m10 SUS (8.080/1990) e m11 LDB (9.394/1996) e m12 SIPIA (Manual do Novo SIPIA, sem lei). Ela não aparece no menu geral de Questões: é aberta pelo Edital Vertical do Conselheiro Tutelar de Maracanaú (`ui/conselheiro-eca-v1.js`), que mostra a Lei em Dia do módulo (`content/conselheiro-tutelar/eca-lei-em-dia.json`) e leva às questões. Pendente: roteiro de Redação.
