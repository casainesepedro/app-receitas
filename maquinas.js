/* Regras das máquinas: limites, conversão Bimby <-> Monsieur Cuisine, leitura e escrita de definições.
   Não mexe no ecrã, por isso pode ser testado sozinho (ver testes.js).

   Definição de um passo de máquina (s):
     modo  'normal' | 'amassar' | 'turbo' | 'vapor'
     tempo segundos   temp ºC (0 = sem calor)   vel 0.5 = colher, 1 a 10
     inv   colher inversa / rotação à esquerda   borb borboleta */
(function (raiz) {
  'use strict';

  const MODELOS = {
    bimby: {
      TM31: { tempMax: 100, velCalor: 10, velBorb: 4, farinha: 500, capacidade: 2.0 },
      TM5: { tempMax: 120, velCalor: 10, velBorb: 4, farinha: 500, capacidade: 2.2 },
      TM6: { tempMax: 120, velCalor: 10, velBorb: 4, farinha: 500, capacidade: 2.2 },
      TM7: { tempMax: 120, velCalor: 10, velBorb: 4, farinha: 500, capacidade: 2.2 }
    },
    mc: {
      Connect: { tempMax: 130, velCalor: 3, velBorb: 4, farinha: 500, capacidade: 3 },
      Smart: { tempMax: 130, velCalor: 3, velBorb: 4, farinha: 500, capacidade: 3 },
      Trend: { tempMax: 130, velCalor: 3, velBorb: 4, farinha: 500, capacidade: 3 }
    }
  };
  const NOMES = { bimby: 'Bimby', mc: 'Monsieur Cuisine' };
  const vazio = () => ({ modo: 'normal', tempo: 0, temp: 0, vel: 0, inv: false, borb: false });

  function tempTxt(seg) {
    seg = Math.round(seg || 0);
    const h = Math.floor(seg / 3600), m = Math.floor(seg % 3600 / 60), s = seg % 60, p = [];
    if (h) p.push(h + ' h');
    if (m) p.push(m + ' min');
    if (s) p.push(s + ' seg');
    return p.join(' ');
  }
  const velTxt = v => v === 0.5 ? 'vel colher' : 'vel ' + String(v).replace('.', ',');

  /* Partes a mostrar como teclas, com as palavras de cada máquina. */
  function partes(s, maq) {
    const p = [];
    if (s.tempo) p.push(tempTxt(s.tempo));
    if (s.modo === 'amassar') p.push(maq === 'mc' ? 'programa Amassar' : 'modo Espiga (massa)');
    else if (s.modo === 'turbo') p.push('Turbo');
    else if (s.modo === 'vapor') {
      p.push(maq === 'mc' ? 'programa Cozer a vapor' : 'Varoma');
      if (maq !== 'mc') p.push(velTxt(s.vel || 1));
    } else {
      if (s.temp) p.push(s.temp + ' °C');
      if (s.inv) p.push(maq === 'mc' ? 'rotação à esquerda' : 'colher inversa');
      if (s.vel) p.push(velTxt(s.vel));
    }
    if (s.borb) p.push(maq === 'mc' ? 'com batedor' : 'com borboleta');
    return p;
  }

  /* Põe as definições dentro dos limites da máquina e explica o que mudou. */
  function limitar(s, maq, lim) {
    const r = Object.assign(vazio(), s), avisos = [];
    if (r.modo === 'normal' && r.temp) {
      if (r.temp > lim.tempMax) {
        avisos.push(`${r.temp} °C passa do máximo da ${NOMES[maq]}: usa ${lim.tempMax} °C e conta com mais tempo.`);
        r.temp = lim.tempMax;
      } else if (r.temp < 37) r.temp = 37;
      else if (r.temp !== 37) r.temp = Math.max(37, Math.min(lim.tempMax, Math.round(r.temp / 5) * 5));
      if (r.vel > lim.velCalor) {
        avisos.push(`Com calor, a ${NOMES[maq]} só vai até à velocidade ${lim.velCalor}. Se for para triturar, faz isso à parte, sem temperatura.`);
        r.vel = lim.velCalor;
      }
    }
    if (r.borb && r.modo === 'turbo') {
      avisos.push('Nunca uses o Turbo com a borboleta ou o batedor: tira-o primeiro.');
      r.borb = false;
    }
    if (r.borb && r.vel > lim.velBorb) {
      avisos.push(`Com a borboleta ou o batedor, no máximo velocidade ${lim.velBorb}.`);
      r.vel = lim.velBorb;
    }
    if (maq === 'mc' && r.vel === 0.5) { r.vel = 1; r.inv = true; }
    if (maq === 'mc' && r.inv && r.vel > 3) {
      avisos.push('Na Monsieur Cuisine a rotação à esquerda é só para velocidades baixas (até 3).');
      r.vel = 3;
    }
    return { s: r, avisos };
  }

  /* Converte da máquina em que a receita foi escrita para a outra. */
  function converter(s, de, para, lim) {
    const base = Object.assign(vazio(), s), extra = [];
    if (de !== para) {
      if (base.modo === 'normal' && !base.temp && base.vel >= 7) {
        if (para === 'mc') {
          base.tempo = Math.ceil(base.tempo * 1.5 / 5) * 5;
          extra.push('Tempo aumentado, porque a Monsieur Cuisine roda mais devagar. Vê o resultado e repete se for preciso.');
        } else {
          base.tempo = Math.max(3, Math.round(base.tempo * 0.7));
          extra.push('Tempo reduzido, porque a Bimby roda mais depressa. Vê o resultado antes de repetir.');
        }
      }
      if (base.modo === 'vapor' && para === 'bimby' && !base.vel) base.vel = 1;
    }
    const r = limitar(base, para, lim);
    if (r.s.modo === 'amassar' && para === 'mc' && r.s.tempo > 240)
      r.avisos.push('Amassa em duas vezes, com uma pausa a meio, para não forçar o motor.');
    r.avisos = extra.concat(r.avisos);
    return r;
  }

  /* Definições finais de um passo numa máquina: o ajuste feito à mão ganha à conversão. */
  function paraMaquina(passo, origem, maq, lim) {
    if (maq !== origem && passo.aj) {
      const r = limitar(passo.aj, maq, lim);
      return { s: r.s, avisos: r.avisos, manual: true };
    }
    return converter(passo.s, origem, maq, lim);
  }

  /* ingredientes: ver ingredientes.js; gramas é a função Ing.gramas */
  function avisosReceita(rec, f, lim, gramas) {
    const av = [], soma = l => l.reduce((t, i) => t + gramas(i) * f, 0);
    const farinha = soma(rec.ingredientes.filter(i => /farinha/i.test(i.n))), total = soma(rec.ingredientes);
    if (farinha > lim.farinha && rec.passos.some(p => p.tipo === 'maquina' && p.s.modo === 'amassar'))
      av.push(`São ${Math.round(farinha)} g de farinha e o limite para amassar é ${lim.farinha} g. Divide a massa em duas.`);
    if (total > lim.capacidade * 1000)
      av.push(`Os ingredientes somam cerca de ${(total / 1000).toFixed(1).replace('.', ',')} kg e o copo leva ${String(lim.capacidade).replace('.', ',')} L. Faz em duas vezes.`);
    return av;
  }

  /* Passos prontos a usar (valores de partida para a Bimby; na outra máquina são convertidos). */
  const PRONTOS = [
    ['Juntar', 'maquina', 'Junta os ingredientes no copo.', {}],
    ['Misturar', 'maquina', 'Mistura tudo.', { tempo: 20, vel: 4 }],
    ['Bater ovos e açúcar', 'maquina', 'Bate os ovos com o açúcar até ficar claro e fofo.', { tempo: 300, temp: 37, vel: 4, borb: true }],
    ['Bater claras', 'maquina', 'Com o copo bem limpo e seco, bate as claras em castelo.', { tempo: 240, vel: 3.5, borb: true }],
    ['Bater natas', 'maquina', 'Bate as natas bem frias, sempre a vigiar, até ficarem firmes.', { tempo: 90, vel: 3, borb: true }],
    ['Envolver farinha', 'maquina', 'Junta a farinha e envolve, só até deixar de se ver.', { tempo: 15, vel: 3 }],
    ['Triturar', 'maquina', 'Tritura.', { tempo: 15, vel: 7 }],
    ['Pulverizar', 'maquina', 'Pulveriza até ficar em pó.', { tempo: 20, vel: 9 }],
    ['Derreter chocolate', 'maquina', 'Derrete o chocolate partido em pedaços.', { tempo: 240, temp: 50, vel: 2 }],
    ['Fazer creme', 'maquina', 'Coze o creme até engrossar.', { tempo: 480, temp: 90, vel: 4 }],
    ['Amassar', 'maquina', 'Amassa.', { tempo: 120, modo: 'amassar' }],
    ['Cozer a vapor', 'maquina', 'Põe água no copo e coze a vapor.', { tempo: 1200, modo: 'vapor', vel: 1 }],
    ['Pré-aquecer forno', 'forno', 'Pré-aquece o forno e unta a forma.', { temp: 180 }],
    ['Levar ao forno', 'forno', 'Deita na forma e coze. Confirma com um palito.', { temp: 180, tempo: 2400 }],
    ['Frigorífico', 'frio', 'Leva ao frigorífico.', { tempo: 7200 }],
    ['Repousar', 'frio', 'Deixa repousar.', { tempo: 1800 }],
    ['À mão', 'manual', '', {}]
  ];

  /* ---- Ler receitas coladas ---- */
  function lerDefinicoes(t) {
    const s = vazio();
    let m, achou = false;
    const re = /(\d+(?:[.,]\d+)?)\s*(horas?|h|minutos?|min|segundos?|seg|s)(?![a-zà-ú])/gi;
    while ((m = re.exec(t))) {
      const u = m[2][0].toLowerCase();
      s.tempo += parseFloat(m[1].replace(',', '.')) * (u === 'h' ? 3600 : u === 'm' ? 60 : 1);
    }
    s.tempo = Math.round(s.tempo);
    if ((m = t.match(/(\d{2,3})\s*(?:º|°)\s*C?/i)) || (m = t.match(/(\d{2,3})\s*graus/i))) s.temp = +m[1];
    if (/vel(?:ocidade|\.)?\s*(?:da\s+)?colher/i.test(t)) { s.vel = .5; achou = true; }
    else if ((m = t.match(/vel(?:ocidade|\.)?\s*(\d+(?:[.,]\d)?)/i))) { s.vel = Math.min(10, parseFloat(m[1].replace(',', '.'))); achou = true; }
    if (/invers[ao]|rota[çc][ãa]o à esquerda/i.test(t)) s.inv = true;
    if (/borboleta|\bbatedor\b/i.test(t)) s.borb = true;
    if (/espiga|programa amassar|modo massa/i.test(t)) { s.modo = 'amassar'; achou = true; }
    else if (/turbo/i.test(t)) { s.modo = 'turbo'; achou = true; }
    else if (/varoma|cozer a vapor/i.test(t)) { s.modo = 'vapor'; s.temp = 0; achou = true; }
    if (!achou && /forno/i.test(t) && (s.temp || s.tempo)) return { tipo: 'forno', s };
    return achou ? { tipo: 'maquina', s } : { tipo: 'manual', s: vazio() };
  }

  function lerTexto(txt) {
    const r = { nome: '', ingredientes: [], passos: [], notas: '' };
    let zona = '';
    const notas = [];
    for (let l of String(txt).split(/\r?\n/)) {
      l = l.trim();
      if (!l) continue;
      const c = l.replace(/[:*#]/g, '').trim();
      if (/^ingredientes\b/i.test(c) && c.length < 40) { zona = 'i'; continue; }
      if (/^(prepara[çc][ãa]o|modo de (prepara[çc][ãa]o|fazer)|passos|instru[çc][õo]es)$/i.test(c)) { zona = 'p'; continue; }
      if (/^(notas?|dicas?|sugest(ão|ões))$/i.test(c)) { zona = 'n'; continue; }
      const limpo = l.replace(/^[-•*–▢☐]\s*/, '');
      if (!zona) { if (!r.nome) r.nome = c; else notas.push(l); }
      else if (zona === 'i') r.ingredientes.push(limpo);
      else if (zona === 'n') notas.push(l);
      else {
        const texto = limpo.replace(/^\d+\s*[.)ºª-]\s*/, '');
        if (texto) r.passos.push(Object.assign({ texto }, lerDefinicoes(texto)));
      }
    }
    r.notas = notas.join('\n');
    return r;
  }

  const api = { MODELOS, NOMES, vazio, tempTxt, partes, limitar, converter, paraMaquina, avisosReceita, PRONTOS, lerDefinicoes, lerTexto };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Maquinas = api;
})(this);
