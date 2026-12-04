/* Banco de questões — Direito Processual Civil, módulo 02. Questões autorais (não são de banca).
 * Para acrescentar questões, veja content/questoes/LEIAME.md e rode "npm run questoes:check". */
window.BC_QUESTOES=window.BC_QUESTOES||{};
(window.BC_QUESTOES.cpc=window.BC_QUESTOES.cpc||{})[2]=[
 {
  "id": "cpc-m02-autoral-01",
  "origem": "autoral-ia",
  "q": "Determinada lei autoriza um ente a ajuizar, em nome próprio, ação para defender direito cuja titularidade pertence a terceiros. Proposta a ação, o titular do direito pretende participar do processo. Segundo o CPC, é correto afirmar que:",
  "options": [
   "o titular do direito não pode intervir, pois a substituição processual afasta por completo sua participação no processo",
   "o autor atua como substituto processual, e o titular do direito pode intervir como assistente litisconsorcial",
   "o titular do direito só pode intervir como assistente simples, porque o autor da ação é seu representante legal no processo",
   "o caso é de representação processual, pois o autor age em nome do titular do direito, que é a verdadeira parte da demanda",
   "a ação deve ser extinta sem resolução de mérito, porque o CPC não admite que alguém pleiteie direito alheio em nome próprio"
  ],
  "answer": 1,
  "explanation": "O art. 18 do CPC diz: \"Ninguém poderá pleitear direito alheio em nome próprio, salvo quando autorizado pelo ordenamento jurídico\". Havendo autorização legal, há legitimidade extraordinária (substituição processual): o substituto é parte e atua em nome próprio, defendendo direito alheio. O parágrafo único do mesmo artigo diz que, \"havendo substituição processual, o substituído poderá intervir como assistente litisconsorcial\". Por isso está errado dizer que o titular não pode intervir ou que só pode ser assistente simples. Também não é caso de representação: o representante age em nome alheio, e a parte é o representado. Por fim, a vedação do art. 18 tem exceção expressa (autorização do ordenamento), presente no caso, de modo que não há extinção.",
  "lawRef": "CPC (Lei 13.105/2015), art. 18 e parágrafo único (substituição processual)"
 },
 {
  "id": "cpc-m02-autoral-02",
  "origem": "autoral-ia",
  "q": "Fulano ajuíza ação de cobrança contra Beltrano, afirmando na petição inicial que este assinou contrato de mútuo e não pagou. Após a instrução, a prova revela que o contrato foi firmado por terceiro, e não por Beltrano. Segundo a teoria da asserção, adotada pelo STJ, o juiz deve:",
  "options": [
   "extinguir o processo sem resolução de mérito por ilegitimidade passiva, que pode ser reconhecida de ofício a qualquer tempo",
   "extinguir o processo sem resolução de mérito por impossibilidade jurídica do pedido, terceira condição da ação no CPC",
   "extinguir o processo sem resolução de mérito por falta de interesse processual, pois o autor não precisava de tutela contra Beltrano",
   "julgar improcedente o pedido, pois a questão revelada pela prova, que contraria o afirmado na inicial, passou a ser de mérito",
   "anular os atos praticados e determinar, de ofício, a citação do verdadeiro contratante, que passa a ocupar o polo passivo"
  ],
  "answer": 3,
  "explanation": "O art. 17 do CPC diz que \"para postular em juízo é necessário ter interesse e legitimidade\". Pela teoria da asserção, esses requisitos são aferidos com base no que o autor afirma na inicial, tomado como verdadeiro nesse primeiro exame. Como Fulano afirmou que Beltrano era o devedor, a legitimidade estava presente; se a prova posterior desmente essa afirmação, o juiz decide o mérito e julga improcedente o pedido (art. 487, I, que diz haver resolução de mérito quando o juiz \"acolher ou rejeitar o pedido\"). Não cabe extinção por ilegitimidade (art. 485, VI) nesse momento. A impossibilidade jurídica do pedido deixou de ser condição da ação no CPC de 2015, e o juiz não pode trocar o réu de ofício.",
  "lawRef": "CPC (Lei 13.105/2015), arts. 17, 485, VI, e 487, I; teoria da asserção (STJ)"
 },
 {
  "id": "cpc-m02-autoral-03",
  "origem": "autoral-ia",
  "q": "O devedor deixou de cumprir obrigação contratual, e o credor, embora pudesse pedir a condenação, ajuíza ação pedindo apenas a declaração da existência da relação jurídica que os vincula. À luz dos arts. 19 e 20 do CPC:",
  "options": [
   "a ação meramente declaratória é admissível, ainda que já tenha ocorrido a violação do direito",
   "falta interesse processual, pois, violado o direito, a única tutela adequada passa a ser a condenatória",
   "a ação declaratória só se admite para declarar a autenticidade ou a falsidade de documento, e não a existência de relação jurídica",
   "a ação é admissível, mas o juiz deve convertê-la de ofício em condenatória, já que houve violação do direito",
   "a declaração pode recair sobre simples fato, como o próprio inadimplemento, independentemente de relação jurídica"
  ],
  "answer": 0,
  "explanation": "O art. 19 do CPC diz que o interesse do autor pode limitar-se à declaração \"da existência, da inexistência ou do modo de ser de uma relação jurídica\" (inciso I) e \"da autenticidade ou da falsidade de documento\" (inciso II). Já o art. 20 diz: \"É admissível a ação meramente declaratória, ainda que tenha ocorrido a violação do direito\". Assim, a violação não elimina o interesse na tutela declaratória, e o juiz não pode convertê-la em condenatória por conta própria, pois está limitado ao pedido. A declaratória não se limita a documentos (o inciso I trata de relação jurídica) e, fora da hipótese documental, não recai sobre simples fato, mas sobre relação jurídica.",
  "lawRef": "CPC (Lei 13.105/2015), arts. 19 e 20 (ação declaratória)"
 },
 {
  "id": "cpc-m02-autoral-04",
  "origem": "autoral-ia",
  "q": "Contra o mesmo réu, o autor formula pedido principal de rescisão de contrato e, para o caso de não ser acolhido, pedido de revisão de cláusulas do mesmo contrato. Os dois pedidos são logicamente incompatíveis entre si. Sobre essa cumulação, é correto afirmar que:",
  "options": [
   "é inadmissível, porque o art. 327 do CPC exige compatibilidade entre os pedidos em qualquer espécie de cumulação",
   "é inadmissível, porque a cumulação de pedidos em um único processo exige conexão entre eles",
   "só é admissível se a cada pedido corresponder o mesmo procedimento especial, vedado o uso do procedimento comum",
   "é admissível como cumulação simples, devendo o juiz acolher os dois pedidos se ambos forem procedentes",
   "é admissível, pois se trata de cumulação subsidiária, à qual não se aplica a exigência de compatibilidade"
  ],
  "answer": 4,
  "explanation": "O art. 326 do CPC diz que \"é lícito formular mais de um pedido em ordem subsidiária, a fim de que o juiz conheça do posterior, quando não acolher o anterior\". O art. 327, § 1º, exige como requisitos da cumulação a compatibilidade dos pedidos, a competência do mesmo juízo e a adequação do procedimento, mas o § 3º diz que \"o inciso I do § 1º não se aplica às cumulações de pedidos de que trata o art. 326\". Logo, na cumulação subsidiária, pedidos incompatíveis são admitidos. O caput do art. 327 diz que a cumulação é lícita \"ainda que entre eles não haja conexão\". Havendo procedimentos diversos, o § 2º admite a cumulação pelo procedimento comum. Não é cumulação simples: o juiz só examina o segundo pedido se rejeitar o primeiro.",
  "lawRef": "CPC (Lei 13.105/2015), arts. 326 e 327, §§ 1º a 3º (cumulação de pedidos)"
 },
 {
  "id": "cpc-m02-autoral-05",
  "origem": "autoral-ia",
  "q": "Em ação de cobrança fundada em contrato com cláusula compromissória, o réu apresenta contestação discutindo apenas o mérito, sem mencionar a convenção de arbitragem. Ao examinar o contrato, o juiz percebe a cláusula. Nesse caso:",
  "options": [
   "o juiz deve extinguir o processo de ofício, pois a convenção de arbitragem é matéria cognoscível a qualquer tempo e grau de jurisdição",
   "o juiz deve remeter os autos ao árbitro, a quem cabe decidir sobre a existência e a validade da cláusula (competência-competência)",
   "a omissão do réu implica aceitação da jurisdição estatal e renúncia ao juízo arbitral, e o processo prossegue",
   "o réu ainda pode alegar a convenção depois, em qualquer fase, por se tratar de matéria de ordem pública que não preclui",
   "o juiz deve suspender o processo até que o autor instaure a arbitragem, sob pena de extinção sem resolução de mérito"
  ],
  "answer": 2,
  "explanation": "A convenção de arbitragem está entre as matérias que o réu deve alegar na contestação (art. 337, X, do CPC). O § 5º desse artigo diz: \"Excetuadas a convenção de arbitragem e a incompetência relativa, o juiz conhecerá de ofício das matérias enumeradas neste artigo\". E o § 6º diz que \"a ausência de alegação da existência de convenção de arbitragem, na forma prevista neste Capítulo, implica aceitação da jurisdição estatal e renúncia ao juízo arbitral\". A extinção do art. 485, VII, depende de o juiz \"acolher a alegação\" de convenção de arbitragem, o que pressupõe alegação. A regra da competência-competência (art. 8º, parágrafo único, da Lei 9.307/1996 (Lei de Arbitragem)) diz que cabe ao árbitro decidir sobre existência, validade e eficácia da convenção, mas não se aplica quando as partes renunciaram à arbitragem.",
  "lawRef": "CPC (Lei 13.105/2015), art. 337, X, §§ 5º e 6º; art. 485, VII; Lei 9.307/1996 (Lei de Arbitragem), art. 8º"
 },
 {
  "id": "cpc-m02-autoral-06",
  "origem": "autoral-ia",
  "q": "Já oferecida a contestação, o autor A peticiona dizendo que renuncia ao direito sobre o qual se funda a ação. Em outro processo, também já contestado, o autor B requer a desistência da ação. Sobre as duas situações, é correto afirmar que:",
  "options": [
   "a renúncia gera sentença de mérito e dispensa a concordância do réu; a desistência depende do consentimento do réu",
   "ambas geram sentença sem resolução de mérito e dependem do consentimento do réu, já que a contestação foi oferecida",
   "a desistência gera sentença de mérito, que impede nova ação; a renúncia gera sentença sem resolução de mérito",
   "ambas independem do consentimento do réu, pois a desistência e a renúncia podem ser apresentadas até a sentença",
   "a renúncia depende do consentimento do réu e gera sentença sem mérito; a desistência dele independe após a contestação"
  ],
  "answer": 0,
  "explanation": "O art. 487, III, \"c\", do CPC diz que há resolução de mérito quando o juiz homologar \"a renúncia à pretensão formulada na ação ou na reconvenção\": a renúncia atinge o próprio direito, forma coisa julgada material e é ato unilateral do autor, que não precisa da anuência do réu. Já a desistência atinge só o processo: o art. 485, VIII, diz que o juiz não resolverá o mérito quando \"homologar a desistência da ação\", e o § 4º diz que, \"oferecida a contestação, o autor não poderá, sem o consentimento do réu, desistir da ação\". O § 5º, que diz que a desistência pode ser apresentada até a sentença, trata do momento, e não dispensa o consentimento. As demais alternativas invertem os efeitos dos dois institutos.",
  "lawRef": "CPC (Lei 13.105/2015), art. 485, VIII, §§ 4º e 5º (desistência); art. 487, III, \"c\" (renúncia)"
 },
 {
  "id": "cpc-m02-autoral-07",
  "origem": "autoral-ia",
  "q": "Em ação de alimentos que tramita em vara de família competente tanto para alimentos quanto para investigação de paternidade, o réu foi citado pessoalmente e permaneceu revel. Na sentença, o juiz reconheceu, de forma expressa e incidental, a paternidade como premissa para condenar o réu a pagar alimentos. Quanto à paternidade:",
  "options": [
   "há coisa julgada, pois toda questão prejudicial decidida expressamente na sentença passa a ter força de lei entre as partes",
   "há coisa julgada, porque o réu foi citado pessoalmente, o que supre a falta de contestação para esse efeito",
   "só haveria coisa julgada se o autor tivesse ajuizado ação declaratória incidental, único meio para estender a coisa julgada à prejudicial",
   "não há coisa julgada, porque o juízo de alimentos não tem competência para decidir a paternidade como questão principal",
   "não há coisa julgada, porque, havendo revelia, falta o contraditório prévio e efetivo exigido para estendê-la à prejudicial"
  ],
  "answer": 4,
  "explanation": "O art. 503 do CPC diz que a decisão de mérito \"tem força de lei nos limites da questão principal expressamente decidida\". O § 1º estende essa força à questão prejudicial decidida expressa e incidentemente, se: I) dessa resolução depender o julgamento do mérito; II) \"a seu respeito tiver havido contraditório prévio e efetivo, não se aplicando no caso de revelia\"; e III) o juízo tiver competência em razão da matéria e da pessoa para resolvê-la como questão principal. No caso, a revelia afasta o requisito do inciso II. A citação pessoal não supre a falta de contraditório efetivo. A competência existe (o enunciado a afirma), de modo que esse não é o motivo. O CPC atual dispensa a ação declaratória incidental para a coisa julgada sobre a prejudicial.",
  "lawRef": "CPC (Lei 13.105/2015), art. 503, caput e § 1º, II (coisa julgada sobre questão prejudicial; revelia)"
 },
 {
  "id": "cpc-m02-autoral-08",
  "origem": "autoral-ia",
  "q": "Contrato internacional entre empresa brasileira e empresa estrangeira contém cláusula de eleição de foro exclusivo estrangeiro. Surge litígio sobre direito real relativo a imóvel situado no Brasil; a ação é proposta perante juiz brasileiro, e o réu invoca a cláusula na contestação. Nesse caso:",
  "options": [
   "a autoridade brasileira deixa de ser competente, pois a cláusula foi arguida pelo réu na contestação, o que basta para afastar a jurisdição nacional",
   "a autoridade brasileira é competente, pois a cláusula de foro exclusivo estrangeiro não alcança as hipóteses de competência exclusiva",
   "a jurisdição brasileira é concorrente, e eventual sentença estrangeira sobre o imóvel poderá ser homologada pelo STJ",
   "o juiz deveria ter reconhecido a cláusula de ofício, mesmo sem arguição, extinguindo o processo sem resolução de mérito",
   "a cláusula é válida e afasta a jurisdição brasileira, salvo se o réu tiver domicílio no Brasil"
  ],
  "answer": 1,
  "explanation": "O art. 23, I, do CPC diz que compete à autoridade judiciária brasileira, \"com exclusão de qualquer outra\", conhecer de ações relativas a imóveis situados no Brasil. O art. 25 diz que não compete à autoridade brasileira processar a ação quando houver cláusula de eleição de foro exclusivo estrangeiro em contrato internacional, \"arguida pelo réu na contestação\"; mas o § 1º diz que isso não se aplica \"às hipóteses de competência internacional exclusiva previstas neste Capítulo\". Assim, mesmo arguida, a cláusula não afasta a jurisdição brasileira sobre o imóvel. Não se trata de jurisdição concorrente, e a sentença estrangeira sobre esse imóvel não seria homologável. A cláusula não é reconhecida de ofício: depende de arguição do réu.",
  "lawRef": "CPC (Lei 13.105/2015), arts. 23, I, e 25, caput e § 1º (competência internacional exclusiva e foro estrangeiro)"
 },
 {
  "id": "cpc-m02-autoral-09",
  "origem": "autoral-ia",
  "q": "Credor ajuíza em Portugal ação de cobrança contra empresa brasileira. Enquanto aquele processo está pendente, propõe no Brasil ação idêntica contra a mesma empresa. Não há tratado ou acordo bilateral aplicável dispondo de forma diversa. Segundo o CPC:",
  "options": [
   "a ação brasileira deve ser extinta sem resolução de mérito por litispendência, pois as ações têm as mesmas partes, causa de pedir e pedido",
   "o juiz brasileiro deve suspender o processo até o trânsito em julgado da decisão a ser proferida pela justiça portuguesa",
   "a ação proposta no exterior não induz litispendência e não impede o juiz brasileiro de conhecer da mesma causa",
   "a pendência da ação no Brasil impedirá a homologação da futura sentença portuguesa, se exigida para produzir efeitos aqui",
   "a ação brasileira só pode prosseguir se o processo português for extinto antes da citação do réu no Brasil"
  ],
  "answer": 2,
  "explanation": "O art. 24 do CPC diz: \"A ação proposta perante tribunal estrangeiro não induz litispendência e não obsta a que a autoridade judiciária brasileira conheça da mesma causa e das que lhe são conexas, ressalvadas as disposições em contrário de tratados internacionais e acordos bilaterais em vigor no Brasil\". Como não há tratado em sentido diverso, o processo brasileiro segue normalmente, sem extinção nem suspensão obrigatória. O parágrafo único do mesmo artigo diz que \"a pendência de causa perante a jurisdição brasileira não impede a homologação de sentença judicial estrangeira quando exigida para produzir efeitos no Brasil\", o que torna errada a alternativa sobre homologação. Não há condição ligada à extinção do processo estrangeiro.",
  "lawRef": "CPC (Lei 13.105/2015), art. 24 e parágrafo único (ausência de litispendência internacional)"
 },
 {
  "id": "cpc-m02-autoral-10",
  "origem": "autoral-ia",
  "q": "Autoridade estrangeira pede ao Brasil informações sobre o ordenamento jurídico brasileiro e a colheita de provas para processo em curso no exterior, que não é de competência exclusiva brasileira. O pedido não decorre diretamente de decisão jurisdicional estrangeira a ser submetida a juízo de delibação. O instrumento de cooperação cabível é:",
  "options": [
   "a carta rogatória, que depende de concessão de exequatur pelo STJ",
   "a homologação de decisão estrangeira, exigida para que qualquer medida estrangeira produza efeitos no Brasil",
   "a carta rogatória, que depende de reciprocidade manifestada por via diplomática, mesmo havendo tratado",
   "o auxílio direto, cabível quando a medida não decorre de decisão estrangeira sujeita a delibação",
   "a carta precatória, expedida pelo juiz estrangeiro diretamente ao juiz brasileiro do local da prova"
  ],
  "answer": 3,
  "explanation": "O art. 28 do CPC diz: \"Cabe auxílio direto quando a medida não decorrer diretamente de decisão de autoridade jurisdicional estrangeira a ser submetida a juízo de delibação no Brasil\". O art. 30 diz que o auxílio direto pode ter por objeto a obtenção e prestação de informações sobre o ordenamento jurídico, a colheita de provas (salvo em processo de competência exclusiva brasileira) e outras medidas não proibidas. A carta rogatória, com exequatur do STJ, serve para cumprir decisão jurisdicional estrangeira, e a homologação se exige para dar eficácia a decisão estrangeira, não para qualquer medida. A reciprocidade do art. 26, § 1º, só é exigida \"na ausência de tratado\". Carta precatória é comunicação entre juízos brasileiros.",
  "lawRef": "CPC (Lei 13.105/2015), arts. 26, § 1º, 28 e 30 (cooperação jurídica internacional; auxílio direto)"
 },
 {
   "id": "cpc-m02-autoral-11",
   "origem": "autoral-ia",
   "q": "Sobre os limites da jurisdição nacional (art. 21 do CPC), assinale a alternativa INCORRETA.",
   "options": [
     "Compete à autoridade brasileira julgar as ações em que, no Brasil, tiver de ser cumprida a obrigação.",
     "Compete à autoridade brasileira, com exclusão de qualquer outra, julgar as ações em que o réu estiver domiciliado no Brasil.",
     "Compete à autoridade brasileira julgar as ações cujo fundamento seja fato ocorrido ou ato praticado no Brasil.",
     "Considera-se domiciliada no Brasil a pessoa jurídica estrangeira que nele tiver agência, filial ou sucursal.",
     "Compete à autoridade brasileira julgar as ações em que o réu estiver domiciliado no Brasil, qualquer que seja sua nacionalidade."
   ],
   "answer": 1,
   "explanation": "A incorreta é a B. O art. 21 prevê competência que não é exclusiva: “Compete à autoridade judiciária brasileira processar e julgar as ações em que: I - o réu, qualquer que seja a sua nacionalidade, estiver domiciliado no Brasil”. A expressão “com exclusão de qualquer outra” pertence ao art. 23, que trata da competência exclusiva. As demais repetem o inciso II, o inciso III e o parágrafo único do art. 21.",
   "lawRef": "CPC (Lei 13.105/2015), art. 21, I a III e parágrafo único; art. 23, caput"
 },
 {
   "id": "cpc-m02-autoral-12",
   "origem": "autoral-ia",
   "q": "Sobre as hipóteses em que compete, ainda, à autoridade judiciária brasileira processar e julgar as ações (art. 22 do CPC), julgue os itens.\n\nI. Ações de alimentos, quando o credor tiver domicílio ou residência no Brasil.\nII. Ações de alimentos, quando o réu mantiver vínculos no Brasil, tais como posse ou propriedade de bens, recebimento de renda ou obtenção de benefícios econômicos.\nIII. Ações decorrentes de relações de consumo, quando o fornecedor tiver domicílio ou residência no Brasil.\nIV. Ações em que as partes, expressa ou tacitamente, se submeterem à jurisdição nacional.\n\nEstão corretos:",
   "options": [
     "apenas I e II.",
     "apenas II e III.",
     "apenas I, III e IV.",
     "apenas I, II e IV.",
     "I, II, III e IV."
   ],
   "answer": 3,
   "explanation": "Os itens I, II e IV reproduzem o art. 22, incisos I, “a” e “b”, e III (submissão “expressa ou tacitamente” à jurisdição nacional). O item III está errado: o inciso II fala em ações “decorrentes de relações de consumo, quando o consumidor tiver domicílio ou residência no Brasil”, e não o fornecedor.",
   "lawRef": "CPC (Lei 13.105/2015), art. 22, I, II e III"
 },
 {
   "id": "cpc-m02-autoral-13",
   "origem": "autoral-ia",
   "q": "Quanto à competência internacional exclusiva da autoridade judiciária brasileira, prevista no art. 23 do CPC, compete a ela, com exclusão de qualquer outra:",
   "options": [
     "em divórcio, separação judicial ou dissolução de união estável, partilhar bens situados no Brasil, ainda que o titular seja estrangeiro ou domiciliado no exterior.",
     "em sucessão hereditária, proceder ao inventário e à partilha de bens situados no Brasil, somente se o autor da herança aqui tiver domicílio.",
     "julgar as ações de alimentos em que o credor tiver domicílio ou residência no Brasil, qualquer que seja o domicílio ou os bens do réu.",
     "confirmar testamento público e proceder ao inventário de todos os bens do autor da herança, estejam situados no Brasil ou no exterior.",
     "julgar as ações decorrentes de relações de consumo em que o consumidor tiver domicílio ou residência no Brasil, qualquer que seja o foro do fornecedor."
   ],
   "answer": 0,
   "explanation": "O art. 23, III, atribui exclusivamente à autoridade brasileira, “em divórcio, separação judicial ou dissolução de união estável, proceder à partilha de bens situados no Brasil, ainda que o titular seja de nacionalidade estrangeira ou tenha domicílio fora do território nacional”. A alternativa B erra ao exigir domicílio no Brasil (o inciso II vale “ainda que” o autor da herança tenha domicílio fora). A D troca testamento particular por público e amplia para bens no exterior. C e E descrevem hipóteses do art. 22, que não são exclusivas.",
   "lawRef": "CPC (Lei 13.105/2015), art. 23, II e III; art. 22, I e II"
 },
 {
   "id": "cpc-m02-autoral-14",
   "origem": "autoral-ia",
   "q": "O processo ficou parado por mais de 1 ano por negligência das partes (art. 485, II, do CPC). Antes de extinguir o processo sem resolução do mérito, nos termos dos §§ 1º e 2º do mesmo artigo:",
   "options": [
     "os advogados das partes serão intimados pela imprensa oficial para suprir a falta em 10 dias, e o autor pagará todas as custas.",
     "a parte será intimada pessoalmente, no prazo de 48 horas, e o autor será condenado ao pagamento das custas e dos honorários.",
     "a parte será intimada pessoalmente para suprir a falta em 5 dias, e o autor será condenado às despesas e aos honorários de advogado.",
     "a parte será intimada pessoalmente para suprir a falta em 30 dias, e as partes pagarão as custas em partes iguais.",
     "as partes serão intimadas pessoalmente para suprir a falta em 5 dias, e, extinto o processo, pagarão proporcionalmente as custas."
   ],
   "answer": 4,
   "explanation": "O art. 485, § 1º, determina que, nos incisos II e III, “a parte será intimada pessoalmente para suprir a falta no prazo de 5 (cinco) dias”. O § 2º diz que, quanto ao inciso II, “as partes pagarão proporcionalmente as custas”. A condenação do autor em despesas e honorários é a consequência do inciso III (abandono por mais de 30 dias), e não do inciso II, como sugerem as alternativas B e C.",
   "lawRef": "CPC (Lei 13.105/2015), art. 485, II, III, §§ 1º e 2º"
 },
 {
   "id": "cpc-m02-autoral-15",
   "origem": "autoral-ia",
   "q": "Sobre as hipóteses de extinção sem resolução do mérito e o seu regime (art. 485 do CPC), assinale a alternativa INCORRETA.",
   "options": [
     "O juiz não resolve o mérito quando o processo ficar parado por mais de 1 ano por negligência das partes.",
     "O juiz não resolve o mérito quando o autor, por não promover atos e diligências que lhe incumbir, abandonar a causa por mais de 30 dias.",
     "Oferecida a contestação, a extinção por abandono da causa pelo autor pode ser decretada de ofício, sem requerimento do réu.",
     "O juiz conhece de ofício das matérias dos incisos IV, V, VI e IX, em qualquer tempo e grau, enquanto não houver trânsito em julgado.",
     "Interposta apelação em qualquer dos casos do art. 485, o juiz terá 5 dias para retratar-se."
   ],
   "answer": 2,
   "explanation": "A incorreta é a C. O art. 485, § 6º, estabelece: “Oferecida a contestação, a extinção do processo por abandono da causa pelo autor depende de requerimento do réu”. As demais estão certas: incisos II e III (1 ano e 30 dias), § 3º (conhecimento de ofício dos incisos IV, V, VI e IX “enquanto não ocorrer o trânsito em julgado”) e § 7º (“o juiz terá 5 (cinco) dias para retratar-se”).",
   "lawRef": "CPC (Lei 13.105/2015), art. 485, II, III, §§ 3º, 6º e 7º"
 },
 {
   "id": "cpc-m02-autoral-16",
   "origem": "autoral-ia",
   "q": "Sobre o art. 486 do CPC, que trata dos efeitos da sentença sem resolução do mérito, julgue os itens.\n\nI. O pronunciamento judicial que não resolve o mérito não obsta que a parte proponha de novo a ação.\nII. Na extinção por litispendência e nos casos dos incisos I, IV, VI e VII do art. 485, a nova ação depende da correção do vício que levou à sentença.\nIII. A petição inicial da nova ação não será despachada sem a prova do pagamento ou do depósito das custas e dos honorários de advogado.\nIV. Se o autor der causa, por 2 (duas) vezes, a sentença fundada em abandono da causa, não poderá propor nova ação contra o réu com o mesmo objeto.\n\nEstão corretos:",
   "options": [
     "apenas I e II.",
     "apenas II e IV.",
     "apenas I e IV.",
     "apenas III e IV.",
     "apenas I, II e III."
   ],
   "answer": 4,
   "explanation": "Os itens I, II e III correspondem ao art. 486, caput, § 1º e § 2º (a inicial “não será despachada sem a prova do pagamento ou do depósito das custas e dos honorários de advogado”). O item IV é falso: o § 3º exige que o autor dê causa, “por 3 (três) vezes”, a sentença fundada em abandono da causa, ficando-lhe ressalvada a possibilidade de alegar em defesa o seu direito.",
   "lawRef": "CPC (Lei 13.105/2015), art. 486, caput e §§ 1º a 3º"
 },
 {
   "id": "cpc-m02-autoral-17",
   "origem": "autoral-ia",
   "q": "Sobre o procedimento da carta rogatória perante o Superior Tribunal de Justiça (art. 36 do CPC), é correto afirmar que:",
   "options": [
     "a defesa pode discutir o mérito do pronunciamento estrangeiro, desde que o faça de forma fundamentada e antes da decisão.",
     "a defesa se restringe aos requisitos para o pronunciamento produzir efeitos no Brasil, vedada a revisão do mérito.",
     "o procedimento é de jurisdição voluntária e dispensa as garantias do devido processo legal para as partes interessadas.",
     "a revisão do mérito do pronunciamento estrangeiro é admitida quando houver ofensa à ordem pública brasileira, mediante decisão motivada.",
     "não se admite defesa, e a parte interessada é apenas intimada para ciência do pronunciamento estrangeiro."
   ],
   "answer": 1,
   "explanation": "O art. 36 dispõe que o procedimento da carta rogatória “é de jurisdição contenciosa e deve assegurar às partes as garantias do devido processo legal”. Segundo o § 1º, “a defesa restringir-se-á à discussão quanto ao atendimento dos requisitos para que o pronunciamento judicial estrangeiro produza efeitos no Brasil”, e o § 2º veda, “em qualquer hipótese”, a revisão do mérito. As demais alternativas contrariam esses trechos.",
   "lawRef": "CPC (Lei 13.105/2015), art. 36, caput e §§ 1º e 2º"
 },
 {
   "id": "cpc-m02-autoral-18",
   "origem": "autoral-ia",
   "q": "Sobre as regras gerais da cooperação jurídica internacional (art. 26, §§ 3º e 4º, do CPC), assinale a alternativa correta.",
   "options": [
     "Não se admite ato que contrarie ou produza resultado incompatível com as normas fundamentais do Estado brasileiro, e o Ministério da Justiça é autoridade central se não houver designação específica.",
     "Se não houver designação específica, a Advocacia-Geral da União exerce as funções de autoridade central, e não se admite ato que contrarie as normas fundamentais do Estado brasileiro.",
     "Admite-se ato que produza resultado incompatível com as normas fundamentais do Estado brasileiro quando previsto em tratado, e o Ministério da Justiça é autoridade central sem designação específica.",
     "O Ministério da Justiça exerce as funções de autoridade central em qualquer caso, ainda que haja designação específica, e não se admite ato que contrarie as normas fundamentais do Estado brasileiro.",
     "Admite-se ato que contrarie as normas fundamentais do Estado brasileiro desde que o Estado requerente o solicite, e a autoridade central é sempre designada pelo Superior Tribunal de Justiça."
   ],
   "answer": 0,
   "explanation": "A correta é a A. O art. 26, § 3º, dispõe: “Na cooperação jurídica internacional não será admitida a prática de atos que contrariem ou que produzam resultados incompatíveis com as normas fundamentais que regem o Estado brasileiro”, e o § 4º: “O Ministério da Justiça exercerá as funções de autoridade central na ausência de designação específica”. A B troca o órgão (Advocacia-Geral da União); a C admite o ato incompatível se houver tratado, o que o § 3º não prevê; a D ignora a ressalva “na ausência de designação específica”; a E inventa designação por tribunal e exceção a pedido do Estado requerente.",
   "lawRef": "CPC (Lei 13.105/2015), art. 26, §§ 3º e 4º"
 },
 {
   "id": "cpc-m02-autoral-19",
   "origem": "autoral-ia",
   "q": "Sobre o auxílio direto passivo (arts. 29, 33 e 34 do CPC), julgue os itens.\n\nI. Recebido o pedido, a autoridade central o encaminhará à Advocacia-Geral da União, que requererá em juízo a medida solicitada.\nII. O Ministério Público requererá em juízo a medida solicitada quando for a autoridade central.\nIII. Compete ao juízo estadual do lugar em que deva ser executada a medida apreciar o pedido que demande prestação de atividade jurisdicional.\nIV. A solicitação é encaminhada pelo órgão estrangeiro interessado à autoridade central, cabendo ao Estado requerente assegurar a autenticidade e a clareza do pedido.\n\nEstão corretos:",
   "options": [
     "apenas I e II.",
     "apenas II e III.",
     "apenas III e IV.",
     "apenas I, II e IV.",
     "I, II, III e IV, todos corretos."
   ],
   "answer": 3,
   "explanation": "Os itens I, II e IV estão de acordo com os arts. 33, caput e parágrafo único, e 29 (“cabendo ao Estado requerente assegurar a autenticidade e a clareza do pedido”). O item III é falso: o art. 34 atribui a competência ao “juízo federal do lugar em que deva ser executada a medida”, e não ao juízo estadual.",
   "lawRef": "CPC (Lei 13.105/2015), arts. 29, 33 e 34"
 },
 {
   "id": "cpc-m02-autoral-20",
   "origem": "autoral-ia",
   "q": "Sobre os arts. 39 e 41 do CPC, referentes à cooperação jurídica internacional, é correto afirmar:",
   "options": [
     "O pedido passivo de cooperação será recusado sempre que não houver tratado entre o Brasil e o Estado requerente, mesmo que haja reciprocidade.",
     "O documento só é considerado autêntico se tiver passado por ajuramentação e legalização consular antes do envio ao Estado brasileiro.",
     "O documento enviado por autoridade central ou via diplomática, inclusive a tradução, é autêntico, dispensada a legalização, ressalvada a reciprocidade.",
     "O pedido passivo de cooperação será recusado se configurar qualquer ofensa à ordem pública, ainda que não seja manifesta, a critério do juiz.",
     "A dispensa de legalização vale só para o documento em português, e a tradução exige ajuramentação por tradutor público, sempre."
   ],
   "answer": 2,
   "explanation": "O art. 41 considera autêntico o documento que instruir o pedido, “inclusive tradução para a língua portuguesa, quando encaminhado ao Estado brasileiro por meio de autoridade central ou por via diplomática, dispensando-se ajuramentação, autenticação ou qualquer procedimento de legalização”, e seu parágrafo único preserva a aplicação do princípio da reciprocidade de tratamento. A alternativa D erra: o art. 39 só manda recusar o pedido que configurar “manifesta ofensa à ordem pública”.",
   "lawRef": "CPC (Lei 13.105/2015), arts. 39 e 41, caput e parágrafo único"
 }
];
