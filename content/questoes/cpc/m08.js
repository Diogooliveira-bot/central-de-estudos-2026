/* Banco de questões — Direito Processual Civil, módulo 08. Questões autorais (não são de banca).
 * Para acrescentar questões, veja content/questoes/LEIAME.md e rode "npm run questoes:check". */
window.BC_QUESTOES=window.BC_QUESTOES||{};
(window.BC_QUESTOES.cpc=window.BC_QUESTOES.cpc||{})[8]=[
 {
  "id": "cpc-m08-autoral-01",
  "origem": "autoral-ia",
  "q": "O juízo de uma vara cível de Campinas/SP expediu carta precatória ao juízo de Ribeirão Preto/SP para a oitiva de uma testemunha. Ao receber a carta, o juízo deprecado verifica que a testemunha se mudou para Franca/SP. Segundo o CPC, o juízo de Ribeirão Preto deve:",
  "options": [
   "devolver a carta ao juízo de Campinas sem cumprimento, para que este expeça nova precatória dirigida ao juízo de Franca",
   "encaminhar a carta ao juízo de Franca, comunicando o fato ao órgão expedidor, que intimará as partes",
   "recusar o cumprimento por decisão motivada, já que a carta deixou de preencher os requisitos legais do art. 260",
   "suscitar conflito de competência perante o Tribunal de Justiça, pois o ato passou a ser de competência de outra comarca",
   "expedir nova carta precatória, em nome próprio, ao juízo de Franca, que lhe devolverá o ato cumprido para remessa à origem"
  ],
  "answer": 1,
  "explanation": "O art. 262 do CPC diz que \"a carta tem caráter itinerante, podendo, antes ou depois de lhe ser ordenado o cumprimento, ser encaminhada a juízo diverso do que dela consta, a fim de se praticar o ato\", e o parágrafo único diz que esse encaminhamento \"será imediatamente comunicado ao órgão expedidor, que intimará as partes\". Por isso, não é preciso devolver a carta para nova expedição, nem o juízo deprecado expede carta própria. A recusa de cumprimento só cabe nas hipóteses do art. 267, que diz que o juiz recusará a carta precatória ou arbitral, por decisão motivada, quando ela não tiver os requisitos legais, quando faltar ao juiz competência em razão da matéria ou da hierarquia ou quando houver dúvida sobre sua autenticidade; a mudança da testemunha não se enquadra em nenhuma delas. Também não há conflito de competência: nenhum juízo se recusa a julgar a causa.",
  "lawRef": "CPC (Lei 13.105/2015), art. 262 (caráter itinerante da carta) e art. 267 (recusa de cumprimento)"
 },
 {
  "id": "cpc-m08-autoral-02",
  "origem": "autoral-ia",
  "q": "Em ação de conhecimento pelo procedimento comum, o réu, alegando que a carta de citação foi entregue a pessoa estranha, comparece aos autos apenas para arguir a nulidade da citação, sem apresentar contestação. O juiz verifica que a citação foi válida e rejeita a alegação. Nesse caso:",
  "options": [
   "o prazo de contestação começa a correr da intimação da decisão que rejeitou a arguição, pois o comparecimento interrompe o prazo",
   "o réu deve ser citado novamente, já que a simples arguição de nulidade obriga o juízo a repetir o ato por cautela",
   "o comparecimento supre a citação, e o prazo de contestação flui por inteiro a partir da data em que o réu ingressou nos autos",
   "o réu será considerado revel, pois o prazo de defesa correu normalmente a partir da citação válida já realizada",
   "a revelia só será decretada se o réu não contestar em 15 dias contados da intimação da decisão que rejeitou a nulidade"
  ],
  "answer": 3,
  "explanation": "O art. 239, § 1º, do CPC diz que \"o comparecimento espontâneo do réu ou do executado supre a falta ou a nulidade da citação, fluindo a partir desta data o prazo para apresentação de contestação ou de embargos à execução\". Essa regra só socorre o réu se a citação era de fato inexistente ou nula. Já o § 2º diz que, \"rejeitada a alegação de nulidade, tratando-se de processo de: I - conhecimento, o réu será considerado revel; II - execução, o feito terá seguimento\". Como a citação foi válida, o prazo de defesa correu desde ela, e o réu que só arguiu a nulidade, sem contestar, assume o risco da revelia. Não há interrupção do prazo nem reabertura dele a partir da decisão, e o juiz não precisa repetir uma citação válida.",
  "lawRef": "CPC (Lei 13.105/2015), art. 239, §§ 1º e 2º (comparecimento espontâneo e rejeição da nulidade)"
 },
 {
  "id": "cpc-m08-autoral-03",
  "origem": "autoral-ia",
  "q": "O prazo prescricional de uma pretensão de cobrança terminaria em 10 de maio. A ação foi protocolada em 2 de maio; o despacho que ordenou a citação saiu em 20 de maio, e o autor recolheu as despesas da diligência no dia seguinte. Por demora exclusiva do cartório, o réu só foi citado em julho. Quanto à prescrição:",
  "options": [
   "foi interrompida pelo despacho de 20 de maio, com efeito retroativo a 2 de maio, de modo que não se consumou",
   "consumou-se, porque a interrupção decorre do despacho que ordena a citação, proferido depois do fim do prazo",
   "consumou-se, porque a interrupção da prescrição só ocorre com a citação válida do réu, realizada em julho",
   "foi interrompida na data da citação, em julho, mas o atraso do cartório permite ao juiz relevar a prescrição",
   "foi interrompida pelo despacho de 20 de maio, sem retroação, salvo se o autor provar que o réu se ocultou"
  ],
  "answer": 0,
  "explanation": "O art. 240, § 1º, do CPC diz que \"a interrupção da prescrição, operada pelo despacho que ordena a citação, ainda que proferido por juízo incompetente, retroagirá à data de propositura da ação\". O § 2º diz que incumbe ao autor adotar, no prazo de 10 dias, as providências necessárias para viabilizar a citação, sob pena de não haver a retroação; e o § 3º diz que \"a parte não será prejudicada pela demora imputável exclusivamente ao serviço judiciário\". Como a ação foi proposta com o protocolo (art. 312 diz que se considera proposta a ação quando a petição inicial for protocolada), em 2 de maio, e o autor agiu a tempo, a interrupção retroage a essa data. Erram as alternativas que ligam a interrupção à citação: a citação válida gera litispendência, litigiosidade da coisa e mora (art. 240, caput), mas a interrupção da prescrição se liga ao despacho, com retroação.",
  "lawRef": "CPC (Lei 13.105/2015), art. 240, §§ 1º a 3º, e art. 312"
 },
 {
  "id": "cpc-m08-autoral-04",
  "origem": "autoral-ia",
  "q": "Não havendo risco de perecimento do direito, o oficial de justiça pode realizar validamente, segundo o art. 244 do CPC, a citação:",
  "options": [
   "do noivo, no segundo dia seguinte ao casamento, desde que a citação seja feita fora da residência do casal",
   "do irmão do falecido, no quinto dia após o óbito, por ser o irmão parente colateral e não ascendente ou descendente",
   "de pessoa que participa de culto religioso, se a citação for feita de forma discreta e na saída do templo, durante o culto",
   "do neto do falecido, no próprio dia do óbito, porque a restrição legal alcança apenas cônjuge, companheiro, pais e filhos",
   "do sobrinho do falecido, no terceiro dia após o óbito, pois ele é parente colateral de terceiro grau"
  ],
  "answer": 4,
  "explanation": "O art. 244 do CPC diz que não se fará a citação, salvo para evitar o perecimento do direito: \"I - de quem estiver participando de ato de culto religioso; II - de cônjuge, de companheiro ou de qualquer parente do morto, consanguíneo ou afim, em linha reta ou na linha colateral em segundo grau, no dia do falecimento e nos 7 (sete) dias seguintes; III - de noivos, nos 3 (três) primeiros dias seguintes ao casamento; IV - de doente, enquanto grave o seu estado\". O sobrinho é parente colateral de terceiro grau, fora da restrição, e pode ser citado. O irmão é colateral de segundo grau e está protegido por 7 dias; o neto é parente em linha reta, alcançado em qualquer grau; o noivo está nos 3 primeiros dias após o casamento, sem exceção pelo local; e quem participa de culto não pode ser citado durante o ato, por mais discreta que seja a diligência.",
  "lawRef": "CPC (Lei 13.105/2015), art. 244 (restrições temporárias à citação)"
 },
 {
  "id": "cpc-m08-autoral-05",
  "origem": "autoral-ia",
  "q": "Sociedade empresária de grande porte, cadastrada nos sistemas do Poder Judiciário, recebe citação eletrônica e não confirma o recebimento no prazo legal, sem nenhum motivo. De acordo com o art. 246 do CPC:",
  "options": [
   "considera-se citada no quinto dia útil seguinte ao envio, iniciando-se daí o prazo de resposta, por força do dever de manter cadastro",
   "a citação se aperfeiçoa automaticamente após 10 dias corridos sem consulta, regra aplicável a todas as pessoas jurídicas",
   "a citação será feita por outro meio, e a empresa deverá justificar a falta de confirmação, sob pena de multa de até 5% do valor da causa",
   "a citação será repetida por meio eletrônico, e só depois de duas tentativas frustradas o juiz poderá aplicar multa de até 10% do valor da causa",
   "a empresa será considerada revel, pois a falta de confirmação em 5 dias úteis equivale à recusa injustificada de receber a citação"
  ],
  "answer": 2,
  "explanation": "Com as mudanças da Lei 14.195/2021 (que alterou as regras de citação eletrônica do CPC), o art. 246, § 1º-A, diz que a ausência de confirmação \"em até 3 (três) dias úteis, contados do recebimento da citação eletrônica\" implica a citação pelo correio, por oficial de justiça, pelo escrivão (se o citando comparecer em cartório) ou por edital. O § 1º-B diz que, na primeira oportunidade de falar nos autos, o réu assim citado deverá apresentar justa causa para a falta de confirmação, e o § 1º-C diz que deixar de confirmar sem justa causa é \"ato atentatório à dignidade da justiça, passível de multa de até 5% (cinco por cento) do valor da causa\". A regra do quinto dia útil (art. 231, IX) só vale quando há confirmação. A ciência automática em 10 dias corridos é regra da regulamentação do CNJ para pessoas jurídicas de direito público, não para empresas privadas. Não há revelia nem multa de 10%.",
  "lawRef": "CPC (Lei 13.105/2015), art. 246, §§ 1º-A a 1º-C, e art. 231, IX"
 },
 {
  "id": "cpc-m08-autoral-06",
  "origem": "autoral-ia",
  "q": "Em execução de título extrajudicial, o oficial de justiça procurou o executado em sua residência por duas vezes, suspeitou de ocultação e avisou a vizinha de que voltaria no dia útil seguinte, em hora marcada. No retorno, o executado estava ausente, e a citação foi dada por feita. Considera-se dia do começo do prazo de embargos:",
  "options": [
   "a data da juntada aos autos do mandado cumprido, ainda que a carta de ciência ao executado seja enviada depois",
   "a data em que o oficial retornou e deu por feita a citação, pois a hora certa é citação pessoal ficta e se aperfeiçoa no ato",
   "a data do envio, pelo escrivão, da carta, telegrama ou correspondência eletrônica que dá ciência da citação ao executado",
   "a data da juntada aos autos do aviso de recebimento da carta de ciência enviada pelo escrivão ao executado após a diligência",
   "o dia útil seguinte ao fim do prazo de 10 dias de que o escrivão dispõe para enviar ao executado a correspondência de ciência"
  ],
  "answer": 0,
  "explanation": "O art. 252 do CPC diz que, quando o oficial houver procurado o citando \"por 2 (duas) vezes\" em seu domicílio ou residência sem o encontrar, deverá, havendo suspeita de ocultação, intimar pessoa da família ou, na falta, qualquer vizinho de que, \"no dia útil imediato\", voltará para efetuar a citação na hora designada. O art. 254 diz que, feita a citação com hora certa, o escrivão enviará ao citando, \"no prazo de 10 (dez) dias, contado da data da juntada do mandado aos autos\", carta, telegrama ou correspondência eletrônica dando-lhe ciência de tudo. Essa comunicação é complementar e não marca o prazo: o art. 231, § 4º, diz que se aplica à citação com hora certa o inciso II do caput, isto é, conta-se da \"data de juntada aos autos do mandado cumprido\". Se o executado permanecer revel, a Súmula 196 do STJ diz que será nomeado curador especial, com legitimidade para apresentar embargos.",
  "lawRef": "CPC (Lei 13.105/2015), arts. 231, II e § 4º, 252 e 254; Súmula 196 do STJ"
 },
 {
  "id": "cpc-m08-autoral-07",
  "origem": "autoral-ia",
  "q": "Sobre a citação por edital, de acordo com o CPC, assinale a alternativa correta.",
  "options": [
   "O prazo do edital é fixado pelo juiz entre 15 e 30 dias e começa a fluir da data da última publicação, quando houver mais de uma",
   "A publicação do edital em jornal local de ampla circulação é requisito obrigatório, sob pena de nulidade da citação",
   "Ao réu citado por edital que permanecer revel não se nomeia curador especial, pois o edital já assegura a ciência ficta",
   "O prazo para contestar começa a correr da data da publicação do edital na plataforma de editais do Conselho Nacional de Justiça",
   "Quem alega dolosamente as circunstâncias que autorizam o edital fica sujeito a multa de 5 salários mínimos, em favor do citando"
  ],
  "answer": 4,
  "explanation": "O art. 258 do CPC diz que \"a parte que requerer a citação por edital, alegando dolosamente a ocorrência das circunstâncias autorizadoras para sua realização, incorrerá em multa de 5 (cinco) vezes o salário-mínimo\", e o parágrafo único diz que \"a multa reverterá em benefício do citando\". Quanto às erradas: o art. 257, III, diz que o juiz fixa o prazo, \"que variará entre 20 (vinte) e 60 (sessenta) dias, fluindo da data da publicação única ou, havendo mais de uma, da primeira\"; o parágrafo único do art. 257 diz que o juiz \"poderá\" determinar publicação também em jornal local, o que é faculdade, não requisito; o art. 257, IV, exige a advertência de que será nomeado curador especial em caso de revelia, e o art. 72, II, diz que o juiz nomeará curador especial ao réu revel citado por edital ou com hora certa; e o art. 231, IV, diz que o prazo começa no \"dia útil seguinte ao fim da dilação assinada pelo juiz\", não na publicação.",
  "lawRef": "CPC (Lei 13.105/2015), arts. 72, II, 231, IV, 257 e 258 (citação por edital)"
 },
 {
  "id": "cpc-m08-autoral-08",
  "origem": "autoral-ia",
  "q": "Na contestação, o réu pediu expressamente que as intimações fossem publicadas em nome do advogado Dr. Paulo. A sentença foi publicada apenas em nome da Dra. Lúcia, também constituída nos autos, e o prazo de apelação se esgotou sem recurso. Ao tomar ciência, o réu pode:",
  "options": [
   "nada fazer, pois a intimação feita em nome de qualquer dos advogados constituídos é válida, já que a Dra. Lúcia também tem poderes nos autos",
   "apelar, arguindo a nulidade da intimação em capítulo preliminar, e o recurso será tido por tempestivo se o vício for reconhecido",
   "apenas ajuizar ação rescisória, pois a sentença transitou em julgado com o fim do prazo contado da publicação",
   "requerer a nulidade por simples petição, que deverá ser apresentada no prazo de 5 dias contados da publicação defeituosa",
   "apelar, mas somente depois de obter decisão que reconheça a nulidade, pois o vício não pode ser arguido no próprio recurso"
  ],
  "answer": 1,
  "explanation": "O art. 272, § 5º, do CPC diz: \"Constando dos autos pedido expresso para que as comunicações dos atos processuais sejam feitas em nome dos advogados indicados, o seu desatendimento implicará nulidade\". Sem esse pedido, valeria a intimação em nome de qualquer advogado constituído; com ele, a publicação em nome de outro profissional é nula, e o prazo não corre validamente, de modo que não há trânsito em julgado a justificar rescisória. Quanto à forma de alegar, o § 8º diz que \"a parte arguirá a nulidade da intimação em capítulo preliminar do próprio ato que lhe caiba praticar, o qual será tido por tempestivo se o vício for reconhecido\". Só quando não for possível praticar o ato de imediato, por precisar de acesso prévio aos autos, o § 9º diz que a parte se limitará a arguir a nulidade, contando-se o prazo da intimação da decisão que a reconheça. Não há prazo de 5 dias para isso.",
  "lawRef": "CPC (Lei 13.105/2015), art. 272, §§ 5º, 8º e 9º (nulidade da intimação)"
 },
 {
  "id": "cpc-m08-autoral-09",
  "origem": "autoral-ia",
  "q": "Em ação de cobrança proposta por criança, representada pela mãe, o Ministério Público não foi intimado em nenhum momento. A sentença julgou o pedido procedente. O réu apelou, alegando apenas a nulidade pela falta de intimação do MP. Segundo o CPC, o tribunal:",
  "options": [
   "deve anular o processo desde a citação, pois a falta de intervenção do MP gera nulidade absoluta, que dispensa qualquer análise de prejuízo",
   "não pode conhecer da alegação, porque a nulidade pela falta de intimação do MP só pode ser arguida pelo próprio Ministério Público",
   "deve anular apenas a sentença, porque os atos anteriores a ela foram praticados validamente sem a presença do MP",
   "só pode decretar a nulidade depois de intimar o MP, que se manifestará sobre a existência ou a inexistência de prejuízo",
   "deve anular todos os atos desde a petição inicial e determinar a redistribuição do feito a outro juízo, com nova citação do réu"
  ],
  "answer": 3,
  "explanation": "O art. 178, II, do CPC diz que o MP intervém nos processos que envolvam interesse de incapaz. O art. 279 diz que \"é nulo o processo quando o membro do Ministério Público não for intimado a acompanhar o feito em que deva intervir\"; o § 1º diz que, se o processo tramitou sem conhecimento do MP, o juiz invalidará os atos praticados \"a partir do momento em que ele deveria ter sido intimado\"; e o § 2º diz que \"a nulidade só pode ser decretada após a intimação do Ministério Público, que se manifestará sobre a existência ou a inexistência de prejuízo\". Assim, a lei não trata a nulidade como automática: o MP deve ser ouvido antes, e, como a sentença foi favorável à incapaz, é possível que ele aponte a falta de prejuízo. A anulação, quando cabível, alcança os atos a partir do momento em que o MP deveria ter sido intimado, e não necessariamente desde a petição inicial ou só a sentença; não há redistribuição.",
  "lawRef": "CPC (Lei 13.105/2015), art. 178, II, e art. 279, §§ 1º e 2º"
 },
 {
  "id": "cpc-m08-autoral-10",
  "origem": "autoral-ia",
  "q": "O réu não foi intimado da juntada do laudo pericial e não pôde se manifestar sobre ele. Ao sentenciar, o juiz percebe o vício, mas conclui que, mesmo considerando o laudo, o pedido do autor deve ser julgado improcedente. Nessa situação, o juiz:",
  "options": [
   "deve anular os atos a partir da juntada do laudo, pois a intimação feita sem as prescrições legais é nula, nos termos do art. 280",
   "deve anular todos os atos posteriores à juntada do laudo, inclusive os independentes, para evitar a contaminação da sentença",
   "não pronunciará a nulidade nem mandará repetir o ato, e julgará improcedente o pedido, em favor do próprio réu",
   "deve intimar o réu para se manifestar sobre o laudo, porque a nulidade de intimação é absoluta e deve ser sempre suprida",
   "deve aguardar a alegação do réu, pois a nulidade só é decretada se arguida na primeira oportunidade, sob pena de preclusão"
  ],
  "answer": 2,
  "explanation": "O art. 282, § 2º, do CPC diz: \"Quando puder decidir o mérito a favor da parte a quem aproveite a decretação da nulidade, o juiz não a pronunciará nem mandará repetir o ato ou suprir-lhe a falta\". O vício prejudicou o réu, mas a sentença lhe será favorável, de modo que repetir o ato seria inútil. O § 1º do mesmo artigo reforça que \"o ato não será repetido nem sua falta será suprida quando não prejudicar a parte\" (sem prejuízo não há nulidade). O art. 280, que diz que citações e intimações feitas sem observância das prescrições legais são nulas, deve ser lido com os arts. 282 e 283. Além disso, o art. 281 diz que, anulado o ato, ficam sem efeito apenas os subsequentes \"que dele dependam\", e não os independentes. A preclusão do art. 278 (alegação na primeira oportunidade de falar nos autos) não é o fundamento aqui, pois o juiz pode aproveitar o processo de ofício.",
  "lawRef": "CPC (Lei 13.105/2015), art. 282, §§ 1º e 2º; arts. 278, 280 e 281"
 },
 {
   "id": "cpc-m08-autoral-11",
   "origem": "autoral-ia",
   "q": "Sobre a citação de quem é mentalmente incapaz ou está impossibilitado de recebê-la, segundo o art. 245 do CPC, analise as afirmativas.\n\nI. Não se fará citação quando se verificar que o citando é mentalmente incapaz ou está impossibilitado de recebê-la.\nII. Para examinar o citando, o juiz nomeará médico, que apresentará laudo no prazo de 10 (dez) dias.\nIII. Dispensa-se a nomeação do médico se pessoa da família apresentar declaração do médico do citando que ateste a incapacidade deste.\nIV. Reconhecida a impossibilidade, o juiz nomeará curador ao citando, restringindo a nomeação à causa, e a citação será feita na pessoa do curador.\n\nEstão corretas:",
   "options": [
     "I e II, apenas.",
     "II e IV, apenas.",
     "I, III e IV, apenas.",
     "II, III e IV, apenas.",
     "I, II e III, apenas."
   ],
   "answer": 2,
   "explanation": "O item II está errado: o art. 245, § 2º, dá ao médico nomeado o prazo de 5 (cinco) dias: “Para examinar o citando, o juiz nomeará médico, que apresentará laudo no prazo de 5 (cinco) dias”. Estão corretos o caput (“Não se fará citação quando se verificar que o citando é mentalmente incapaz ou está impossibilitado de recebê-la”), o § 3º (dispensa da nomeação se pessoa da família apresentar declaração médica da incapacidade) e os §§ 4º e 5º (curador restrito à causa, que será citado e defenderá os interesses do citando).",
   "lawRef": "CPC (Lei 13.105/2015), art. 245, caput e §§ 2º a 5º"
 },
 {
   "id": "cpc-m08-autoral-12",
   "origem": "autoral-ia",
   "q": "Em condomínio edilício com controle de acesso, foi deferida a citação do réu pelo correio, e a carta foi entregue ao funcionário da portaria responsável pelo recebimento de correspondência. Segundo o art. 248, § 4º, do CPC:",
   "options": [
     "a entrega só é válida se o citando tiver autorizado previamente a portaria por escrito, e o funcionário não pode recusar a carta.",
     "é inválida a entrega a funcionário da portaria, devendo a carta ser entregue pessoalmente ao citando ou ao síndico do condomínio.",
     "a entrega é válida, e o funcionário da portaria não pode recusar-se a recebê-la em nenhuma hipótese prevista em regulamento.",
     "a entrega é válida apenas se feita na presença de duas testemunhas, podendo o funcionário recusá-la sem qualquer declaração.",
     "é válida a entrega à portaria, que poderá recusá-la se o funcionário declarar, por escrito, que o destinatário está ausente."
   ],
   "answer": 4,
   "explanation": "O art. 248, § 4º, estabelece: “Nos condomínios edilícios ou nos loteamentos com controle de acesso, será válida a entrega do mandado a funcionário da portaria responsável pelo recebimento de correspondência, que, entretanto, poderá recusar o recebimento, se declarar, por escrito, sob as penas da lei, que o destinatário da correspondência está ausente”. A regra, portanto, valida a entrega à portaria, mas admite a recusa condicionada a declaração escrita; não exige testemunhas nem autorização prévia do citando.",
   "lawRef": "CPC (Lei 13.105/2015), art. 248, § 4º"
 },
 {
   "id": "cpc-m08-autoral-13",
   "origem": "autoral-ia",
   "q": "Segundo o art. 250 do CPC, o mandado que o oficial de justiça tiver de cumprir conterá determinados elementos. Assinale a alternativa INCORRETA.",
   "options": [
     "O mandado conterá a assinatura do juiz da causa, dispensada a do escrivão ou chefe de secretaria.",
     "O mandado conterá os nomes do autor e do citando e seus respectivos domicílios ou residências.",
     "O mandado conterá a finalidade da citação, com a menção do prazo para contestar, sob pena de revelia, ou para embargar.",
     "O mandado conterá, se for o caso, a intimação do citando para comparecer, com advogado ou defensor público, à audiência de conciliação ou de mediação.",
     "O mandado conterá a cópia da petição inicial, do despacho ou da decisão que deferir tutela provisória."
   ],
   "answer": 0,
   "explanation": "O art. 250, VI, exige “a assinatura do escrivão ou do chefe de secretaria e a declaração de que o subscreve por ordem do juiz”; não se dispensa essa assinatura nem se exige a do juiz, e por isso a primeira alternativa é a incorreta. As demais reproduzem os incisos I (nomes e domicílios), II (finalidade, prazo para contestar sob pena de revelia ou para embargar), IV (intimação para a audiência de conciliação ou mediação, acompanhado de advogado ou defensor público) e V (cópia da inicial e da decisão que deferir tutela provisória).",
   "lawRef": "CPC (Lei 13.105/2015), art. 250, I a VI"
 },
 {
   "id": "cpc-m08-autoral-14",
   "origem": "autoral-ia",
   "q": "Quanto à devolução da carta precatória cumprida, o art. 268 do CPC determina que ela será devolvida ao juízo de origem no prazo de:",
   "options": [
     "5 (cinco) dias, mediante traslado das peças principais, pagas as custas pela parte.",
     "15 (quinze) dias, independentemente de traslado, pagas as custas pela parte interessada.",
     "10 (dez) dias, mediante traslado das peças, ficando as custas a cargo do juízo deprecante.",
     "10 (dez) dias, independentemente de traslado, pagas as custas pela parte.",
     "30 (trinta) dias, independentemente de traslado, ficando as custas a cargo do juízo deprecado."
   ],
   "answer": 3,
   "explanation": "O art. 268 dispõe: “Cumprida a carta, será devolvida ao juízo de origem no prazo de 10 (dez) dias, independentemente de traslado, pagas as custas pela parte”. Estão erradas as alternativas que alteram o prazo (5, 15 ou 30 dias), que exigem traslado ou que transferem as custas aos juízos deprecante ou deprecado. Não se confunda esse prazo de devolução com o prazo para cumprimento, que é fixado pelo juiz em todas as cartas, nos termos do art. 261, “atendendo à facilidade das comunicações e à natureza da diligência”.",
   "lawRef": "CPC (Lei 13.105/2015), art. 268; art. 261, caput"
 },
 {
   "id": "cpc-m08-autoral-15",
   "origem": "autoral-ia",
   "q": "Sobre a citação por edital, segundo o art. 256 do CPC, analise as afirmativas.\n\nI. Considera-se inacessível, para efeito de citação por edital, o país que recusar o cumprimento de carta rogatória.\nII. No caso de ser inacessível o lugar em que se encontrar o réu, a notícia de sua citação será divulgada também pelo rádio, se na comarca houver emissora de radiodifusão.\nIII. O réu será considerado em local ignorado ou incerto se infrutíferas as tentativas de sua localização, inclusive mediante requisição de informações sobre seu endereço nos cadastros de órgãos públicos ou de concessionárias de serviços públicos.\nIV. A divulgação pelo rádio, no caso de lugar inacessível, é obrigatória ainda que na comarca não haja emissora de radiodifusão.\n\nEstão corretas:",
   "options": [
     "I e II, apenas.",
     "I, II e III, apenas.",
     "II, III e IV, apenas.",
     "I, III e IV, apenas.",
     "I, II, III e IV."
   ],
   "answer": 1,
   "explanation": "O art. 256 traz as regras dos itens I a III: § 1º (“Considera-se inacessível, para efeito de citação por edital, o país que recusar o cumprimento de carta rogatória”), § 2º (divulgação “também pelo rádio, se na comarca houver emissora de radiodifusão”) e § 3º (local ignorado ou incerto se “infrutíferas as tentativas de sua localização”). O item IV erra porque a divulgação pelo rádio só se faz se houver emissora na comarca, ou seja, não é obrigatória quando ela inexiste.",
   "lawRef": "CPC (Lei 13.105/2015), art. 256, §§ 1º a 3º"
 },
 {
   "id": "cpc-m08-autoral-16",
   "origem": "autoral-ia",
   "q": "Sobre a citação com hora certa, assinale a alternativa INCORRETA, segundo o art. 253 do CPC.",
   "options": [
     "No dia e na hora designados, o oficial de justiça comparecerá ao domicílio ou à residência do citando, independentemente de novo despacho.",
     "Se o citando não estiver presente, o oficial procurará saber as razões da ausência e dará por feita a citação, ainda que ele se tenha ocultado em outra comarca.",
     "A citação com hora certa só será efetivada se a pessoa da família ou o vizinho que houver sido intimado estiver presente e aceitar receber o mandado.",
     "Da certidão da ocorrência, o oficial de justiça deixará contrafé com qualquer pessoa da família ou vizinho, declarando-lhe o nome.",
     "O oficial de justiça fará constar do mandado a advertência de que será nomeado curador especial se houver revelia."
   ],
   "answer": 2,
   "explanation": "A incorreta é a que exige a presença e a aceitação do familiar ou vizinho. O art. 253, § 2º, diz o contrário: “A citação com hora certa será efetivada mesmo que a pessoa da família ou o vizinho que houver sido intimado esteja ausente, ou se, embora presente, a pessoa da família ou o vizinho se recusar a receber o mandado”. As demais correspondem ao caput (comparecimento “independentemente de novo despacho”), ao § 1º (citação dada por feita “ainda que o citando se tenha ocultado em outra comarca”), ao § 3º (contrafé) e ao § 4º (advertência de curador especial).",
   "lawRef": "CPC (Lei 13.105/2015), art. 253, caput e §§ 1º a 4º"
 },
 {
   "id": "cpc-m08-autoral-17",
   "origem": "autoral-ia",
   "q": "Nos termos do art. 290 do CPC, será cancelada a distribuição do feito se a parte não realizar o pagamento das custas e despesas de ingresso no prazo de:",
   "options": [
     "5 (cinco) dias, contados do protocolo da petição inicial, independentemente de qualquer intimação.",
     "10 (dez) dias, contados da intimação pessoal da parte, vedada a intimação do advogado para esse fim.",
     "30 (trinta) dias, contados da distribuição, extinguindo-se então o processo com resolução de mérito.",
     "20 (vinte) dias, contados da intimação do advogado, salvo se houver pedido de parcelamento das custas.",
     "15 (quinze) dias, contados da intimação feita na pessoa de seu advogado."
   ],
   "answer": 4,
   "explanation": "O art. 290 prevê: “Será cancelada a distribuição do feito se a parte, intimada na pessoa de seu advogado, não realizar o pagamento das custas e despesas de ingresso em 15 (quinze) dias”. Há, portanto, três elementos: a intimação (que se faz na pessoa do advogado, não da parte), o prazo de 15 dias e a consequência, que é o cancelamento da distribuição, e não a extinção com resolução de mérito. As demais alternativas trocam algum desses elementos.",
   "lawRef": "CPC (Lei 13.105/2015), art. 290"
 },
 {
   "id": "cpc-m08-autoral-18",
   "origem": "autoral-ia",
   "q": "Sobre o valor da causa, segundo o art. 292 do CPC, analise as afirmativas.\n\nI. Na ação de alimentos, o valor da causa é a soma de 12 (doze) prestações mensais pedidas pelo autor.\nII. Na ação em que os pedidos são alternativos, o valor da causa é o do pedido de menor valor.\nIII. Na ação em que houver pedido subsidiário, o valor da causa é o valor do pedido principal.\nIV. Na ação em que há cumulação de pedidos, o valor da causa é a quantia correspondente à soma dos valores de todos eles.\n\nEstão corretas:",
   "options": [
     "I e III, apenas.",
     "I, III e IV, apenas.",
     "II, III e IV, apenas.",
     "I, II e IV, apenas.",
     "I, II, III e IV."
   ],
   "answer": 1,
   "explanation": "O item II está errado. O art. 292, VII, determina que, “na ação em que os pedidos são alternativos, o de maior valor”, e não o de menor. Os demais estão corretos: o item I corresponde ao inciso III (“na ação de alimentos, a soma de 12 (doze) prestações mensais pedidas pelo autor”), o item III ao inciso VIII (“na ação em que houver pedido subsidiário, o valor do pedido principal”) e o item IV ao inciso VI (“na ação em que há cumulação de pedidos, a quantia correspondente à soma dos valores de todos eles”). A regra do pedido subsidiário é diferente da do alternativo.",
   "lawRef": "CPC (Lei 13.105/2015), art. 292, III, VI, VII e VIII"
 },
 {
   "id": "cpc-m08-autoral-19",
   "origem": "autoral-ia",
   "q": "O art. 238, parágrafo único, do CPC dispõe que a citação será efetivada em até:",
   "options": [
     "30 (trinta) dias a partir da distribuição da petição inicial, sob pena de extinção do processo.",
     "60 (sessenta) dias a partir do despacho que a ordenar, prorrogáveis por igual período.",
     "45 (quarenta e cinco) dias a partir do despacho que a ordenar, sob pena de cancelamento da distribuição.",
     "45 (quarenta e cinco) dias a partir da propositura da ação.",
     "90 (noventa) dias a partir da propositura da ação, salvo se o réu residir em outra comarca."
   ],
   "answer": 3,
   "explanation": "O parágrafo único do art. 238, acrescentado pela Lei nº 14.195/2021, estabelece: “A citação será efetivada em até 45 (quarenta e cinco) dias a partir da propositura da ação”. O termo inicial é a propositura (o art. 312 diz que “Considera-se proposta a ação quando a petição inicial for protocolada”), e não o despacho que ordena a citação; além disso, o dispositivo não prevê extinção do processo, cancelamento da distribuição, prorrogação automática nem ampliação do prazo por residência do réu em outra comarca.",
   "lawRef": "CPC (Lei 13.105/2015), art. 238, parágrafo único; art. 312"
 },
 {
   "id": "cpc-m08-autoral-20",
   "origem": "autoral-ia",
   "q": "Sobre as intimações dirigidas ao endereço constante dos autos, o parágrafo único do art. 274 do CPC estabelece que elas:",
   "options": [
     "presumem-se válidas, ainda que não recebidas pessoalmente, se a mudança de endereço não foi comunicada ao juízo, e o prazo corre da juntada do comprovante de entrega.",
     "são nulas se não recebidas pessoalmente pelo interessado, devendo ser repetidas por oficial de justiça, mesmo que a mudança de endereço não tenha sido comunicada.",
     "presumem-se válidas apenas se a correspondência for recebida pelo próprio destinatário ou por pessoa da família, mediante assinatura no aviso de recebimento.",
     "presumem-se válidas, mas os prazos somente fluem da publicação de edital, se o interessado não for encontrado no endereço que consta dos autos.",
     "são válidas, mas o prazo se inicia na data da postagem da correspondência, independentemente da juntada aos autos de qualquer comprovante de entrega."
   ],
   "answer": 0,
   "explanation": "O parágrafo único do art. 274 dispõe: “Presumem-se válidas as intimações dirigidas ao endereço constante dos autos, ainda que não recebidas pessoalmente pelo interessado, se a modificação temporária ou definitiva não tiver sido devidamente comunicada ao juízo, fluindo os prazos a partir da juntada aos autos do comprovante de entrega da correspondência no primitivo endereço”. O ônus de comunicar a mudança é, assim, da parte; o termo inicial é a juntada do comprovante, e não a postagem ou publicação de edital.",
   "lawRef": "CPC (Lei 13.105/2015), art. 274, parágrafo único"
 }
];
