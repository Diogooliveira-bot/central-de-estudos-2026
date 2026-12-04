/* Banco de questões — Direito Processual Civil, módulo 16. Questões autorais (não são de banca).
 * Para acrescentar questões, veja content/questoes/LEIAME.md e rode "npm run questoes:check". */
window.BC_QUESTOES=window.BC_QUESTOES||{};
(window.BC_QUESTOES.cpc=window.BC_QUESTOES.cpc||{})[16]=[
 {
  "id": "cpc-m16-autoral-01",
  "origem": "autoral-ia",
  "q": "Duas pessoas físicas celebram contrato de mútuo por plataforma digital, com assinaturas eletrônicas cuja integridade é conferida pelo provedor de assinatura, sem testemunhas. Vencida a dívida sem pagamento, o credor:",
  "options": [
   "só pode ajuizar ação monitória, pois o documento particular só é título executivo se assinado por 2 testemunhas",
   "pode executar o contrato apenas se as assinaturas forem qualificadas, com certificado digital da ICP-Brasil",
   "pode executar o contrato, desde que antes obtenha a homologação judicial do documento eletrônico",
   "pode promover execução, pois o título eletrônico com integridade conferida por provedor dispensa testemunhas",
   "pode executar o contrato somente se o devedor confirmar a assinatura em juízo, no prazo dos embargos"
  ],
  "answer": 3,
  "explanation": "O art. 784, III, do CPC diz que é título executivo extrajudicial \"o documento particular assinado pelo devedor e por 2 (duas) testemunhas\". Mas o § 4º, incluído em 2023, diz: \"Nos títulos executivos constituídos ou atestados por meio eletrônico, é admitida qualquer modalidade de assinatura eletrônica prevista em lei, dispensada a assinatura de testemunhas quando sua integridade for conferida por provedor de assinatura\". Assim, o contrato eletrônico do caso é título executivo e permite execução direta. A lei admite \"qualquer modalidade\" de assinatura eletrônica legal, e não só a qualificada da ICP-Brasil. Não há homologação prévia nem confirmação em juízo como requisito. A monitória continua possível como opção do credor (art. 785), mas não é o único caminho.",
  "lawRef": "CPC (Lei 13.105/2015), art. 784, III e § 4º"
 },
 {
  "id": "cpc-m16-autoral-02",
  "origem": "autoral-ia",
  "q": "Portador de nota promissória vencida, não prescrita, ajuíza ação de cobrança pelo procedimento comum. O juiz extingue o processo sem resolução de mérito, por falta de interesse de agir, afirmando que o autor deveria ter proposto execução. A sentença está:",
  "options": [
   "correta, pois quem tem título executivo extrajudicial carece de interesse para a ação de conhecimento",
   "incorreta, pois o título extrajudicial não impede a parte de optar pelo processo de conhecimento",
   "correta, salvo se o autor tivesse proposto ação monitória, único procedimento alternativo admitido",
   "incorreta, mas apenas porque o juiz deveria converter de ofício a ação de cobrança em execução",
   "incorreta, pois o credor só pode executar a nota promissória depois de protestá-la por falta de pagamento"
  ],
  "answer": 1,
  "explanation": "O art. 785 do CPC diz: \"A existência de título executivo extrajudicial não impede a parte de optar pelo processo de conhecimento, a fim de obter título executivo judicial\". O legislador resolveu a antiga discussão sobre falta de interesse de agir: o credor pode preferir a ação de conhecimento, por exemplo para afastar dúvidas sobre o título e obter coisa julgada. Por isso, a extinção é indevida. A opção não se limita à monitória, e o juiz não converte de ofício a ação em execução, pois a escolha do procedimento é do autor. Em sentido semelhante, o art. 784, § 1º, diz que a propositura de qualquer ação relativa ao débito constante do título \"não inibe o credor de promover-lhe a execução\". O protesto não é requisito para executar o emitente da nota promissória.",
  "lawRef": "CPC (Lei 13.105/2015), arts. 784, § 1º, e 785"
 },
 {
  "id": "cpc-m16-autoral-03",
  "origem": "autoral-ia",
  "q": "Credor ajuíza execução de nota promissória antes da data de vencimento nela prevista. O executado é citado e deixa passar o prazo dos embargos sem opô-los. Ao examinar os autos, o juiz percebe que a dívida ainda não estava vencida quando a execução foi proposta. Segundo o CPC:",
  "options": [
   "nada pode fazer, pois a matéria deveria ter sido alegada em embargos e ficou preclusa",
   "deve determinar a emenda da petição inicial em 15 dias, para que o exequente comprove o vencimento",
   "deve suspender a execução até o vencimento, aproveitando os atos já praticados",
   "só pode reconhecer o vício se o executado o alegar em exceção de pré-executividade, vedada a atuação de ofício",
   "deve pronunciar a nulidade da execução, de ofício, independentemente de embargos à execução"
  ],
  "answer": 4,
  "explanation": "O art. 783 do CPC diz que a execução \"fundar-se-á sempre em título de obrigação certa, líquida e exigível\". O art. 803 diz que é nula a execução se \"o título executivo extrajudicial não corresponder a obrigação certa, líquida e exigível\" (I), se \"o executado não for regularmente citado\" (II) ou se \"for instaurada antes de se verificar a condição ou de ocorrer o termo\" (III). O parágrafo único diz que essa nulidade \"será pronunciada pelo juiz, de ofício ou a requerimento da parte, independentemente de embargos à execução\". Logo, não há preclusão nem dependência de provocação. A emenda do art. 801 (prazo de 15 dias) serve para a inicial incompleta ou sem documentos indispensáveis, e não para corrigir a falta de exigibilidade no momento da propositura. A lei não prevê a suspensão até o vencimento.",
  "lawRef": "CPC (Lei 13.105/2015), arts. 783, 801 e 803, III e parágrafo único"
 },
 {
  "id": "cpc-m16-autoral-04",
  "origem": "autoral-ia",
  "q": "Na execução por quantia, o executado é intimado para indicar quais são e onde estão seus bens penhoráveis, mas se omite sem justificativa. Reconhecido o ato atentatório à dignidade da justiça, a multa:",
  "options": [
   "será de até 20% do valor atualizado do débito, revertida ao exequente e exigível nos próprios autos",
   "será de até 20% do valor da causa, revertida à União ou ao Estado e inscrita em dívida ativa",
   "será de até 10% do valor atualizado do débito, revertida ao exequente, sem prejuízo de outras sanções",
   "será de até 20% do valor atualizado do débito, mas só exigível após o trânsito em julgado dos embargos",
   "substitui as demais sanções processuais, pois a lei proíbe a cumulação com a multa por litigância de má-fé"
  ],
  "answer": 0,
  "explanation": "O art. 774, V, do CPC diz que é atentatória à dignidade da justiça a conduta do executado que, \"intimado, não indica ao juiz quais são e onde estão os bens sujeitos à penhora e os respectivos valores\". O parágrafo único diz que o juiz fixará multa \"em montante não superior a vinte por cento do valor atualizado do débito em execução, a qual será revertida em proveito do exequente, exigível nos próprios autos do processo, sem prejuízo de outras sanções de natureza processual ou material\". A pegadinha está na confusão com o art. 77, §§ 2º e 3º, que diz que a multa por ato atentatório geral é de até 20% do valor da causa e, não paga, é inscrita como dívida ativa da União ou do Estado. Na execução, o beneficiário é o exequente, a base é o débito atualizado e não há vedação de cumulação.",
  "lawRef": "CPC (Lei 13.105/2015), art. 774, V e parágrafo único; art. 77, §§ 2º e 3º"
 },
 {
  "id": "cpc-m16-autoral-05",
  "origem": "autoral-ia",
  "q": "O exequente averbou no registro do imóvel do executado certidão de que a execução foi admitida. Depois disso, o executado vendeu o imóvel a terceiro. Sobre a alienação, segundo o CPC:",
  "options": [
   "é nula de pleno direito, e o juiz deve cancelar o registro em nome do terceiro, independentemente de sua oitiva",
   "só pode ser atacada por ação pauliana, pois a fraude depende de prova de conluio entre vendedor e comprador",
   "presume-se fraude à execução, ineficaz perante o exequente, intimando-se o terceiro antes da declaração",
   "é válida e eficaz, pois a fraude à execução exige o registro da penhora, e não a simples averbação da execução",
   "presume-se em fraude à execução, mas o terceiro só pode se defender por apelação contra a sentença de extinção"
  ],
  "answer": 2,
  "explanation": "O art. 828, § 4º, do CPC diz: \"Presume-se em fraude à execução a alienação ou a oneração de bens efetuada após a averbação\" da certidão de admissão da execução; e o art. 792, II, diz que há fraude à execução \"quando tiver sido averbada, no registro do bem, a pendência do processo de execução, na forma do art. 828\". O § 1º diz que \"a alienação em fraude à execução é ineficaz em relação ao exequente\": o negócio vale entre as partes, mas não prejudica a execução, e não há nulidade. O § 4º diz que, \"antes de declarar a fraude à execução, o juiz deverá intimar o terceiro adquirente, que, se quiser, poderá opor embargos de terceiro, no prazo de 15 (quinze) dias\". A ação pauliana é própria da fraude contra credores. A Súmula 375 do STJ diz que a fraude depende do registro da penhora ou da prova de má-fé do adquirente; aqui, a averbação da execução já dá publicidade.",
  "lawRef": "CPC (Lei 13.105/2015), arts. 792, II, §§ 1º e 4º, e 828, § 4º; Súmula 375 do STJ"
 },
 {
  "id": "cpc-m16-autoral-06",
  "origem": "autoral-ia",
  "q": "Em execução de contrato de locação, o fiador, que não renunciou ao benefício de ordem, é citado e quer que os bens do locatário sejam executados primeiro. Segundo o CPC, para exercer esse direito, o fiador deve:",
  "options": [
   "apenas alegar o benefício, cabendo ao exequente localizar e indicar os bens do devedor principal",
   "indicar quaisquer bens do devedor, em qualquer comarca, desde que suficientes para quitar a dívida",
   "depositar o valor da dívida em juízo, para só então exigir que o devedor seja executado primeiro",
   "opor embargos à execução, pois o benefício de ordem não pode ser alegado por simples petição",
   "indicar pormenorizadamente bens do devedor situados na mesma comarca, livres e desembargados"
  ],
  "answer": 4,
  "explanation": "O art. 794, caput, do CPC diz que o fiador, quando executado, \"tem o direito de exigir que primeiro sejam executados os bens do devedor situados na mesma comarca, livres e desembargados, indicando-os pormenorizadamente à penhora\". O ônus de indicar é do fiador, e os bens devem estar na mesma comarca. O § 1º diz que os bens do fiador ficam sujeitos à execução se os do devedor forem insuficientes; o § 2º diz que o fiador que pagar pode executar o afiançado nos mesmos autos; e o § 3º diz que o benefício não se aplica se o fiador houver renunciado a ele. No mesmo sentido, o Código Civil, art. 827, parágrafo único, diz que o fiador que alega o benefício deve nomear bens do devedor, no mesmo município, livres e desembargados. Não se exige depósito prévio.",
  "lawRef": "CPC (Lei 13.105/2015), art. 794; Lei 10.406/2002 (Código Civil), arts. 827 e 828"
 },
 {
  "id": "cpc-m16-autoral-07",
  "origem": "autoral-ia",
  "q": "Determinada a penhora on-line de valores em conta do executado, este alega que a medida é excessivamente gravosa e pede seu desbloqueio, invocando a menor onerosidade, mas não aponta outro meio de satisfazer o crédito. O juiz deve:",
  "options": [
   "desbloquear os valores, pois a execução se faz sempre pelo modo menos gravoso para o executado",
   "desbloquear os valores e intimar o exequente para indicar outros bens, em respeito ao contraditório",
   "converter a penhora em dinheiro em penhora de imóvel, que é menos gravosa para a atividade do executado",
   "manter a penhora, pois cabe ao executado indicar outros meios mais eficazes e menos onerosos",
   "manter a penhora apenas se o exequente provar que não há outro meio menos gravoso disponível"
  ],
  "answer": 3,
  "explanation": "O art. 805, caput, do CPC diz: \"Quando por vários meios o exequente puder promover a execução, o juiz mandará que se faça pelo modo menos gravoso para o executado\". O parágrafo único completa: \"Ao executado que alegar ser a medida executiva mais gravosa incumbe indicar outros meios mais eficazes e menos onerosos, sob pena de manutenção dos atos executivos já determinados\". A menor onerosidade não é absoluta: convive com o art. 797, que diz que a execução se realiza \"no interesse do exequente\". O ônus é do executado, e não do exequente, e a alternativa precisa ser ao menos tão eficaz quanto a medida questionada. Como nenhum meio foi indicado, a penhora em dinheiro, primeira na ordem do art. 835, I, deve ser mantida.",
  "lawRef": "CPC (Lei 13.105/2015), arts. 797, 805 e 835, I"
 },
 {
  "id": "cpc-m16-autoral-08",
  "origem": "autoral-ia",
  "q": "Em execução por quantia, frustradas a penhora on-line, a pesquisa de veículos e a de imóveis, o exequente demonstra que o executado faz viagens internacionais frequentes e pede a suspensão de seu passaporte. Sobre o pedido, à luz do art. 139, IV, do CPC e do entendimento do STF:",
  "options": [
   "cabe a medida atípica, de modo subsidiário, fundamentado, com contraditório e proporcionalidade",
   "é vedada, pois o STF declarou inconstitucional a apreensão de passaporte e de CNH como meio executivo",
   "é possível desde o início da execução, como sanção ao devedor, independentemente dos meios típicos",
   "é vedada nas obrigações de pagar quantia, pois as medidas atípicas só cabem nas de fazer e não fazer",
   "depende de prévia manifestação favorável do Ministério Público, por envolver direito fundamental"
  ],
  "answer": 0,
  "explanation": "O art. 139, IV, do CPC diz que incumbe ao juiz \"determinar todas as medidas indutivas, coercitivas, mandamentais ou sub-rogatórias necessárias para assegurar o cumprimento de ordem judicial, inclusive nas ações que tenham por objeto prestação pecuniária\". Na ADI 5.941, o STF declarou a regra constitucional, admitindo medidas como a apreensão de passaporte e de CNH, desde que aplicadas com proporcionalidade e razoabilidade e sem violar direitos fundamentais. O STJ exige ainda que sejam subsidiárias aos meios típicos, fundamentadas no caso concreto e precedidas de contraditório. Logo, a medida não é vedada, não se limita às obrigações de fazer, não tem natureza de punição nem pode ser a primeira providência, e não depende de manifestação do Ministério Público.",
  "lawRef": "CPC (Lei 13.105/2015), art. 139, IV; STF, ADI 5.941"
 },
 {
  "id": "cpc-m16-autoral-09",
  "origem": "autoral-ia",
  "q": "Contrato particular, que é título executivo, obriga empreiteira a construir um muro e prevê multa de R$ 5.000,00 por dia de atraso. Na execução, o juiz considera a multa excessiva. Segundo as regras da execução de obrigação de fazer no CPC:",
  "options": [
   "o juiz não pode alterar a multa prevista no título, por respeito à autonomia da vontade das partes",
   "a empreiteira será citada para cumprir a obrigação no prazo fixo de 15 dias, previsto em lei para toda execução de fazer",
   "o juiz pode reduzir a multa e, descumprida a obrigação, autorizar que terceiro faça a obra à custa da executada",
   "o juiz deve excluir a multa e converter de imediato a obrigação em perdas e danos, por ser excessiva",
   "o juiz só pode reduzir a multa se a empreiteira comprovar o cumprimento parcial da obrigação"
  ],
  "answer": 2,
  "explanation": "O art. 814, caput, do CPC diz que, na execução de fazer ou não fazer fundada em título extrajudicial, o juiz, ao despachar a inicial, fixará multa por período de atraso e a data a partir da qual será devida, e o parágrafo único diz: \"Se o valor da multa estiver previsto no título e for excessivo, o juiz poderá reduzi-lo\". O art. 815 diz que o executado será citado para satisfazer a obrigação \"no prazo que o juiz lhe designar, se outro não estiver determinado no título executivo\", e não em prazo fixo de 15 dias. O art. 816 diz que, se o executado não cumprir, o exequente pode requerer a satisfação à custa dele ou perdas e danos, e o art. 817 diz que, se a obrigação puder ser satisfeita por terceiro, o juiz pode autorizá-lo a satisfazê-la à custa do executado. Construir um muro é obrigação fungível. A redução não depende de cumprimento parcial.",
  "lawRef": "CPC (Lei 13.105/2015), arts. 814 a 817"
 },
 {
  "id": "cpc-m16-autoral-10",
  "origem": "autoral-ia",
  "q": "Fornecedor ajuíza execução de título extrajudicial (contrato assinado por duas testemunhas) contra Estado-membro. Segundo o CPC, o Estado será citado para:",
  "options": [
   "pagar em 3 dias, sob pena de penhora de bens dominicais, pois a execução segue o rito comum por quantia",
   "opor embargos em 30 dias, alegando qualquer matéria que poderia deduzir no processo de conhecimento",
   "opor embargos em 60 dias, pois o prazo de 30 dias da Fazenda Pública deve ser contado em dobro",
   "opor embargos em 30 dias, limitados às matérias da impugnação ao cumprimento de sentença do art. 535",
   "contestar, pois contra a Fazenda Pública só se admite ação monitória ou ação de cobrança, e não execução"
  ],
  "answer": 1,
  "explanation": "O art. 910, caput, do CPC diz: \"Na execução fundada em título extrajudicial, a Fazenda Pública será citada para opor embargos em 30 (trinta) dias\". O § 2º diz que, \"nos embargos, a Fazenda Pública poderá alegar qualquer matéria que lhe seria lícito deduzir como defesa no processo de conhecimento\", pois o título não passou por contraditório judicial; a limitação do art. 535 vale para o título judicial. O § 1º diz que, não opostos embargos ou transitada em julgado a decisão que os rejeitar, expede-se precatório ou requisição de pequeno valor, observado o art. 100 da Constituição Federal; bens públicos não são penhorados. O prazo não é dobrado, pois o art. 183, § 2º, diz que o prazo em dobro não se aplica quando a lei estabelecer prazo próprio para o ente público. A Súmula 279 do STJ diz que é cabível execução por título extrajudicial contra a Fazenda Pública.",
  "lawRef": "CPC (Lei 13.105/2015), arts. 183, § 2º, e 910; Constituição Federal, art. 100; Súmula 279 do STJ"
 },
 {
   "id": "cpc-m16-autoral-11",
   "origem": "autoral-ia",
   "q": "Sobre a desistência da execução pelo exequente, nos termos do art. 775 do CPC, julgue os itens.\n\nI. O exequente pode desistir de toda a execução ou de apenas alguma medida executiva.\nII. Se a desistência for da execução, serão extintos a impugnação e os embargos que versarem apenas sobre questões processuais, pagando o exequente custas e honorários.\nIII. Nos demais casos, a extinção dependerá da concordância do impugnante ou do embargante.\nIV. A desistência depende sempre da concordância do executado, ainda que ele não tenha sido citado.\n\nEstão corretos:",
   "options": [
     "apenas I e II.",
     "apenas II e III.",
     "apenas I, II e III.",
     "apenas I, III e IV.",
     "I, II, III e IV."
   ],
   "answer": 2,
   "explanation": "Os itens I a III reproduzem o art. 775: “O exequente tem o direito de desistir de toda a execução ou de apenas alguma medida executiva”, e, no parágrafo único, I, “serão extintos a impugnação e os embargos que versarem apenas sobre questões processuais, pagando o exequente as custas processuais e os honorários advocatícios”; II, “nos demais casos, a extinção dependerá da concordância do impugnante ou do embargante”. O item IV é falso: a lei condiciona a extinção nos demais casos à concordância do impugnante ou do embargante, e não à anuência do executado em todos os casos, muito menos quando ainda não foi citado.",
   "lawRef": "CPC (Lei 13.105/2015), art. 775, caput e parágrafo único, I e II"
 },
 {
   "id": "cpc-m16-autoral-12",
   "origem": "autoral-ia",
   "q": "Em execução de título extrajudicial que tem por objeto obrigação alternativa, cuja escolha cabe ao devedor, o CPC determina que ele seja citado para exercer a opção e realizar a prestação em certo prazo, se outro não houver sido fixado em lei ou em contrato. Esse prazo e a consequência de o devedor não exercer a opção são:",
   "options": [
     "10 dias; devolve-se a opção ao credor.",
     "15 dias; devolve-se a opção ao credor.",
     "10 dias; a escolha é feita pelo juiz, por sorteio.",
     "5 dias; devolve-se a opção ao credor.",
     "10 dias; a execução é extinta sem resolução do mérito."
   ],
   "answer": 0,
   "explanation": "O art. 800, caput, diz: “Nas obrigações alternativas, quando a escolha couber ao devedor, esse será citado para exercer a opção e realizar a prestação dentro de 10 (dez) dias, se outro prazo não lhe foi determinado em lei ou em contrato”. O § 1º completa: “Devolver-se-á ao credor a opção, se o devedor não a exercer no prazo determinado”. Por isso erram as alternativas de 15 ou 5 dias e as que atribuem a escolha ao juiz ou preveem extinção do processo, soluções que o texto não traz. Quando a escolha cabe ao credor, o § 2º manda indicá-la na petição inicial.",
   "lawRef": "CPC (Lei 13.105/2015), art. 800, caput e §§ 1º e 2º"
 },
 {
   "id": "cpc-m16-autoral-13",
   "origem": "autoral-ia",
   "q": "Na execução para a entrega de coisa certa fundada em título extrajudicial (arts. 806 a 808 do CPC), assinale a alternativa INCORRETA.",
   "options": [
     "O devedor será citado para, em 15 dias, satisfazer a obrigação de entregar a coisa.",
     "Ao despachar a inicial, o juiz pode fixar multa por dia de atraso, com valor sujeito a alteração se insuficiente ou excessivo.",
     "Do mandado de citação constará ordem de imissão na posse ou de busca e apreensão, conforme o bem seja imóvel ou móvel.",
     "Entregue a coisa, lavra-se o termo e a obrigação é tida por satisfeita, seguindo a execução por frutos ou prejuízos, se houver.",
     "Alienada a coisa quando já litigiosa, o mandado é expedido contra o terceiro adquirente, que será ouvido antes de depositá-la."
   ],
   "answer": 4,
   "explanation": "A incorreta é a que diz que o terceiro adquirente é ouvido antes de depositar a coisa. O art. 808 diz: “Alienada a coisa quando já litigiosa, será expedido mandado contra o terceiro adquirente, que somente será ouvido após depositá-la”. As demais repetem o texto: art. 806, caput (“em 15 (quinze) dias, satisfazer a obrigação”), § 1º (multa “sujeito a alteração, caso se revele insuficiente ou excessivo”) e § 2º (ordem para “imissão na posse ou busca e apreensão”); e art. 807 (“será lavrado o termo respectivo e considerada satisfeita a obrigação”).",
   "lawRef": "CPC (Lei 13.105/2015), arts. 806, caput e §§ 1º e 2º, 807 e 808"
 },
 {
   "id": "cpc-m16-autoral-14",
   "origem": "autoral-ia",
   "q": "Segundo o art. 779 do CPC, a execução pode ser promovida contra diversos sujeitos. Assinale a alternativa que NÃO corresponde a uma das hipóteses previstas.",
   "options": [
     "o espólio, os herdeiros ou os sucessores do devedor.",
     "o novo devedor que assumiu a obrigação, ainda que sem o consentimento do credor.",
     "o fiador do débito constante em título extrajudicial.",
     "o responsável titular do bem vinculado por garantia real ao pagamento do débito.",
     "o responsável tributário, assim definido em lei."
   ],
   "answer": 1,
   "explanation": "O art. 779, III, admite a execução contra “o novo devedor que assumiu, com o consentimento do credor, a obrigação resultante do título executivo”. Sem esse consentimento, a assunção não alcança o credor e a hipótese legal não se verifica; por isso a alternativa é a que não corresponde ao texto. As demais estão no artigo: II (“o espólio, os herdeiros ou os sucessores do devedor”), IV (“o fiador do débito constante em título extrajudicial”), V (“o responsável titular do bem vinculado por garantia real ao pagamento do débito”) e VI (“o responsável tributário, assim definido em lei”).",
   "lawRef": "CPC (Lei 13.105/2015), art. 779, II a VI"
 },
 {
   "id": "cpc-m16-autoral-15",
   "origem": "autoral-ia",
   "q": "Sobre a inclusão do nome do executado em cadastros de inadimplentes durante a execução, nos termos do art. 782, §§ 3º a 5º, do CPC, assinale a alternativa correta.",
   "options": [
     "A inclusão é determinada de ofício pelo juiz e só é cancelada após o trânsito em julgado da sentença que extinguir a execução.",
     "A medida é vedada no cumprimento definitivo de título judicial, sendo restrita à execução de título extrajudicial.",
     "O cancelamento exige pagamento integral da dívida, não bastando a garantia da execução por penhora ou por caução.",
     "A inscrição é cancelada de imediato se houver pagamento, se a execução for garantida ou se for extinta por outro motivo.",
     "A inclusão depende de citação por edital e do decurso de 30 dias sem que o executado pague."
   ],
   "answer": 3,
   "explanation": "O art. 782, § 3º, diz: “A requerimento da parte, o juiz pode determinar a inclusão do nome do executado em cadastros de inadimplentes”. O § 4º diz: “A inscrição será cancelada imediatamente se for efetuado o pagamento, se for garantida a execução ou se a execução for extinta por qualquer outro motivo”. O § 5º estende a regra à “execução definitiva de título judicial”. Logo, erram as alternativas que falam em inclusão de ofício, vedação no cumprimento definitivo, cancelamento só com pagamento integral e exigência de edital ou prazo de 30 dias, nada disso previsto.",
   "lawRef": "CPC (Lei 13.105/2015), art. 782, §§ 3º a 5º"
 },
 {
   "id": "cpc-m16-autoral-16",
   "origem": "autoral-ia",
   "q": "Ao propor a execução por quantia certa, o exequente deve instruir a inicial com demonstrativo do débito atualizado. Segundo o parágrafo único do art. 798 do CPC, julgue os itens quanto ao que o demonstrativo deve conter.\n\nI. O índice de correção monetária adotado.\nII. O nome do perito contábil responsável pelo cálculo.\nIII. Os termos inicial e final de incidência do índice de correção monetária e da taxa de juros utilizados.\nIV. A periodicidade da capitalização dos juros, se for o caso.\n\nEstão corretos:",
   "options": [
     "apenas I e III.",
     "apenas I, III e IV.",
     "apenas II e IV.",
     "apenas I, II e III.",
     "I, II, III e IV."
   ],
   "answer": 1,
   "explanation": "O art. 798, parágrafo único, diz que o demonstrativo do débito deverá conter: “I - o índice de correção monetária adotado; II - a taxa de juros aplicada; III - os termos inicial e final de incidência do índice de correção monetária e da taxa de juros utilizados; IV - a periodicidade da capitalização dos juros, se for o caso; V - a especificação de desconto obrigatório realizado”. Assim, os itens I, III e IV estão corretos. O item II é inventado: a lei não exige identificar nenhum perito contábil, pois o demonstrativo é elaborado pelo próprio exequente.",
   "lawRef": "CPC (Lei 13.105/2015), art. 798, I, b, e parágrafo único, I a V"
 },
 {
   "id": "cpc-m16-autoral-17",
   "origem": "autoral-ia",
   "q": "Imóvel gravado por hipoteca é penhorado, e o exequente não requer a intimação do credor hipotecário. O imóvel vai a leilão e é alienado. Segundo o CPC, a alienação é:",
   "options": [
     "nula de pleno direito, devendo ser desconstituída de ofício pelo juiz da execução.",
     "eficaz perante todos, mas o credor hipotecário perde a preferência sobre o preço.",
     "anulável, se o credor hipotecário ajuizar ação anulatória no prazo de um ano.",
     "eficaz, pois a intimação do credor hipotecário só se exige na penhora de bem móvel.",
     "ineficaz em relação ao credor hipotecário que não foi intimado."
   ],
   "answer": 4,
   "explanation": "O art. 799, I, atribui ao exequente o dever de “requerer a intimação do credor pignoratício, hipotecário, anticrético ou fiduciário, quando a penhora recair sobre bens gravados por penhor, hipoteca, anticrese ou alienação fiduciária”. E o art. 804, caput, diz: “A alienação de bem gravado por penhor, hipoteca ou anticrese será ineficaz em relação ao credor pignoratício, hipotecário ou anticrético não intimado”. A sanção é a ineficácia perante o credor não intimado, e não nulidade, anulabilidade em prazo próprio ou perda de preferência; e a intimação vale para a penhora de bens gravados em geral, não só móveis.",
   "lawRef": "CPC (Lei 13.105/2015), arts. 799, I, e 804, caput"
 },
 {
   "id": "cpc-m16-autoral-18",
   "origem": "autoral-ia",
   "q": "Na execução de obrigação de fazer, o terceiro contratado para realizar a prestação à custa do executado não a realiza no prazo. Quanto aos prazos do CPC para essa situação e para o direito de preferência do exequente, assinale a alternativa correta.",
   "options": [
     "A preferência do exequente para executar a obra sob sua direção é exercida em 5 dias, após aprovada a proposta do terceiro.",
     "O exequente tem 5 dias para pedir que o juiz o autorize a concluir a prestação, à custa do contratante inadimplente, após o prazo.",
     "Ouvido o contratante em 5 dias, o juiz manda avaliar o custo das despesas necessárias e o condena a pagá-lo ao exequente.",
     "A preferência do exequente só prevalece se ele oferecer proposta de valor inferior à do terceiro contratado, em qualquer caso.",
     "A preferência deve ser exercida em 10 dias, contados da citação do executado para cumprir a obrigação de fazer."
   ],
   "answer": 0,
   "explanation": "O art. 820, parágrafo único, diz: “O direito de preferência deverá ser exercido no prazo de 5 (cinco) dias, após aprovada a proposta do terceiro”, e o caput dá ao exequente preferência “em igualdade de condições de oferta”. Já o art. 819 diz que, se o terceiro não realizar a prestação no prazo ou o fizer de modo incompleto ou defeituoso, o exequente poderá requerer “no prazo de 15 (quinze) dias” que o juiz o autorize a concluí-la ou repará-la à custa do contratante, e o parágrafo único manda ouvir o contratante “no prazo de 15 (quinze) dias”. As demais alternativas trocam esses prazos ou o requisito da igualdade de condições.",
   "lawRef": "CPC (Lei 13.105/2015), arts. 819, caput e parágrafo único, e 820, caput e parágrafo único"
 },
 {
   "id": "cpc-m16-autoral-19",
   "origem": "autoral-ia",
   "q": "A respeito da execução de título extrajudicial que contenha obrigação alimentar (arts. 911 e 912 do CPC), assinale a alternativa correta.",
   "options": [
     "O executado é citado para, em 5 dias, pagar apenas as parcelas vencidas antes do início da execução, sem incluir as que vencerem depois, e provar o pagamento.",
     "O desconto em folha de pagamento só pode ser requerido contra o executado que seja servidor público ou militar de carreira.",
     "O desconto em folha começa a partir da segunda remuneração posterior ao protocolo do ofício ao empregador do executado.",
     "O executado é citado para, em 3 dias, pagar as parcelas anteriores e as vencidas no curso da execução, provar o pagamento ou justificar a impossibilidade.",
     "O ofício ao empregador é expedido só depois de o executado ser citado e deixar de pagar no prazo legal da citação."
   ],
   "answer": 3,
   "explanation": "O art. 911, caput, diz que o juiz mandará citar o executado “para, em 3 (três) dias, efetuar o pagamento das parcelas anteriores ao início da execução e das que se vencerem no seu curso, provar que o fez ou justificar a impossibilidade de fazê-lo”. O art. 912 admite o desconto contra “funcionário público, militar, diretor ou gerente de empresa, bem como empregado sujeito à legislação do trabalho”, e o § 1º manda oficiar “ao despachar a inicial”, com desconto “a partir da primeira remuneração posterior do executado, a contar do protocolo do ofício”. Por isso erram as demais, que trocam prazo, abrangência, início do desconto ou momento do ofício.",
   "lawRef": "CPC (Lei 13.105/2015), arts. 911, caput, e 912, caput e § 1º"
 },
 {
   "id": "cpc-m16-autoral-20",
   "origem": "autoral-ia",
   "q": "A execução fundada em título extrajudicial será processada perante o juízo competente, observado o art. 781 do CPC. Julgue os itens.\n\nI. Só pode ser proposta no foro de domicílio do executado, mesmo que haja foro de eleição no título.\nII. Tendo o executado mais de um domicílio, pode ser demandado no foro de qualquer deles.\nIII. Sendo incerto ou desconhecido o domicílio do executado, pode ser proposta onde ele for encontrado ou no foro de domicílio do exequente.\nIV. Havendo mais de um devedor com domicílios diferentes, a execução será proposta no foro de qualquer deles, à escolha do exequente.\n\nEstão corretos:",
   "options": [
     "apenas I e II.",
     "apenas I, II e III.",
     "apenas II, III e IV.",
     "apenas I, III e IV.",
     "I, II, III e IV."
   ],
   "answer": 2,
   "explanation": "O art. 781, I, diz que a execução “poderá ser proposta no foro de domicílio do executado, de eleição constante do título ou, ainda, de situação dos bens a ela sujeitos”; logo, o item I, que restringe ao domicílio do executado, é falso. Os demais repetem o artigo: II (“tendo mais de um domicílio, o executado poderá ser demandado no foro de qualquer deles”), III (“sendo incerto ou desconhecido o domicílio do executado, a execução poderá ser proposta no lugar onde for encontrado ou no foro de domicílio do exequente”) e IV (“havendo mais de um devedor, com diferentes domicílios, a execução será proposta no foro de qualquer deles, à escolha do exequente”).",
   "lawRef": "CPC (Lei 13.105/2015), art. 781, I a IV"
 }
];
