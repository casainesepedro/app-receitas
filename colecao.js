/* Coleção de receitas que vem com a aplicação. Textos escritos para aqui: não são cópias
   das receitas do Cookidoo nem da Monsieur Cuisine, que têm direitos de autor.

   Passos:  M máquina | F forno | R frio ou repouso | - à mão
   Valores: 3m, 20s, 2h  180° (temperatura)  v4 / vc (colher)  b borboleta  i colher inversa  A espiga  V vapor
   Escritas para a Bimby; na Monsieur Cuisine são convertidas como todas as outras. */
(function (raiz) {
  'use strict';
  const R = [
    ['Bolo de iogurte', 'Bolos', 10, 24, 10, 'Fácil', '4 ovos|250 g de açúcar|raspa de limão|125 g de iogurte natural|100 g de óleo|250 g de farinha com fermento', `
F 180° | Pré-aquece o forno. Unta a forma e polvilha com farinha.
M 3m 37° v4 b | Bate os ovos com o açúcar e a raspa de limão até ficar claro.
M 15s v4 | Retira a borboleta, junta o iogurte e o óleo e mistura.
M 15s v3 | Junta a farinha com fermento e envolve, só até deixar de se ver.
F 180° 40m | Deita na forma e coze. Confirma com um palito.
- | Deixa arrefecer 10 minutos e desenforma.`],
    ['Bolo de cenoura com chocolate', 'Bolos', 12, 24, 20, 'Fácil', '300 g de cenoura|150 g de óleo|4 ovos|250 g de açúcar|250 g de farinha|2 c. chá de fermento em pó|Cobertura:|150 g de chocolate negro|150 g de natas', `
F 180° | Pré-aquece o forno e unta a forma.
M 20s v7 | Tritura a cenoura em pedaços com o óleo.
M 1m v5 | Junta os ovos e o açúcar e bate.
M 15s v3 | Junta a farinha e o fermento e envolve.
F 180° 45m | Deita na forma e coze. Confirma com um palito.
M 4m 50° v2 | Com o copo lavado, derrete o chocolate partido com as natas.
- | Cobre o bolo já frio.`],
    ['Pão de ló', 'Bolos', 10, 22, 15, 'Média', '6 ovos|200 g de açúcar|150 g de farinha|1 pitada de sal', `
F 180° | Pré-aquece o forno e forra a forma com papel vegetal.
M 6m 37° v4 b | Bate os ovos com o açúcar e o sal.
M 6m v4 b | Continua a bater, agora sem calor, até triplicar de volume.
- | Peneira a farinha para cima do preparado e envolve com a espátula, de baixo para cima, sem bater.
F 180° 30m | Deita na forma e coze sem abrir o forno nos primeiros 20 minutos. Confirma com um palito.`],
    ['Bolo de laranja', 'Bolos', 10, 24, 15, 'Fácil', '1 laranja|4 ovos|250 g de açúcar|120 g de óleo|250 g de farinha|2 c. chá de fermento em pó', `
F 180° | Pré-aquece o forno e unta a forma.
- | Lava a laranja, corta-a em quartos e retira as pontas, os caroços e a parte branca do centro. A casca fica.
M 30s v8 | Tritura a laranja com o óleo até ficar em puré.
M 1m v5 | Junta os ovos e o açúcar e bate.
M 15s v3 | Junta a farinha e o fermento e envolve.
F 180° 40m | Deita na forma e coze. Confirma com um palito.`],
    ['Bolo de chocolate húmido', 'Bolos', 12, 24, 15, 'Fácil', '3 ovos|280 g de açúcar|120 g de óleo|240 ml de leite|220 g de farinha|70 g de cacau em pó|2 c. chá de fermento em pó|150 ml de água quente', `
F 180° | Pré-aquece o forno, unta a forma e polvilha com cacau.
M 1m v4 | Bate os ovos com o açúcar.
M 15s v4 | Junta o óleo e o leite e mistura.
M 20s v4 | Junta a farinha, o cacau e o fermento e mistura.
M 10s v3 | Junta a água quente. A massa fica líquida, é mesmo assim.
F 180° 45m | Deita numa forma sem fundo amovível e coze. Confirma com um palito.`],
    ['Bolo mármore', 'Bolos', 12, 24, 20, 'Fácil', '200 g de manteiga|250 g de açúcar|4 ovos|120 ml de leite|300 g de farinha|3 c. chá de fermento em pó|30 g de cacau em pó', `
F 180° | Pré-aquece o forno e unta a forma.
M 2m v4 | Bate a manteiga amolecida com o açúcar até ficar cremosa.
M 1m v4 | Junta os ovos, um a um, com a máquina a trabalhar.
M 20s v4 | Junta o leite, a farinha e o fermento e mistura.
- | Deita dois terços da massa na forma.
M 10s v4 | Junta o cacau à massa que ficou no copo e mistura.
- | Deita a massa escura por cima da clara e passa um garfo em espiral para marmorear.
F 180° 45m | Coze e confirma com um palito.`],
    ['Bolo de noz', 'Bolos', 12, 24, 15, 'Fácil', '200 g de nozes|5 ovos|220 g de açúcar|100 g de manteiga derretida|150 g de farinha|2 c. chá de fermento em pó|1 c. chá de canela em pó', `
F 180° | Pré-aquece o forno e unta a forma.
M 8s v5 | Pica as nozes grosseiramente e reserva.
M 4m 37° v4 b | Bate os ovos com o açúcar até ficar claro.
M 10s v3 | Retira a borboleta, junta a manteiga derretida e mistura.
M 15s v3 i | Junta a farinha, o fermento, a canela e as nozes picadas e envolve.
F 180° 40m | Deita na forma e coze. Confirma com um palito.`],
    ['Bolo de maçã e canela', 'Bolos', 10, 24, 20, 'Fácil', '3 maçãs|3 ovos|200 g de açúcar|120 g de óleo|220 g de farinha|2 c. chá de fermento em pó|2 c. chá de canela em pó', `
F 180° | Pré-aquece o forno e unta a forma.
- | Descasca as maçãs. Corta duas em cubos e uma em fatias finas.
M 1m v4 | Bate os ovos com o açúcar e o óleo.
M 15s v3 | Junta a farinha, o fermento e a canela e envolve.
- | Envolve os cubos com a espátula, deita na forma e dispõe as fatias por cima.
F 180° 45m | Coze e confirma com um palito.`],
    ['Bolo de banana', 'Bolos', 10, 24, 10, 'Fácil', '3 bananas maduras|2 ovos|150 g de açúcar amarelo|100 g de óleo|250 g de farinha|2 c. chá de fermento em pó|80 g de nozes', `
F 175° | Pré-aquece o forno e forra uma forma de bolo inglês.
M 10s v5 | Desfaz as bananas.
M 40s v4 | Junta os ovos, o açúcar e o óleo e bate.
M 15s v3 i | Junta a farinha, o fermento e as nozes partidas e envolve.
F 175° 50m | Deita na forma e coze. Se dourar depressa, tapa com papel de alumínio.`],
    ['Bolo de limão e papoila', 'Bolos', 10, 24, 15, 'Fácil', '3 ovos|220 g de açúcar|raspa de limão|120 g de manteiga derretida|125 g de iogurte natural|250 g de farinha|2 c. chá de fermento em pó|2 c. sopa de sementes de papoila|Cobertura:|150 g de açúcar em pó|30 ml de sumo de limão', `
F 180° | Pré-aquece o forno e unta a forma.
M 2m v4 | Bate os ovos com o açúcar e a raspa de limão.
M 15s v4 | Junta a manteiga derretida e o iogurte e mistura.
M 15s v3 | Junta a farinha, o fermento e as sementes de papoila e envolve.
F 180° 40m | Deita na forma e coze. Confirma com um palito.
- | Mistura o açúcar em pó com o sumo de limão e deita sobre o bolo frio.`],
    ['Bolo de coco', 'Bolos', 10, 24, 10, 'Fácil', '4 ovos|220 g de açúcar|200 ml de leite de coco|100 g de óleo|100 g de coco ralado|220 g de farinha|2 c. chá de fermento em pó', `
F 180° | Pré-aquece o forno e unta a forma.
M 2m v4 | Bate os ovos com o açúcar.
M 15s v4 | Junta o leite de coco e o óleo e mistura.
M 15s v3 | Junta o coco ralado, a farinha e o fermento e envolve.
F 180° 40m | Deita na forma e coze. Confirma com um palito.`],
    ['Bolo de amêndoa sem farinha', 'Bolos', 10, 22, 15, 'Média', '200 g de amêndoas sem pele|200 g de açúcar|5 ovos|raspa de limão|1 c. chá de fermento em pó|40 g de amêndoa laminada', `
F 170° | Pré-aquece o forno e forra a forma com papel vegetal.
M 10s v7 | Mói as amêndoas até ficarem em pó, sem as deixar virar pasta, e reserva.
M 6m 37° v4 b | Bate os ovos com o açúcar e a raspa de limão até ficar fofo.
- | Envolve a amêndoa moída e o fermento com a espátula, com cuidado para não perder o ar.
F 170° 35m | Deita na forma, espalha a amêndoa laminada e coze. Confirma com um palito.`],
    ['Torta de laranja', 'Bolos', 10, 0, 15, 'Média', '6 ovos|300 g de açúcar|raspa de laranja|200 ml de sumo de laranja|30 g de amido de milho', `
F 180° | Pré-aquece o forno. Forra um tabuleiro de 35 × 25 cm com papel vegetal bem untado.
M 1m v4 | Mistura os ovos com o açúcar, a raspa de laranja, o sumo de laranja e o amido de milho.
F 180° 25m | Deita no tabuleiro e coze até estar firme ao toque.
- | Vira sobre papel vegetal polvilhado com açúcar, retira o papel de cima e enrola ainda quente.
R 2h | Leva ao frigorífico antes de cortar.`],
    ['Bolo de bolacha', 'Sobremesas', 12, 22, 30, 'Fácil', '400 g de bolacha Maria|300 ml de água quente|3 c. chá de café solúvel|400 ml de natas bem frias|250 g de mascarpone|120 g de açúcar em pó', `
- | Faz café forte com a água quente e deixa arrefecer num prato fundo.
M 1m v3 b | Bate as natas com o mascarpone e o açúcar em pó até ficar firme. Vigia sempre, para não virar manteiga.
- | Passa a bolacha pelo café, uma a uma, e monta camadas alternadas de bolacha e creme.
- | Tapa com creme e polvilha com bolacha esfarelada.
R 6h | Leva ao frigorífico, de preferência até ao dia seguinte.`],
    ['Cheesecake frio de frutos vermelhos', 'Sobremesas', 12, 24, 30, 'Média', 'Base:|200 g de bolacha digestiva|90 g de manteiga derretida|Creme:|6 folhas de gelatina|400 g de queijo creme|120 g de açúcar|400 ml de natas bem frias|Cobertura:|300 g de frutos vermelhos|80 g de açúcar', `
M 10s v7 | Tritura a bolacha.
M 10s v4 | Junta a manteiga derretida e mistura. Calca no fundo de uma forma de mola.
M 90s v3 b | Com o copo limpo e frio, bate as natas até ficarem firmes, sempre a vigiar. Reserva no frigorífico.
- | Demolha a gelatina 5 minutos em água fria, escorre e derrete-a em 3 colheres de água quente.
M 30s v4 | Mistura o queijo creme com o açúcar. Junta a gelatina derretida em fio, com a máquina a trabalhar.
- | Envolve as natas batidas com a espátula e deita sobre a base.
R 5h | Leva ao frigorífico até ficar firme.
M 12m 100° v1 i | Coze os frutos vermelhos com o açúcar da cobertura. Deixa arrefecer e espalha por cima.`],
    ['Tarte de amêndoa', 'Tartes', 10, 26, 20, 'Média', 'Massa:|200 g de farinha|100 g de manteiga fria|80 g de açúcar|1 ovo|Cobertura:|200 g de amêndoa laminada|120 g de manteiga|120 g de açúcar|60 ml de leite', `
F 180° | Pré-aquece o forno e unta uma tarteira.
M 20s v5 | Mistura a farinha com a manteiga fria em cubos, o açúcar e o ovo, até formar grumos.
- | Forra a tarteira com a massa e pica o fundo com um garfo.
F 180° 15m | Coze a base até começar a dourar.
M 6m 100° v1 i | Coze a manteiga com o açúcar, o leite e a amêndoa laminada da cobertura.
F 180° 20m | Espalha sobre a base e volta ao forno até ficar bem dourada.`],
    ['Tarte de limão', 'Tartes', 10, 24, 25, 'Média', 'Massa:|200 g de farinha|100 g de manteiga fria|60 g de açúcar em pó|1 gema|2 c. sopa de água fria|Recheio:|150 ml de sumo de limão|raspa de limão|180 g de açúcar|4 ovos|100 g de manteiga', `
M 20s v5 | Mistura a farinha com a manteiga fria, o açúcar em pó, a gema e a água até ligar.
R 30m | Embrulha a massa e deixa repousar no frigorífico.
F 180° 20m | Estende, forra a tarteira, tapa com papel e pesos e coze até dourar. Retira os pesos a meio.
M 10m 80° v3 | Coze o sumo e a raspa de limão com o açúcar, os ovos e a manteiga do recheio, até engrossar.
- | Deita o creme na base já cozida e alisa.
R 3h | Leva ao frigorífico até ficar firme.`],
    ['Bolachas de manteiga', 'Bolachas', 40, 0, 30, 'Fácil', '300 g de farinha|200 g de manteiga|100 g de açúcar em pó|1 gema|1 c. chá de essência de baunilha|1 pitada de sal', `
M 25s v5 | Mistura a farinha, a manteiga em cubos, o açúcar em pó, a gema, a baunilha e o sal.
R 1h | Faz um disco, embrulha e leva ao frigorífico.
F 170° | Pré-aquece o forno e forra os tabuleiros com papel vegetal.
- | Estende a massa com meio centímetro e corta as bolachas.
F 170° 13m | Coze até as bordas começarem a dourar. Endurecem ao arrefecer.`],
    ['Bolachas com pepitas de chocolate', 'Bolachas', 24, 0, 15, 'Fácil', '120 g de manteiga amolecida|100 g de açúcar amarelo|70 g de açúcar|1 ovo|200 g de farinha|1 c. chá de bicarbonato de sódio|1 pitada de sal|180 g de pepitas de chocolate', `
M 1m v4 | Bate a manteiga com os dois tipos de açúcar amarelo e branco.
M 20s v4 | Junta o ovo e bate.
M 15s v4 | Junta a farinha, o bicarbonato e o sal e mistura.
M 15s v2 i | Envolve as pepitas de chocolate.
R 1h | Faz bolas do tamanho de uma noz e leva ao frigorífico.
F 180° 11m | Coze bem afastadas. Retira ainda moles no centro.`],
    ['Queques', 'Queques', 12, 0, 10, 'Fácil', '3 ovos|180 g de açúcar|120 g de manteiga derretida|120 ml de leite|250 g de farinha|2 c. chá de fermento em pó|raspa de limão', `
F 190° | Pré-aquece o forno e unta 12 formas pequenas.
M 2m v4 | Bate os ovos com o açúcar e a raspa de limão.
M 15s v4 | Junta a manteiga derretida e o leite e mistura.
M 12s v3 | Junta a farinha e o fermento e envolve o mínimo possível.
F 190° 20m | Enche as formas até dois terços e coze até dourar.`],
    ['Brownies', 'Bolos', 16, 0, 15, 'Fácil', '200 g de chocolate negro|160 g de manteiga|3 ovos|220 g de açúcar|100 g de farinha|1 pitada de sal|100 g de nozes', `
F 180° | Pré-aquece o forno e forra uma forma quadrada de 20 cm.
M 10s v7 | Pica o chocolate partido em pedaços.
M 4m 50° v2 | Junta a manteiga e derrete.
M 30s v4 | Junta o açúcar e os ovos e mistura.
M 15s v3 i | Junta a farinha, o sal e as nozes partidas e envolve.
F 180° 25m | Deita na forma e coze. O centro deve ficar húmido: o palito sai com migalhas.`],
    ['Brioche', 'Pães doces', 12, 0, 25, 'Média', '120 ml de leite|20 g de fermento de padeiro|70 g de açúcar|450 g de farinha|3 ovos|1 c. chá de sal|100 g de manteiga amolecida|1 gema', `
M 2m 37° v2 | Aquece o leite com o fermento de padeiro e o açúcar.
M 3m A | Junta a farinha, os ovos e o sal e amassa.
M 2m A | Junta a manteiga aos pedaços e volta a amassar até a massa ficar lisa.
R 90m | Tapa e deixa levedar num sítio morno, até dobrar de volume.
- | Divide em bolas, põe numa forma de bolo inglês untada e tapa.
R 45m | Deixa levedar outra vez.
F 180° 30m | Pincela com a gema e coze até dourar.`],
    ['Folar doce', 'Pães doces', 12, 0, 30, 'Média', '130 ml de leite|25 g de fermento de padeiro|90 g de açúcar|500 g de farinha|2 ovos|80 g de manteiga amolecida|2 c. chá de canela em pó|1 c. chá de erva-doce|1 pitada de sal|1 gema', `
M 2m 37° v2 | Aquece o leite com o fermento de padeiro e o açúcar.
M 3m A | Junta a farinha, os ovos, a canela, a erva-doce e o sal e amassa.
M 2m A | Junta a manteiga e amassa até a massa ficar lisa.
R 90m | Tapa e deixa levedar até dobrar de volume.
- | Molda uma bola num tabuleiro forrado. Se quiseres, põe um ovo cozido no centro e duas tiras de massa em cruz.
R 40m | Deixa levedar outra vez.
F 180° 35m | Pincela com a gema e coze até dourar.`],
    ['Creme pasteleiro', 'Cremes e coberturas', 8, 0, 5, 'Fácil', '500 ml de leite|4 gemas|110 g de açúcar|45 g de amido de milho|1 c. chá de essência de baunilha', `
M 10s v5 | Mistura o leite, as gemas, o açúcar, o amido de milho e a baunilha.
M 9m 90° v4 | Coze até engrossar.
- | Passa para uma taça e tapa com película encostada ao creme, para não ganhar crosta.
R 2h | Leva ao frigorífico depois de amornar.`],
    ['Cobertura de chocolate', 'Cremes e coberturas', 12, 0, 5, 'Fácil', '200 g de chocolate negro|200 ml de natas|20 g de manteiga', `
M 10s v7 | Pica o chocolate partido em pedaços.
M 4m 50° v2 | Junta as natas e a manteiga e derrete até ficar liso e brilhante.
- | Usa logo para cobrir, ou deixa arrefecer para barrar.`],
    ['Mousse de chocolate sem ovos', 'Sobremesas', 8, 0, 15, 'Fácil', '200 g de chocolate negro|100 ml de leite|400 ml de natas bem frias|40 g de açúcar em pó', `
M 90s v3 b | Com o copo frio, bate as natas com o açúcar em pó até ficarem firmes, sempre a vigiar. Reserva no frigorífico.
M 4m 50° v2 | Derrete o chocolate partido com o leite.
- | Deixa amornar e envolve as natas com a espátula, em três vezes.
R 3h | Distribui por taças e leva ao frigorífico.`],
    ['Arroz doce', 'Sobremesas', 8, 0, 5, 'Fácil', '200 g de arroz carolino|1000 ml de leite|1 casca de limão|1 pau de canela|1 pitada de sal|150 g de açúcar|2 gemas|1 c. chá de canela em pó', `
M 35m 90° v1 i | Coze o arroz com o leite, a casca de limão, o pau de canela e o sal. Põe o cesto em cima da tampa em vez do copo de medida, para não verter.
M 5m 90° v1 i | Junta o açúcar e continua a cozer.
M 3m 80° v1 i | Mistura as gemas com um pouco de arroz quente, junta ao copo e termina.
- | Retira a casca de limão e o pau de canela, deita em taças e polvilha com canela em pó.`],
    ['Doce de morango', 'Cremes e coberturas', 20, 0, 10, 'Fácil', '700 g de morangos|350 g de açúcar|30 ml de sumo de limão', `
M 8s v5 | Tritura os morangos lavados e sem pé.
M 30m 100° v2 | Junta o açúcar e o sumo de limão e coze. Põe o cesto em cima da tampa em vez do copo de medida, para não salpicar.
- | Testa num prato frio: se escorrer depressa, coze mais 5 minutos. Guarda em frascos esterilizados.`],

    /* Adaptadas da Teleculinária: quantidades de lá, passos escritos por nós. O último campo é a origem. */
    ['Tarte de amêndoa palitada', 'Tartes', 8, 0, 15, 'Fácil', 'Massa:|150 g de farinha|100 g de açúcar|100 g de manteiga|2 ovos|50 g de leite|1 c. chá de fermento em pó|raspa de limão|Cobertura:|200 g de amêndoa palitada|150 g de açúcar|70 g de manteiga|50 g de leite', `
F 180° | Pré-aquece o forno. Unta e enfarinha uma tarteira.
M 1m v6 | Bate a farinha, o açúcar, a manteiga, os ovos, o leite, o fermento e a raspa de limão. Raspa as paredes do copo a meio.
F 180° 15m | Alisa a massa na tarteira e coze.
M 4m 100° v1 i | Com o copo limpo, coze a amêndoa palitada com o açúcar, a manteiga e o leite da cobertura.
F 180° 15m | Espalha a cobertura sobre a base e volta ao forno até dourar.`, 'tarte-amendoa-robot-cozinha', 'O tempo da última ida ao forno é uma estimativa: guia-te pela cor.'],
    ['Bolo da avó com amêndoas', 'Bolos', 6, 0, 10, 'Fácil', '200 g de açúcar|150 g de manteiga|3 ovos|200 g de farinha|1 c. chá de fermento em pó|200 g de amêndoa laminada|açúcar em pó q.b.', `
F 180° | Pré-aquece o forno. Unta e enfarinha uma forma baixa de aro.
M 30s v6 | Bate o açúcar com a manteiga e os ovos.
M 30s v6 | Junta a farinha e o fermento e bate. Raspa o copo a meio.
F 180° 35m | Deita na forma, cobre com a amêndoa laminada, calca ao de leve e coze. Confirma com um palito.
- | Desenforma, deixa arrefecer e polvilha com açúcar em pó.`, 'bolo-da-avo-amendoas-robot-cozinha'],
    ['Arroz doce com leite condensado', 'Sobremesas', 6, 0, 5, 'Fácil', '1000 ml de leite|170 g de arroz carolino|70 g de açúcar|35 g de manteiga|1 pau de canela|1 casca de limão|270 g de leite condensado|canela em pó q.b.', `
M 30m 100° v1 i b | Coze o arroz carolino com o leite, o açúcar, a manteiga, o pau de canela e a casca de limão. Põe o cesto sobre a tampa, em vez do copo de medida.
M 10m 100° v1 i b | Junta o leite condensado e acaba de cozer.
- | Tira o pau de canela e a casca, deita em taças e, já frio, polvilha com canela em pó.`, 'arroz-doce-com-leite-condensado', 'Quantidades reduzidas a dois terços da original, para caberem no copo da Bimby.'],
    ['Bolo de cenoura com amêndoa', 'Bolos', 6, 0, 30, 'Média', '500 g de cenoura|1 pitada de sal|300 g de açúcar|1 casca de limão|4 gemas|100 g de óleo|200 g de farinha|50 g de amêndoa moída|1 c. sopa de fermento em pó|4 claras|100 g de amêndoa laminada|açúcar em pó q.b.', `
M 25m V v2 | Põe a cenoura em pedaços no cesto, cobre com água, junta o sal e coze.
M 1m v10 | Escorre tudo. Tritura a cenoura com o açúcar e a casca de limão.
M 1m v6 | Junta as gemas, o óleo, a farinha, a amêndoa moída e o fermento e bate. Raspa o copo a meio e passa para uma taça.
M 4m v4 b | Lava e seca bem o copo. Bate as claras em castelo.
F 180° | Pré-aquece o forno. Unta e enfarinha a forma.
F 180° 40m | Envolve as claras na massa com a espátula, deita na forma, cobre com a amêndoa laminada e coze.
- | Desenforma e, já frio, polvilha com açúcar em pó.`, 'bolo-de-cenoura-com-amendoa', 'Fica húmido por dentro. A original leva 1 colher de sobremesa de fermento, um pouco menos do que uma de sopa.'],
    ['Tarte de lima merengada', 'Tartes', 6, 0, 30, 'Média', '1 massa folhada|6 ovos|390 g de leite condensado, cerca de 1 lata|200 ml de leite|50 ml de sumo de lima|130 g de açúcar', `
F 180° | Pré-aquece o forno. Forra uma tarteira com a massa folhada e pica o fundo.
- | Separa as claras de 5 ovos e guarda-as, sem restos de gema.
M 20s v4 | Mistura as 5 gemas e o ovo inteiro com o leite condensado, o leite e o sumo de lima.
F 180° 40m | Deita sobre a massa, coze e deixa arrefecer.
M 5m v3.5 b | Com o copo bem limpo e seco, bate as 5 claras. Quando espumarem, junta o açúcar aos poucos até o merengue ficar firme.
F 220° 5m | Cobre a tarte com o merengue e tosta no grill, sempre a vigiar.`, 'tarte-de-lima-merengada', 'A original é feita à mão: as definições da máquina são nossas.'],
    ['Pudim de batata-doce com frutos secos', 'Sobremesas', 8, 0, 25, 'Média', '800 g de batata-doce|300 g de leite|400 g de açúcar|8 ovos|caramelo líquido q.b.|50 g de sultanas|100 g de amêndoa granulada', `
M 30m 100° v1 | Coze a batata-doce, descascada e em pedaços, no leite.
M 30s v6 | Desfaz em puré e raspa o copo a meio.
M 30s v6 | Junta o açúcar e bate.
M 20s v5 | Com a máquina a trabalhar, junta os ovos um a um pela tampa.
F 180° | Pré-aquece o forno com um tabuleiro de água. Barra uma forma de pudim com caramelo.
F 180° 45m | Coze em banho-maria e confirma se está firme.
- | Deixa arrefecer na água, desenforma e cobre com as sultanas e a amêndoa granulada.`, 'pudim-de-batata-doce-com-frutos-secos', 'O copo da Bimby fica quase cheio. Para mais folga, faz metade.']
  ];

  const TIPO = { M: 'maquina', F: 'forno', R: 'frio', '-': 'manual' };
  function passo(l) {
    const c = l.indexOf('|'), v = l.slice(0, c).trim().split(/\s+/);
    const s = { modo: 'normal', tempo: 0, temp: 0, vel: 0, inv: false, borb: false };
    for (const x of v.slice(1)) {
      let m;
      if ((m = x.match(/^(\d+)([smh])$/))) s.tempo = m[1] * { s: 1, m: 60, h: 3600 }[m[2]];
      else if ((m = x.match(/^(\d+)°$/))) s.temp = +m[1];
      else if (x === 'vc') s.vel = .5;
      else if ((m = x.match(/^v([\d.]+)$/))) s.vel = +m[1];
      else if (x === 'b') s.borb = true;
      else if (x === 'i') s.inv = true;
      else if (x === 'A') s.modo = 'amassar';
      else if (x === 'V') s.modo = 'vapor';
      else throw new Error('Passo mal escrito: ' + l);
    }
    return { tipo: TIPO[v[0]], texto: l.slice(c + 1).trim(), s };
  }
  const id = n => 'col-' + n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const COLECAO = R.map(([nome, categoria, doses, forma, prep, dificuldade, ing, passos, origem, notas]) => ({
    id: id(nome), nome, categoria, doses, forma, prep, dificuldade, maquina: 'bimby', ingredientes: ing.split('|'), passos: passos.trim().split('\n').map(passo),
    notas: [origem ? 'Adaptada da Teleculinária.' : '', notas].filter(Boolean).join(' '), link: origem ? 'https://www.teleculinaria.pt/receitas/' + origem + '/' : ''
  }));
  if (typeof module !== 'undefined') module.exports = COLECAO; else raiz.COLECAO = COLECAO;
})(this);
