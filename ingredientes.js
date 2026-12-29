/* Base de dados de ingredientes de pastelaria, com imagens próprias (SVG desenhados aqui),
   e as funções para ler, escrever e ajustar quantidades.

   Ingrediente numa receita: { k chave, n nome, q quantidade|null, u unidade, d detalhe, g parte ('Cobertura') } */
(function (raiz) {
  'use strict';

  /* ---------- Traços ---------- */
  const P = (d, f, x) => `<path d="${d}" fill="${f}" ${x || ''}/>`;
  const L = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const E = (x, y, a, b, f, g) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${g ? ` transform="rotate(${g} ${x} ${y})"` : ''}/>`;
  const R = (x, y, w, h, r, f, g) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${g ? ` transform="rotate(${g} ${x + w / 2} ${y + h / 2})"` : ''}/>`;
  const G = (t, s) => `<g transform="${t}">${s}</g>`;
  const LUZ = '#ffffff', VERDE = '#5c9c4a', MAD = '#8a5a34';

  const folha = (x, y, g, c) => G(`translate(${x} ${y}) rotate(${g || 0})`, P('M0 0Q6-9 17-6Q12 5 0 0Z', c || VERDE));
  const espiga = c => G('translate(32 40)', L('M0 9V-8', c, 1.8) + [-7, -2, 3].map(y => E(-3.6, y, 2, 3.6, c, -35) + E(3.6, y, 2, 3.6, c, 35)).join('') + E(0, -11, 2, 3.6, c));
  const saco = (cor, topo, sinal) => P('M15 19Q13 38 16 57H48Q51 38 49 19Z', cor) + P('M15 9H49V20H15Z', topo) + L('M15 14.5H49', 'rgba(255,255,255,.55)', 1.5) + E(32, 39, 11.5, 12.5, '#fffdf6') + (sinal || '');
  const taca = (cor, pts) => P('M11 33Q19 12 32 12T53 33Z', cor) + (pts || '') + P('M7 32H57Q55 52 40 56H24Q9 52 7 32Z', '#7fa6b8') + P('M7 32H57L56 37H8Z', '#a9c6d3');
  const monte = (cor, esc, pts) => P('M6 53Q18 21 31 21T58 53Z', cor) + P('M31 21Q45 21 58 53H40Q42 34 31 21Z', esc) + (pts || '');
  const garrafa = (cor, tampa, rot) => R(26, 5, 12, 8, 2, tampa) + P('M27 13H37V19Q47 25 47 34V54Q47 59 42 59H22Q17 59 17 54V34Q17 25 27 19Z', cor) + R(17, 36, 30, 14, 0, rot || '#fffdf6') + L('M22 30Q23 27 26 25', 'rgba(255,255,255,.6)', 2.5);
  const frasquinho = (cor, tampa) => R(25, 8, 14, 13, 3, tampa) + R(20, 22, 24, 34, 5, cor) + R(20, 32, 24, 14, 0, '#fffdf6');
  const frasco = (cor, tampa, s) => R(18, 8, 28, 9, 3, tampa) + R(14, 17, 36, 41, 8, cor) + R(14, 28, 36, 19, 0, '#fffdf6') + (s || '');
  const copo = (cor, extra) => P('M15 9H49L45 57H19Z', '#cfe0e8') + P('M16.5 22H47.500L45 57H19Z', cor) + (extra || '') + L('M21 14L23.500 50', 'rgba(255,255,255,.7)', 2.5);
  const pacote = (cor, extra) => P('M18 23L25 8H41L47 23V58H18Z', '#f8fafb') + P('M41 8L47 23V58H40V23Z', '#d5dfe5') + P('M18 23L25 8H41L40 23Z', cor) + R(18, 36, 22, 14, 0, cor) + (extra || '');
  const pote = (cor, extra) => P('M14 20H50L46 57H18Z', '#f8fafb') + P('M42 20H50L46 57H39Z', '#dbe4e9') + R(11, 13, 42, 8, 3, cor) + (extra || C(30, 39, 8, cor));
  const lata = (cor, extra) => P('M13 15H51V52Q51 58 32 58T13 52Z', '#b9c4ca') + P('M13 22H51V47Q51 52 32 52T13 47Z', cor) + E(32, 15, 19, 5.5, '#e3e9ec') + (extra || '');
  const tablete = (cor, claro) => G('rotate(-12 32 32)', R(12, 9, 40, 46, 4, cor) + [0, 1, 2].map(y => [0, 1].map(x => R(16 + x * 17, 13 + y * 13.5, 15, 11, 2, claro)).join('')).join(''));
  const redonda = (cor, luz, extra) => C(32, 36, 21, cor) + E(24, 28, 5, 8, luz, 35) + (extra || '');
  const citrino = (cor, pol) => C(25, 28, 18, cor) + E(19, 21, 4, 6, 'rgba(255,255,255,.4)', 40) + folha(27, 11, -12) + C(43, 43, 16, cor) + C(43, 43, 13.500, '#fff8e3') + [0, 60, 120, 180, 240, 300].map(a => G(`rotate(${a} 43 43)`, P('M43 41.500L38.500 32.500Q43 29.500 47.500 32.500Z', pol))).join('');
  const bagas = (cor, luz, f) => [[20, 27], [38, 23], [29, 41], [47, 38], [15, 45]].map(([x, y]) => C(x, y, 10.500, cor) + C(x - 3, y - 3, 2.800, luz) + (f ? f(x, y) : '')).join('');
  const nozes = (cor, risco, a, b) => [[21, 23, -30], [43, 24, 35], [31, 43, 10], [50, 46, -20], [13, 46, 40]].map(([x, y, g]) => E(x, y, a, b, cor, g) + G(`rotate(${g} ${x} ${y})`, L(`M${x} ${y - b + 4}V${y + b - 4}`, risco, 1.600))).join('');
  const graos = (cor, a, b) => [[14, 20], [27, 14], [41, 19], [51, 30], [20, 34], [34, 29], [44, 42], [12, 47], [28, 46], [38, 54], [53, 52]].map(([x, y], i) => E(x, y, a, b, cor, i * 47 % 180)).join('');
  const drupa = (cor, luz) => C(32, 37, 20, cor) + L('M32 17Q27 36 33 56', 'rgba(0,0,0,.18)', 2) + E(23, 31, 4, 7, luz, 25) + folha(33, 17, -15) + L('M32 19V11', MAD, 2.500);
  const verdePonta = '#6fae55';

  /* ---------- Base: nome, imagem, unidade, outros nomes ---------- */
  const BASE = {
    'Farinhas e amidos': [
      ['Farinha', saco('#e9c98f', '#c99a52', espiga('#c08a35')), 'g', 'farinha de trigo|farinha t55|farinha t65|farinha sem fermento'],
      ['Farinha com fermento', saco('#8db9d8', '#4f86ad', espiga('#4f86ad')), 'g', 'farinha para bolos'],
      ['Farinha integral', saco('#bd8f5c', '#8a5f33', espiga('#8a5f33')), 'g', ''],
      ['Farinha de amêndoa', saco('#dcb98f', '#a5713f', E(32, 39, 5, 8, '#a5713f', 25)), 'g', 'amêndoa ralada|amêndoa moída'],
      ['Farinha de arroz', saco('#d9e4e6', '#87a7ae', G('translate(16 20) scale(.5)', graos('#87a7ae', 3.500, 6))), 'g', ''],
      ['Farinha sem glúten', saco('#b9d6a5', '#6b9a4d', espiga('#6b9a4d') + L('M23 48L41 30', '#c5432f', 3)), 'g', ''],
      ['Amido de milho', saco('#f6dc72', '#d9a520', E(32, 39, 5, 9, '#eab52b') + P('M27 41Q26 50 32 51Q38 50 37 41L32 47Z', VERDE)), 'g', 'maizena|farinha maizena'],
      ['Farinha de milho', saco('#f2c14c', '#c98d1b', E(32, 39, 5, 9, '#eab52b')), 'g', 'fubá|polenta'],
      ['Fécula de batata', saco('#e6d9c2', '#a98a5c', E(32, 39, 8, 6, '#c9a05c', -15)), 'g', ''],
      ['Flocos de aveia', taca('#e2c48e', graos('#c79e5c', 2.500, 4).replace(/cy="(4|5)\d"/g, 'cy="-9"')), 'g', 'aveia'],
      ['Arroz', taca('#fbfaf3', [[22, 26, 30], [29, 19, -40], [37, 20, 60], [42, 27, -20], [33, 27, 10]].map(([x, y, g]) => E(x, y, 1.800, 4, '#d9d3bd', g)).join('')), 'g', 'arroz carolino|arroz para arroz doce'],
      ['Sêmola', monte('#f0d48b', '#e0bd68'), 'g', 'semolina'],
      ['Tapioca', taca('#f4f6f7', [[24, 22], [32, 18], [40, 23], [31, 27], [20, 29], [45, 29]].map(([x, y]) => C(x, y, 3, '#dfe7ea')).join('')), 'g', '']
    ],
    'Açúcares e adoçantes': [
      ['Açúcar', taca('#ffffff', C(26, 23, 1.300, '#cdd9de') + C(34, 19, 1.300, '#cdd9de') + C(40, 26, 1.300, '#cdd9de')), 'g', 'açúcar branco'],
      ['Açúcar amarelo', taca('#e6b769', C(26, 23, 1.500, '#c08f3f') + C(35, 20, 1.500, '#c08f3f') + C(41, 27, 1.500, '#c08f3f')), 'g', ''],
      ['Açúcar mascavado', taca('#99602f', C(26, 23, 1.500, '#6f4019') + C(35, 20, 1.500, '#6f4019') + C(41, 27, 1.500, '#6f4019')), 'g', 'açúcar moreno'],
      ['Açúcar em pó', saco('#f0cfda', '#c76f8e', G('translate(32 39)', [0, 60, 120].map(a => G(`rotate(${a})`, L('M0-8V8', '#c76f8e', 2))).join(''))), 'g', 'açúcar glacé|icing sugar'],
      ['Açúcar baunilhado', saco('#fae7ad', '#d8ae48', G('translate(32 39)', [0, 72, 144, 216, 288].map(a => G(`rotate(${a})`, E(0, -5, 2.800, 4.500, '#d8ae48'))).join(''))), 'pacote', ''],
      ['Mel', frasco('#eda322', '#8a5a34', P('M32 30Q39 38 32 45Q25 38 32 30Z', '#eda322')), 'g', ''],
      ['Caramelo líquido', garrafa('#b4641b', '#7a3f0c'), 'g', 'caramelo'],
      ['Leite condensado', lata('#4f86ad', P('M32 28Q40 38 32 46Q24 38 32 28Z', LUZ)), 'g', ''],
      ['Doce de leite', frasco('#a8662f', '#d9b27a'), 'g', ''],
      ['Geleia de fruta', frasco('#c22f48', '#e9e2d6', C(32, 38, 6, '#c22f48')), 'g', 'compota|doce de morango|geleia'],
      ['Xarope de ácer', garrafa('#a4561d', '#c5432f'), 'g', 'maple syrup|xarope de agave|xarope'],
      ['Glucose', frasco('#e4eef2', '#87a7ae'), 'g', 'xarope de glucose'],
      ['Adoçante', frasquinho('#cfe3ee', '#4f86ad'), 'g', 'stevia|eritritol|xilitol']
    ],
    'Ovos e lácteos': [
      ['Ovos', E(24, 35, 14, 18, '#e0a878') + E(20, 28, 4, 6, '#f0c8a4', 25) + E(43, 40, 13, 17, '#f3dcc3') + E(39, 34, 3.500, 5.500, LUZ, 25), 'unid.', 'ovo'],
      ['Gemas', P('M7 34Q9 14 30 16Q56 12 57 34Q58 54 34 52Q8 56 7 34Z', '#fdfdfb') + C(32, 34, 12, '#f5a623') + C(28, 30, 3.500, '#ffd27a'), 'unid.', 'gema'],
      ['Claras', copo('#eef3ea', C(27, 33, 2.500, LUZ) + C(37, 42, 2, LUZ) + C(31, 49, 2.500, LUZ)), 'unid.', 'clara|claras de ovo'],
      ['Leite', pacote('#4f9bd0'), 'ml', 'leite meio-gordo|leite gordo|leite magro'],
      ['Bebida vegetal', pacote('#7bb661', folha(24, 45, -10, LUZ)), 'ml', 'leite de amêndoa|leite de aveia|bebida de aveia|bebida de soja'],
      ['Leite de coco', lata('#7bb661', C(32, 37, 9, '#6b4226') + C(32, 37, 6.500, LUZ)), 'ml', ''],
      ['Leite em pó', lata('#7fb4da', monte('#fff', '#e6eef2').replace(/^/, '<g transform="translate(20 25) scale(.38)">') + '</g>'), 'g', ''],
      ['Natas', pacote('#e58aa5'), 'ml', 'nata|creme de leite|natas para bater'],
      ['Iogurte natural', pote('#4f9bd0'), 'g', 'iogurte|iogurte grego'],
      ['Iogurte de fruta', pote('#d94b6a', C(30, 39, 7, '#d94b6a') + folha(30, 33, -10)), 'g', 'iogurte de morango|iogurte de limão'],
      ['Queijo creme', pote('#7fb4da', P('M18 40Q24 32 30 39T43 37V52H20Z', '#fff4d2')), 'g', 'philadelphia|queijo philadelphia'],
      ['Mascarpone', pote('#c9a05c', P('M18 40Q24 32 30 39T43 37V52H20Z', '#fff4d2')), 'g', 'queijo mascarpone'],
      ['Requeijão', taca('#fffbee', L('M20 28Q32 20 44 28', '#e6dcc0', 2) + L('M25 21Q32 17 39 21', '#e6dcc0', 2)), 'g', 'ricotta|queijo fresco|quark'],
      ['Queijo', P('M6 40L46 14Q56 22 57 36V50H6Z', '#f6c445') + P('M6 40H57V50H6Z', '#e0a526') + C(38, 30, 4, '#e0a526') + C(22, 45, 2.500, '#c98d1b') + C(46, 44, 3, '#c98d1b'), 'g', 'queijo da ilha|queijo da serra|queijo flamengo|queijo ralado|parmesão']
    ],
    'Gorduras': [
      ['Manteiga', P('M8 32L22 22H56L44 32Z', '#ffe48a') + P('M44 32L56 22V37L44 48Z', '#e5b93c') + R(8, 32, 36, 16, 0, '#f8d25c') + P('M8 32L22 22H34L21 32V48H8Z', '#dfe7ea'), 'g', 'manteiga sem sal|manteiga derretida'],
      ['Margarina', pote('#f2c230', P('M19 38Q26 31 32 37T43 36V50H20Z', '#ffe48a')), 'g', ''],
      ['Óleo', garrafa('#f5c93b', '#c5432f'), 'g', 'óleo vegetal|óleo de girassol|óleo alimentar'],
      ['Azeite', garrafa('#7f8f2f', '#3f4a17', '#eef0d8'), 'g', ''],
      ['Óleo de coco', frasco('#eef3f2', '#6b4226', C(32, 37, 7, '#6b4226') + C(32, 37, 5, LUZ)), 'g', ''],
      ['Banha', taca('#fbf3ea', L('M22 27Q32 18 43 27', '#e6d5c3', 2)), 'g', ''],
      ['Manteiga de amendoim', frasco('#c58a47', '#c5432f', E(29, 38, 4, 5, '#c58a47') + E(35, 38, 4, 5, '#c58a47')), 'g', '']
    ],
    'Fermentos e auxiliares': [
      ['Fermento em pó', lata('#d6453d', R(20, 30, 24, 13, 3, LUZ) + C(27, 36.500, 2.500, '#d6453d') + C(34, 34, 2, '#d6453d') + C(38, 39, 2, '#d6453d')), 'c. chá', 'fermento|fermento para bolos|pó royal|fermento químico'],
      ['Fermento de padeiro', R(10, 25, 27, 22, 3, '#d9bd92', -8) + R(28, 32, 25, 20, 3, '#c7a572', 10) + C(20, 34, 1.500, '#b08c58') + C(28, 38, 1.500, '#b08c58') + C(41, 42, 1.500, '#a27c47'), 'g', 'fermento fresco|levedura|fermento de padeiro fresco'],
      ['Fermento seco', saco('#e8b04b', '#b5761a', G('translate(18 25) scale(.45)', graos('#b5761a', 3, 4))), 'g', 'levedura seca|fermento de padeiro seco|fermipan'],
      ['Bicarbonato de sódio', frasquinho('#9cc6de', '#3f7ba3'), 'c. chá', 'bicarbonato'],
      ['Sal', P('M20 20H44L48 57H16Z', '#d3e2ea') + P('M18.500 34H45.500L48 57H16Z', LUZ) + P('M20 20Q20 8 32 8T44 20Z', '#8b9aa3') + C(27, 14, 1.300, '#45545c') + C(32, 12.500, 1.300, '#45545c') + C(37, 14, 1.300, '#45545c'), 'pitada', 'flor de sal'],
      ['Gelatina em folhas', G('rotate(-10 32 32)', R(14, 10, 26, 40, 2, 'rgba(240,196,92,.75)') + R(24, 15, 26, 40, 2, 'rgba(245,214,130,.85)') + L('M28 22L46 48M46 22L28 48', '#d9a93f', 1.500)), 'folha', 'folhas de gelatina|gelatina incolor|gelatina'],
      ['Gelatina em pó', saco('#e2596f', '#a82c44', P('M23 43Q24 33 32 33T41 43Z', '#e2596f')), 'pacote', 'gelatina de morango'],
      ['Agar-agar', saco('#a5cfc0', '#4e8f7a', folha(26, 43, -20, '#4e8f7a')), 'g', ''],
      ['Cremor tártaro', frasquinho('#e6d9c2', '#8a5f33'), 'c. chá', ''],
      ['Vinagre', garrafa('#cf6a55', '#6e2b1e'), 'c. sopa', '']
    ],
    'Chocolate e cacau': [
      ['Chocolate negro', tablete('#3f2417', '#5b3725'), 'g', 'chocolate|chocolate de culinária|chocolate preto'],
      ['Chocolate de leite', tablete('#7a4a2b', '#99643f'), 'g', ''],
      ['Chocolate branco', tablete('#e6d2a4', '#f7eacb'), 'g', ''],
      ['Cacau em pó', taca('#5b3322', C(26, 23, 1.500, '#3f2417') + C(37, 22, 1.500, '#3f2417')), 'g', 'cacau|chocolate em pó'],
      ['Pepitas de chocolate', [[18, 24], [34, 18], [48, 28], [26, 40], [42, 44], [13, 47]].map(([x, y]) => P(`M${x} ${y - 9}Q${x + 3} ${y - 2} ${x + 8} ${y + 4}Q${x} ${y + 10} ${x - 8} ${y + 4}Q${x - 3} ${y - 2} ${x} ${y - 9}Z`, '#53301f') + C(x - 2, y + 2, 1.600, '#85573e')).join(''), 'g', 'pepitas'],
      ['Creme de avelã', frasco('#6b3d22', '#f3f0ea', E(32, 38, 6, 6.500, '#b97a3f')), 'g', 'nutella|creme de avelãs']
    ],
    'Fruta': [
      ['Limão', G('rotate(-25 32 32)', P('M7 32Q10 28 14 26Q22 14 34 14T53 27Q57 29 58 32Q57 35 53 37Q46 50 33 50T14 38Q10 36 7 32Z', '#f8d62f') + E(26, 24, 8, 3.500, '#fdee93', -20)) + folha(44, 12, 10), 'unid.', 'limões|limao'],
      ['Raspa de limão', [[12, 28, 20], [24, 20, -25], [38, 24, 35], [20, 42, 5], [34, 40, -30], [47, 40, 20], [30, 52, 10]].map(([x, y, g]) => G(`translate(${x} ${y}) rotate(${g})`, L('M-6 0Q0-6 7 0', '#eec416', 4))).join(''), 'unid.', 'raspas de limão|casca de limão'],
      ['Sumo de limão', copo('#f7e36b'), 'ml', ''],
      ['Lima', citrino('#86b83c', '#b9d977'), 'unid.', 'limas'],
      ['Laranja', citrino('#f29222', '#f9b34e'), 'unid.', 'laranjas|tangerina|raspa de laranja'],
      ['Sumo de laranja', copo('#f6a02c'), 'ml', ''],
      ['Maçã', P('M32 21Q18 12 11 27Q8 46 24 57Q32 54 40 57Q56 46 53 27Q46 12 32 21Z', '#d0392f') + E(20, 30, 4, 7, '#ea7a6a', 20) + L('M32 21Q31 13 35 8', MAD, 3) + folha(35, 13, 0), 'unid.', 'maçãs'],
      ['Pera', P('M32 10Q42 10 42 24Q53 32 51 45Q48 59 32 59T13 45Q11 32 22 24Q22 10 32 10Z', '#b9c83f') + E(23, 41, 4.500, 8, '#dbe582', 15) + L('M32 11L34 4', MAD, 3), 'unid.', 'pêra|pêras|peras'],
      ['Banana', P('M12 12Q16 9 19 13Q24 36 53 42Q58 44 55 48Q46 57 30 50Q9 39 12 12Z', '#f7d038') + P('M13 26Q20 44 54 46Q46 57 30 50Q15 42 13 26Z', '#e3b21f') + P('M12 12Q16 9 19 13L19 17L13 17Z', '#7d6226'), 'unid.', 'bananas'],
      ['Morangos', P('M32 58Q9 44 12 25Q18 15 32 18Q46 15 52 25Q55 44 32 58Z', '#dc3545') + [[22, 29], [32, 27], [42, 29], [26, 38], [38, 38], [32, 47]].map(([x, y]) => E(x, y, 1.300, 2, '#ffd98a')).join('') + P('M14 20Q24 22 32 10Q40 22 50 20Q42 29 32 24Q22 29 14 20Z', VERDE), 'g', 'morango'],
      ['Framboesas', bagas('#d6336c', '#f08bab', (x, y) => C(x + 4, y + 2, 2.200, '#b32255') + C(x - 1, y + 5, 2.200, '#b32255')), 'g', 'framboesa'],
      ['Mirtilos', bagas('#40559b', '#8395d1', (x, y) => C(x + 2, y + 1, 3, '#2b3b74')), 'g', 'mirtilo'],
      ['Amoras', bagas('#45264f', '#7a5287', (x, y) => C(x + 4, y + 2, 2.200, '#2d1535') + C(x - 1, y + 5, 2.200, '#2d1535')), 'g', 'amora'],
      ['Frutos vermelhos', bagas('#c22f48', '#ee8d9d').replace(/#c22f48/, '#40559b').replace(/(cx="29" cy="41" r="10.5" fill=")#c22f48/, '$1#45264f') + folha(30, 14, -30), 'g', 'frutos silvestres'],
      ['Cerejas', L('M20 40Q24 20 42 8Q42 24 45 36', VERDE, 2.500) + C(19, 45, 12, '#b81f3a') + C(45, 43, 12, '#d0304b') + C(15, 41, 3, '#ec8396') + C(41, 39, 3, '#f3a0af') + folha(42, 9, 12), 'g', 'cereja|ginjas'],
      ['Uvas', [[22, 24], [34, 22], [44, 27], [27, 34], [38, 35], [32, 45]].map(([x, y]) => C(x, y, 7.500, '#7a3f8f') + C(x - 2, y - 2, 2, '#b98acb')).join('') + L('M33 16V7', MAD, 3) + folha(34, 12, -5), 'g', 'uva'],
      ['Pêssego', drupa('#f4a261', '#fbd0a4'), 'unid.', 'pêssegos|pêssego em calda'],
      ['Alperce', drupa('#f0942f', '#fac98d'), 'unid.', 'alperces|damasco'],
      ['Ameixa', drupa('#6b3570', '#a877ad'), 'unid.', 'ameixas|ameixas secas'],
      ['Ananás', P('M32 22L22 6L30 12L32 3L34 12L42 6Z', VERDE) + E(32, 40, 15, 19, '#efb52d') + L('M20 32L42 54M18 42L33 58M27 24L46 43M44 32L22 54M46 42L31 58M37 24L18 43', '#c78618', 1.600), 'g', 'abacaxi|ananás em calda'],
      ['Manga', E(32, 35, 23, 17, '#f0a030', -25) + E(41, 28, 12, 9, '#dd5b3e', -25) + E(22, 34, 5, 8, '#fad083', 25) + L('M50 20L54 14', MAD, 3), 'unid.', 'mangas|polpa de manga'],
      ['Maracujá', C(22, 28, 16, '#5c2b52') + C(42, 40, 16, '#7b3f6f') + C(42, 40, 12.500, '#fbeecb') + C(42, 40, 9.500, '#f0b429') + [[38, 37], [44, 35], [47, 41], [41, 44], [36, 42]].map(([x, y]) => E(x, y, 1.500, 2.200, '#3a2716')).join(''), 'unid.', 'polpa de maracujá'],
      ['Kiwi', C(23, 27, 16, '#8a6a3a') + C(41, 40, 17, '#8a6a3a') + C(41, 40, 14.500, '#8fc248') + C(41, 40, 5, '#eef4cf') + [0, 45, 90, 135, 180, 225, 270, 315].map(a => G(`rotate(${a} 41 40)`, E(41, 32.500, 1, 1.800, '#28330f'))).join(''), 'unid.', 'kiwis'],
      ['Figos', P('M32 9Q34 20 44 27Q54 38 46 50Q38 59 27 57Q10 52 14 37Q18 27 27 22Q31 18 32 9Z', '#5e3a6e') + E(24, 38, 4, 8, '#9b75ab', 20), 'unid.', 'figo|figos secos'],
      ['Romã', redonda('#c02f3f', '#e88894', P('M26 17L23 7L30 11L32 5L34 11L41 7L38 17Z', '#a02433')), 'unid.', ''],
      ['Coco', C(24, 30, 17, '#6b4226') + C(40, 39, 17, '#6b4226') + C(40, 39, 13.500, LUZ) + E(40, 41, 8.500, 7.500, '#dfe9ec'), 'g', ''],
      ['Passas', graos('#5a3040', 5, 3.700), 'g', 'uvas passas|sultanas|passas de uva'],
      ['Tâmaras', nozes('#7a4524', '#a9704a', 6.500, 11), 'unid.', 'tâmara'],
      ['Frutas cristalizadas', [['#d6453d', 18, 22, 10], ['#5c9c4a', 38, 19, 30], ['#f29222', 47, 38, 5], ['#f5c93b', 28, 38, 45], ['#c76f8e', 14, 44, 20], ['#5c9c4a', 39, 51, 15]].map(([c, x, y, g]) => R(x - 6, y - 6, 12, 12, 2, c, g) + R(x - 4, y - 4, 4, 4, 1, 'rgba(255,255,255,.45)', g)).join(''), 'g', 'fruta cristalizada']
    ],
    'Frutos secos e sementes': [
      ['Amêndoas', nozes('#b9733a', '#8a4f20', 6.500, 10.500), 'g', 'amêndoa|miolo de amêndoa'],
      ['Amêndoa laminada', nozes('#f3dfbd', '#c9955a', 6.500, 10.500), 'g', 'amêndoa palitada|amêndoas laminadas|amêndoa granulada'],
      ['Nozes', [[21, 28], [42, 39]].map(([x, y]) => E(x, y, 15, 14, '#b98550') + L(`M${x} ${y - 13}V${y + 13}M${x - 8} ${y - 7}Q${x - 3} ${y} ${x - 9} ${y + 6}M${x + 8} ${y - 7}Q${x + 3} ${y} ${x + 9} ${y + 6}`, '#87572a', 2)).join(''), 'g', 'noz|miolo de noz'],
      ['Avelãs', bagas('#a9672f', '#d9a26c', (x, y) => P(`M${x - 8} ${y - 6}Q${x} ${y - 15} ${x + 8} ${y - 6}Q${x} ${y - 2} ${x - 8} ${y - 6}Z`, '#e6cda6')), 'g', 'avelã'],
      ['Pinhões', nozes('#f1dcb0', '#d9b878', 4, 9), 'g', 'pinhão'],
      ['Pistácios', nozes('#d9c39a', '#7aa53f', 7.500, 10).replace(/stroke-width="1.6"/g, 'stroke-width="5"'), 'g', 'pistácio|pistachio'],
      ['Cajus', [[20, 24, 0], [42, 24, 60], [30, 44, 120], [49, 45, 20]].map(([x, y, g]) => G(`rotate(${g} ${x} ${y})`, L(`M${x - 7} ${y + 4}Q${x} ${y - 10} ${x + 7} ${y + 4}`, '#e6c58c', 8))).join(''), 'g', 'caju'],
      ['Amendoins', [[22, 26, -30], [42, 40, 25]].map(([x, y, g]) => G(`rotate(${g} ${x} ${y})`, E(x, y - 8, 9, 10, '#d6a765') + E(x, y + 8, 10, 11, '#d6a765') + L(`M${x - 3} ${y - 12}V${y + 13}M${x + 4} ${y - 10}V${y + 12}`, '#aa7a3b', 1.500))).join(''), 'g', 'amendoim'],
      ['Coco ralado', taca('#ffffff', L('M20 28L25 22M29 25L31 17M37 26L40 19M44 30L42 25', '#cbd9de', 2)), 'g', ''],
      ['Sementes de papoila', graos('#39404f', 2.200, 2.200), 'g', 'papoila'],
      ['Sementes de chia', graos('#77716b', 2.500, 3.500), 'g', 'chia'],
      ['Sementes de sésamo', graos('#e5c98f', 2.500, 4.200), 'g', 'sésamo'],
      ['Linhaça', graos('#94592c', 2.700, 4.500), 'g', 'sementes de linhaça'],
      ['Castanhas', P('M32 9Q54 24 53 42Q50 56 32 56T11 42Q10 24 32 9Z', '#74391d') + P('M11 42Q12 56 32 56T53 42Q32 34 11 42Z', '#d9b78c') + E(23, 27, 4, 8, '#a5613c', 30), 'g', 'castanha']
    ],
    'Especiarias e aromas': [
      ['Canela em pó', monte('#b5652b', '#96501f'), 'c. chá', 'canela'],
      ['Pau de canela', G('rotate(-30 32 32)', R(8, 19, 48, 11, 5, '#a4582a') + R(8, 33, 48, 11, 5, '#8a451d') + L('M14 24.500H50M14 38.500H50', '#d08a55', 1.800) + C(55, 24.500, 3, '#5f2f12') + C(55, 38.500, 3, '#5f2f12')), 'unid.', 'canela em pau'],
      ['Essência de baunilha', frasquinho('#6b3d22', '#2c1a10'), 'c. chá', 'baunilha|extrato de baunilha|aroma de baunilha|pasta de baunilha'],
      ['Vagem de baunilha', L('M14 54Q22 28 47 9', '#4a2c17', 5) + L('M24 57Q32 34 54 18', '#5e3a20', 5) + C(48, 45, 2, '#2c1a10') + C(53, 50, 2, '#2c1a10') + C(44, 52, 2, '#2c1a10'), 'unid.', ''],
      ['Noz-moscada', E(24, 30, 14, 16, '#a0744a', 20) + L('M18 20Q26 30 22 43M27 17Q34 28 32 42', '#7a5230', 2) + E(43, 43, 12, 11, '#c49a6c') + L('M36 43Q43 36 50 43M38 48Q43 43 49 48', '#7a5230', 2), 'pitada', 'noz moscada'],
      ['Gengibre', P('M9 36Q12 25 23 27Q22 13 32 13Q40 14 37 27Q52 21 56 32Q57 42 44 41Q43 54 33 53Q24 53 26 43Q10 47 9 36Z', '#d8b070') + L('M17 32Q19 36 17 40M31 20H35M48 29Q46 33 48 37', '#ab8040', 2), 'g', 'gengibre em pó'],
      ['Erva-doce', monte('#c3b46a', '#a49548', G('translate(6 22) scale(.75)', graos('#7d7030', 1.800, 4)).replace(/cy="1\d"/g, 'cy="36"')), 'c. chá', 'anis|funcho|sementes de erva-doce'],
      ['Anis-estrelado', G('translate(32 32)', [0, 45, 90, 135, 180, 225, 270, 315].map(a => G(`rotate(${a})`, P('M0-4Q-7-14 0-26Q7-14 0-4Z', '#8a4f28') + E(0, -14, 1.800, 3.500, '#d99a5b'))).join('') + C(0, 0, 4, '#6b3a1a')), 'unid.', ''],
      ['Cravinho', [[18, 14, -15], [34, 10, 5], [48, 16, 20]].map(([x, y, g]) => G(`rotate(${g} ${x} 32)`, L(`M${x} ${y + 9}V${y + 36}`, '#6b3a1a', 4) + C(x, y + 6, 6, '#86502b'))).join(''), 'unid.', 'cravo|cravos-da-índia'],
      ['Cardamomo', nozes('#a7b86a', '#76863c', 6, 10), 'unid.', ''],
      ['Hortelã', folha(32, 40, -100, '#4f9a55') + G('translate(32 42) scale(1.700)', folha(0, 0, -20, '#62ad62') + folha(0, 0, -160, '#4f9a55') + folha(0, 0, -90, '#74bd70')) + L('M32 42V58', VERDE, 3), 'folha', 'menta'],
      ['Café solúvel', P('M12 24H46V40Q46 54 29 54T12 40Z', '#f8fafb') + E(29, 24, 17, 5.500, '#5b3322') + L('M46 29Q57 28 55 37T45 43', '#cfdbe1', 4) + L('M23 14Q20 10 23 6M33 14Q30 10 33 6', '#a9b8c0', 2.500), 'c. chá', 'café|café expresso'],
      ['Matcha', monte('#8fb74a', '#729a31'), 'c. chá', 'chá verde']
    ],
    'Líquidos e licores': [
      ['Água', copo('#8fcbe8'), 'ml', 'água morna|água fria|água quente'],
      ['Vinho do Porto', garrafa('#6e1a2c', '#2b0d14'), 'ml', 'porto'],
      ['Rum', garrafa('#b5702a', '#3b2210'), 'ml', ''],
      ['Aguardente', garrafa('#dfe9ee', '#87a7ae'), 'ml', 'cachaça|vodka|bagaço'],
      ['Conhaque', garrafa('#a14d1c', '#d8ae48'), 'ml', 'brandy|whisky'],
      ['Licor', garrafa('#c77f2b', '#6e4310', '#fff2d9'), 'ml', 'licor beirão|amaretto|licor de laranja|licor de café'],
      ['Cerveja', copo('#eaa92a', P('M14 22Q12 11 23 13Q30 5 38 12Q50 9 49 22Z', LUZ)), 'ml', ''],
      ['Água com gás', garrafa('#a9d8ea', '#3f7ba3'), 'ml', 'gasosa']
    ],
    'Bolachas e massas': [
      ['Bolacha Maria', C(32, 32, 24, '#e0ab62') + C(32, 32, 20, '#ecc084') + [0, 45, 90, 135, 180, 225, 270, 315].map(a => G(`rotate(${a} 32 32)`, C(32, 18, 1.800, '#b57a35'))).join('') + C(32, 32, 2, '#b57a35') + C(25, 32, 1.800, '#b57a35') + C(39, 32, 1.800, '#b57a35'), 'g', 'bolacha|bolachas|bolachas maria|bolacha torrada'],
      ['Bolacha digestiva', C(32, 32, 24, '#b37a40') + C(32, 32, 20.500, '#c8935a') + G('translate(8 8) scale(.75)', graos('#9b6430', 2, 2)), 'g', 'bolachas digestivas'],
      ['Bolacha de chocolate', C(28, 34, 21, '#2f1d17') + C(28, 34, 16, '#4a3128') + P('M44 14A20 20 0 0 1 56 44L48 46A20 20 0 0 0 40 20Z', '#fbf6ea') + C(28, 34, 5, '#2f1d17'), 'g', 'oreo|bolachas oreo'],
      ['Palitos la reine', [[-14, 12], [0, 26], [14, 40]].map(([, y]) => G('rotate(-14 32 32)', R(7, y, 50, 11, 5.500, '#eec689') + L(`M14 ${y + 4}H48`, '#fff1d6', 2))).join(''), 'unid.', 'palitos de champanhe|savoiardi'],
      ['Massa folhada', R(7, 24, 50, 20, 10, '#eecb8d') + C(47, 34, 10, '#dcab5f') + L('M47 34m-6 0a6 6 0 1 1 6 6M47 34m-2 0a2 2 0 1 1 2 2', '#a8742c', 2) + L('M14 29H36M12 34H35M14 39H36', '#d6a457', 1.800), 'unid.', ''],
      ['Massa quebrada', E(32, 38, 26, 13, '#d8a45a') + E(32, 35, 26, 12, '#eecb8d') + E(32, 36, 19, 8, '#e2b56b'), 'unid.', 'massa areada'],
      ['Pão ralado', monte('#dba45c', '#c48a3f', C(24, 42, 1.800, '#a56d28') + C(34, 36, 1.800, '#a56d28') + C(43, 45, 1.800, '#a56d28')), 'g', ''],
      ['Pão', P('M7 40Q5 22 22 19H44Q60 22 57 40Q56 50 47 50H17Q8 50 7 40Z', '#c98439') + L('M20 24L27 36M31 23L38 35M42 23L48 34', '#f3d3a0', 3.500), 'unid.', 'brioche|pão de forma']
    ],
    'Legumes': [
      ['Cenoura', P('M46 16Q52 22 47 29L12 57Q7 58 9 52L33 18Q40 11 46 16Z', '#f0832b') + L('M35 26L40 31M27 36L31 40M20 45L24 48', '#c65f12', 2) + G('translate(45 18)', folha(0, 0, -70, verdePonta) + folha(0, 0, -30, VERDE) + folha(0, 0, 10, verdePonta)), 'g', 'cenouras'],
      ['Abóbora', E(16, 38, 11, 17, '#e07a1f') + E(48, 38, 11, 17, '#e07a1f') + E(32, 38, 14, 19, '#f2943a') + L('M25 22Q19 38 25 55M39 22Q45 38 39 55', '#c8630f', 2) + P('M29 20Q28 11 36 8L38 12Q34 14 35 20Z', VERDE), 'g', 'abóbora menina'],
      ['Batata-doce', E(32, 34, 26, 14, '#b5563f', -20) + E(25, 32, 9, 3, '#d98a74', -20) + L('M40 26L43 29M18 41L22 42M44 34L48 33', '#7d3322', 2), 'g', 'batata doce'],
      ['Batata', E(32, 34, 24, 18, '#d2a863', -12) + E(24, 27, 7, 4, '#ecd09a', -20) + C(38, 32, 1.800, '#95702f') + C(28, 40, 1.800, '#95702f') + C(45, 39, 1.800, '#95702f'), 'g', 'batatas'],
      ['Beterraba', C(32, 37, 17, '#8e2350') + P('M27 51Q32 62 34 63Q34 55 38 51Z', '#8e2350') + E(25, 32, 4, 6, '#c25d88', 25) + G('translate(32 21)', folha(0, 0, -120, VERDE) + folha(0, 0, -80, verdePonta) + folha(0, 0, -35, VERDE)), 'g', ''],
      ['Courgette', G('rotate(-35 32 32)', R(5, 23, 50, 18, 9, '#4d8a3c') + L('M12 29H46M12 35H46', '#86b96f', 2) + R(53, 28, 8, 8, 2, '#a9b86a')), 'g', 'curgete'],
      ['Espinafres', G('translate(32 50) scale(2)', folha(0, 0, -140, '#3f7d3a') + folha(0, 0, -90, '#4f9a45') + folha(0, 0, -40, '#3f7d3a')) + L('M32 50V60', VERDE, 4), 'g', ''],
      ['Feijão', nozes('#a5432f', '#d9836f', 7, 10), 'g', 'feijão branco|feijão encarnado'],
      ['Grão-de-bico', bagas('#dcb46a', '#f3dba9'), 'g', 'grão']
    ],
    'Decoração': [
      ['Pepitas coloridas', [['#d6453d', 15, 18, 20], ['#4f9bd0', 32, 14, 80], ['#f2c230', 49, 21, 140], ['#5c9c4a', 22, 33, 100], ['#c76f8e', 41, 34, 30], ['#f29222', 13, 47, 60], ['#7a3f8f', 32, 49, 10], ['#4f9bd0', 51, 49, 110]].map(([c, x, y, g]) => R(x - 7, y - 2.500, 14, 5, 2.500, c, g)).join(''), 'q.b.', 'confetis|granulado|granulado colorido|sprinkles'],
      ['Granulado de chocolate', [[15, 18, 20], [32, 14, 80], [49, 21, 140], [22, 33, 100], [41, 34, 30], [13, 47, 60], [32, 49, 10], [51, 49, 110]].map(([x, y, g]) => R(x - 7, y - 2.500, 14, 5, 2.500, '#53301f', g)).join(''), 'q.b.', 'vermicelli'],
      ['Corante alimentar', [['#d6453d', 17, 28], ['#4f9bd0', 47, 28], ['#f2c230', 32, 43]].map(([c, x, y]) => P(`M${x} ${y - 20}Q${x + 14} ${y} ${x} ${y + 11}Q${x - 14} ${y} ${x} ${y - 20}Z`, c) + E(x - 4, y + 1, 1.800, 3.500, 'rgba(255,255,255,.6)')).join(''), 'q.b.', 'corante'],
      ['Pasta de açúcar', R(8, 21, 48, 24, 12, '#f0b6c8') + C(45, 33, 12, '#e394ad') + L('M45 33m-7 0a7 7 0 1 1 7 7M45 33m-3 0a3 3 0 1 1 3 3', '#b85f7e', 2), 'g', 'fondant|pasta americana'],
      ['Fios de ovos', [18, 25, 32, 39, 46].map(y => L(`M8 ${y}Q20 ${y - 9} 32 ${y}T56 ${y}`, '#f2b41e', 3)).join(''), 'g', ''],
      ['Ovos moles', taca('#f5ad1d', L('M22 27Q32 18 43 27', '#ffd473', 3)), 'g', 'doce de ovos'],
      ['Chantilly', P('M32 6Q36 16 44 20Q50 28 46 32Q58 38 52 50Q48 58 32 58T12 50Q6 38 18 32Q14 28 20 20Q30 18 32 6Z', LUZ) + L('M18 32Q32 40 46 32M20 20Q32 27 44 20M12 48Q32 57 52 48', '#cbd9de', 2), 'g', ''],
      ['Flores comestíveis', G('translate(32 32)', [0, 72, 144, 216, 288].map(a => G(`rotate(${a})`, E(0, -14, 8.500, 12, '#a47bd1') + E(0, -12, 3, 7, '#d3bceb'))).join('') + C(0, 0, 6.500, '#f2c230')), 'q.b.', 'flores'],
      ['Papel vegetal', R(12, 14, 34, 42, 2, '#efe3c8') + R(8, 8, 48, 12, 6, '#d9c39a') + C(50, 14, 4, '#a98a5c') + L('M12 50L46 40', '#dccba5', 1.500), 'folha', '']
    ]
  };

  const norm = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9%]+/g, ' ').trim();
  const TODOS = [];
  for (const [cat, l] of Object.entries(BASE)) for (const [nome, svg, u, sin] of l)
    TODOS.push({ nome, cat, svg, u, nomes: [nome, ...sin.split('|').filter(Boolean)].map(norm) });
  const singular = p => p.length > 3 ? p.replace(/(?:es|s)$/, '') : p;
  const chave = t => norm(t).split(' ').map(singular).join(' ');
  const INDICE = TODOS.flatMap(i => i.nomes.map(n => [' ' + chave(n) + ' ', i])).sort((a, b) => b[0].length - a[0].length);

  const cacheAchar = new Map();
  /* Encontra o ingrediente da base a partir de texto livre. */
  function achar(nome) {
    if (cacheAchar.has(nome)) return cacheAchar.get(nome);
    const n = ' ' + chave(nome) + ' ';
    const r = (INDICE.find(([k]) => k === n) || INDICE.find(([k]) => n.includes(k)) || [])[1] || null;
    cacheAchar.set(nome, r);
    return r;
  }
  /* Todos os ingredientes de que um nome fala: "Bolo de banana e noz" -> banana e noz. */
  function acharTodos(nome) {
    let n = ' ' + chave(nome).replace(/ sem .*/, '') + ' ';
    const r = [];
    for (const [k, i] of INDICE) { const p = n.indexOf(k); if (p >= 0) { n = n.replace(k, ' | '); r.push([p, i]); } }
    return [...new Set(r.sort((a, b) => a[0] - b[0]).map(x => x[1]))];
  }
  const FATIA = `<svg viewBox="0 0 64 64" aria-hidden="true">${P('M6 30L42 12Q56 16 58 30Z', '#fffdf6') + P('M6 30H58V52H6Z', '#eec689') + P('M6 38H58V43H6Z', '#a3244f') + P('M6 27H58V33Q52 38 48 33Q42 39 37 33Q31 38 26 33Q20 38 15 33Q10 37 6 33Z', '#f7dfe6') + C(43, 14, 6, '#d0304b') + C(41, 12, 1.800, '#f3a0af')}</svg>`;
  const escapa = t => String(t).replace(/[&<>"']/g, '');
  function imagem(nome) {
    const i = achar(nome);
    return i ? `<svg viewBox="0 0 64 64" aria-hidden="true">${i.svg}</svg>`
      : `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="24" fill="#b7a3ad"/><text x="32" y="42" text-anchor="middle" font-size="28" font-weight="700" fill="#fff" font-family="Segoe UI,system-ui,sans-serif">${escapa((String(nome).trim()[0] || '?').toUpperCase())}</text></svg>`;
  }
  function procurar(q) {
    const n = chave(q);
    if (!n) return TODOS;
    const nota = i => Math.min(...i.nomes.map((x, j) => { const k = chave(x), p = (' ' + k).indexOf(' ' + n); return (p === 0 ? 0 : p > 0 ? 2 : k.includes(n) ? 4 : 99) + (j ? 1 : 0); }));
    return TODOS.map(i => [nota(i), i]).filter(x => x[0] < 99).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }

  /* ---------- Quantidades ---------- */
  const UNIDADES = ['g', 'kg', 'ml', 'dl', 'l', 'unid.', 'c. chá', 'c. sopa', 'c. café', 'chávena', 'pitada', 'pacote', 'folha', 'q.b.'];
  const RAPIDAS = { g: [50, 100, 150, 200, 250, 300, 500], ml: [50, 100, 125, 200, 250, 500], dl: [1, 2, 2.5, 5], kg: [.5, 1, 1.5], l: [.5, 1], 'q.b.': [] };
  const rapidas = u => RAPIDAS[u] || (/^c\.|chávena/.test(u) ? [.5, 1, 1.5, 2, 3] : [1, 2, 3, 4, 5, 6, 8]);
  const FR = { '½': .5, '¼': .25, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3 };
  const RE_QTD = /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?\s*[½¼¾⅓⅔]?|[½¼¾⅓⅔])/;
  function num(t) {
    t = String(t).trim();
    if (!t) return null;
    let total = 0;
    const u = t.slice(-1);
    if (FR[u]) { total = FR[u]; t = t.slice(0, -1).trim(); if (!t) return total; }
    for (const p of t.split(/\s+/)) {
      const f = p.split('/');
      total += f.length === 2 ? (+f[1] ? f[0] / f[1] : 0) : parseFloat(p.replace(',', '.'));
    }
    return total > 0 && total < 1e6 ? total : null;
  }
  function numTxt(q, u) {
    if (q == null) return '';
    if (u === 'g' || u === 'ml') return String(q >= 20 ? Math.round(q) : Math.round(q * 10) / 10).replace('.', ',');
    if (u === 'kg' || u === 'l' || u === 'dl') return String(Math.round(q * 1000) / 1000).replace('.', ',');
    const i = Math.floor(q + 1e-9), d = q - i;
    for (const [c, v] of Object.entries(FR)) if (Math.abs(d - v) < .04) return (i || '') + c;
    return String(Math.round(q * 100) / 100).replace('.', ',');
  }
  const PLURAL = { pitada: 'pitadas', pacote: 'pacotes', folha: 'folhas', 'chávena': 'chávenas' };
  function qtdTxt(i, f) {
    if (i.u === 'q.b.') return 'q.b.';
    if (i.q == null) return '';
    const q = i.q * (f || 1);
    return numTxt(q, i.u) + (i.u && i.u !== 'unid.' ? ' ' + (q > 1 && PLURAL[i.u] || i.u) : '');
  }
  const minus = t => t.charAt(0).toLowerCase() + t.slice(1);
  function linha(i, f) {
    const q = qtdTxt(i, f), d = i.d ? ', ' + i.d : '';
    if (!q) return i.n + d;
    if (i.u === 'q.b.') return i.n + d + ' q.b.';
    return q + (i.u === 'unid.' || !i.u ? ' ' : ' de ') + minus(i.n) + d;
  }
  const RE_UN = [
    [/^(kg|quilos?)\b/i, 'kg'], [/^(gramas?|grs?|g)\b\.?/i, 'g'], [/^(ml|mililitros?)\b/i, 'ml'], [/^(dl|decilitros?)\b/i, 'dl'], [/^(litros?|l)\b/i, 'l'],
    [/^(c(?:olher(?:es|inhas?)?)?\.?\s*(?:de\s+|\(\s*)?ch[áa]\)?|cc)(?![a-zà-ú])/i, 'c. chá'], [/^(c(?:olher(?:es)?)?\.?\s*(?:de\s+|\(\s*)?sopa\)?|cs)(?![a-zà-ú])/i, 'c. sopa'], [/^(c(?:olher(?:es)?)?\.?\s*(?:de\s+|\(\s*)?caf[ée]\)?)(?![a-zà-ú])/i, 'c. café'],
    [/^(ch[áa]venas?|x[íi]caras?)(?![a-zà-ú])/i, 'chávena'], [/^pitadas?\b/i, 'pitada'], [/^(pacotes?|saquetas?)\b/i, 'pacote'], [/^folhas?\b/i, 'folha'], [/^(unid(?:ades?)?\.?|un\.?)(?=\s)/i, 'unid.']
  ];
  /* "250 g de farinha, peneirada" -> ingrediente */
  function ler(txt, k, g) {
    let t = String(txt).trim(), q = null, u = '', d = '';
    const m = t.match(RE_QTD);
    if (m) { q = num(m[0]); t = t.slice(m[0].trimEnd().length).trim(); }
    else if (/^uma?\s+pitada/i.test(t)) { q = 1; t = t.replace(/^uma?\s+/i, ''); }
    const v = q != null && t.match(/^(?:-|–|a|ou)\s*(\d+(?:[.,]\d+)?)(?=\s)/i);     // "2 a 3 ovos": fica o primeiro número e a nota
    if (v) { d = 'ou ' + v[1]; t = t.slice(v[0].length).trim(); }
    if (q != null) {
      u = 'unid.';
      for (const [re, x] of RE_UN) { const n = t.match(re); if (n) { u = x; t = t.slice(n[0].length).trim(); break; } }
      t = t.replace(/^(de|do|da|dos|das)\s+/i, '');
    }
    if (/\bq\.?\s?b\.?(?=\s|$|\))/i.test(t)) { if (q == null) u = 'q.b.'; t = t.replace(/\s*\(?\bq\.?\s?b\.?\)?/i, '').trim(); }
    const c = t.match(/^([^,(]{2,}?)\s*[,(]\s*(.+?)\)?$/);
    if (c) { t = c[1]; d = [d, c[2]].filter(Boolean).join(', '); }
    t = t.trim() || String(txt).trim();
    return { k, n: t.charAt(0).toUpperCase() + t.slice(1), q, u, d, g: g || '' };
  }
  /* Aceita receitas antigas (linhas de texto, títulos com ":") e as novas. */
  function lista(l) {
    let g = '';
    const r = [], vistos = new Set();
    (Array.isArray(l) ? l : []).forEach((x, i) => {
      let o;
      if (typeof x === 'string') {
        if (!x.trim()) return;
        if (/:$/.test(x.trim())) { g = x.trim().slice(0, -1); return; }
        o = ler(x, 's' + i, g);
      } else if (x && typeof x === 'object' && x.n) {
        const q = Number(x.q);
        o = { k: /^[\w-]{1,30}$/.test(x.k) ? x.k : 's' + i, n: String(x.n).slice(0, 80), q: x.q != null && q > 0 ? q : null, u: UNIDADES.includes(x.u) ? x.u : '', d: String(x.d || ''), g: String(x.g || '') };
      } else return;
      while (vistos.has(o.k)) o.k += 'x';
      vistos.add(o.k); r.push(o);
    });
    return r;
  }
  const gramas = i => i.q == null ? 0 : i.q * ({ g: 1, ml: 1, kg: 1000, l: 1000, dl: 100 }[i.u] || 0);

  /* Liga cada ingrediente ao primeiro passo que fala dele. Cada parte (massa, cobertura…) começa a
     procurar depois dos passos da parte anterior, e o forno só conta se mais nenhum passo servir. */
  function associar(ings, passos) {
    const usados = new Set(passos.flatMap(p => (p.ing || []).map(x => x.k)));
    const txt = passos.map(p => ' ' + chave(p.texto) + ' '), forno = passos.map(p => p.tipo === 'forno');
    let parte = null, inicio = 0, ultimo = -1;
    for (const i of ings) {
      if (i.g !== parte) { parte = i.g; inicio = ultimo + 1; }
      if (usados.has(i.k)) continue;
      const b = achar(i.n), nomes = [chave(i.n), ...(b ? b.nomes.map(chave) : [])], pri = chave(i.n).split(' ')[0];
      const fala = (l, de, f) => txt.findIndex((t, j) => j >= de && forno[j] === f && l.some(x => x.length > 2 && t.includes(' ' + x + ' ')));
      let n = nomes[0].includes(' ') ? txt.findIndex((t, j) => j >= inicio && t.includes(' ' + nomes[0] + ' ')) : -1;     // o nome completo ganha, mesmo no forno
      if (n < 0) for (const [de, f] of [[inicio, false], [0, false], [inicio, true], [0, true]]) {
        n = fala(nomes, de, f); if (n < 0) n = fala([pri], de, f);
        if (n >= 0) break;
      }
      if (n < 0) continue;
      (passos[n].ing = passos[n].ing || []).push({ k: i.k, q: null });
      ultimo = Math.max(ultimo, n);
    }
    return passos;
  }

  const api = { BASE, TODOS, UNIDADES, rapidas, achar, acharTodos, FATIA, imagem, procurar, norm, num, numTxt, qtdTxt, linha, ler, lista, gramas, associar };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Ing = api;
})(this);
