(function () {
  'use strict';
  const M = window.Maquinas, D = window.Dados, I = window.Ing;
  const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
  const app = $('#app');
  const h = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const CATS = ['Bolos', 'Bolos de aniversário', 'Tartes', 'Bolachas', 'Queques', 'Pães doces', 'Cremes e coberturas', 'Sobremesas', 'Outros'];
  const PARTES = ['Massa', 'Recheio', 'Cobertura', 'Decoração'];
  const outra = m => m === 'mc' ? 'bimby' : 'mc';
  const fotoOk = f => typeof f === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(f) ? f : '';
  const url = id => h(encodeURIComponent(id));

  /* ---- Símbolos ---- */
  const sv = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const IC = {
    maquina: sv('<path d="M7 3h10l-1 11H8L7 3Z"/><path d="M17 5h2.500v5H16.500M6 21l1-7h10l1 7H6Z"/><path d="M12 17.500v.01"/>'),
    forno: sv('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 8h18M7 5.500v.01M11 5.500v.01"/><rect x="6.500" y="11" width="11" height="7" rx="1"/>'),
    frio: sv('<path d="M12 2v20M3.300 7l17.400 10M3.300 17L20.700 7M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500"/>'),
    manual: sv('<path d="M3 11h18a9 9 0 0 1-6 8.500H9A9 9 0 0 1 3 11ZM13 11l6-8"/>'),
    relogio: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>'),
    lupa: sv('<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500L21 21"/>'),
    mais: sv('<path d="M12 5v14M5 12h14"/>'),
    menos: sv('<path d="M5 12h14"/>'),
    coracao: sv('<path d="M12 20.500S3 15.500 3 9a4.800 4.800 0 0 1 9-2.300A4.800 4.800 0 0 1 21 9c0 6.500-9 11.500-9 11.500Z"/>'),
    certo: sv('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),
    lapis: sv('<path d="M4 20l1-4.500L16.500 4l3.500 3.500L8.500 19 4 20ZM14 6.500l3.500 3.500"/>'),
    copia: sv('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>'),
    impressora: sv('<path d="M7 9V3h10v6M7 18H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M7 14h10v7H7Z"/>'),
    lixo: sv('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>')
  };
  /* Faixa de categorias: a mesma na lista e na coleção */
  const faixaCat = (l, a, qual) => `<div class="faixa" role="group" aria-label="Categorias">${l.map(([v, t]) => `<button data-a="${a}" data-v="${h(v)}" aria-pressed="${qual === v}">${h(t)}</button>`).join('')}</div>`;
  const btFav = (r, a, txt) => `<button class="${txt ? 'fav' : 'fav so'}" data-a="${a}" data-k="${h(r.id)}" aria-pressed="${r.favorita}" ${txt ? '' : `aria-label="Favorita: ${h(r.nome)}"`}>${IC.coracao}${txt ? 'Favorita' : ''}</button>`;
  /* Botão de voltar: ocupa o lugar do nome no cabeçalho, que está sempre à vista. */
  function voltar(para, txt) {
    const v = $('#voltar');
    v.href = para; v.setAttribute('aria-label', 'Voltar: ' + txt); v.innerHTML = sv('<path d="M15 5l-7 7 7 7"/>') + `<span>${h(txt)}</span>`;
    v.hidden = false; $('.marca').hidden = true;
  }
  const TIPOS = { maquina: 'Máquina', forno: 'Forno', frio: 'Frio ou repouso', manual: 'À mão' };

  /* ---- Preferências deste aparelho ---- */
  const PREF = 'receitas-bolos.pref';
  const pref = Object.assign({ maquina: 'bimby', modelo: { bimby: 'TM6', mc: 'Smart' }, limites: {} }, (() => { try { return JSON.parse(localStorage.getItem(PREF)); } catch (e) { return null; } })());
  const gravaPref = () => localStorage.setItem(PREF, JSON.stringify(pref));
  const lim = m => Object.assign({}, M.MODELOS[m][pref.modelo[m]] || Object.values(M.MODELOS[m])[0], pref.limites[m]);

  let tAviso;
  function avisa(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('v'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('v'), 3500); }

  /* Garante que uma receita vinda de fora, ou de uma versão antiga, tem a forma certa. */
  function arranja(r) {
    r = r && typeof r === 'object' ? r : {};
    const n = (v, max) => Math.min(max, Math.max(0, Number(v) || 0));
    const def = s => {
      s = Object.assign(M.vazio(), s);
      return { modo: ['normal', 'amassar', 'turbo', 'vapor'].includes(s.modo) ? s.modo : 'normal', tempo: n(s.tempo, 172800), temp: n(s.temp, 300), vel: n(s.vel, 10), inv: !!s.inv, borb: !!s.borb };
    };
    const ingredientes = I.lista(r.ingredientes), chaves = new Set(ingredientes.map(i => i.k));
    return Object.assign({}, r, {
      nome: String(r.nome || 'Sem nome'), categoria: String(r.categoria || 'Outros'),
      doses: n(r.doses, 500), forma: n(r.forma, 100), prep: n(r.prep, 6000), total: n(r.total, 6000),
      dificuldade: ['Fácil', 'Média', 'Difícil'].includes(r.dificuldade) ? r.dificuldade : '', maquina: r.maquina === 'mc' ? 'mc' : 'bimby',
      ingredientes,
      passos: (Array.isArray(r.passos) ? r.passos : []).filter(p => p && typeof p === 'object').map(p => ({
        tipo: TIPOS[p.tipo] ? p.tipo : 'manual', texto: String(p.texto || ''), s: def(p.s), aj: p.aj ? def(p.aj) : null,
        ing: (Array.isArray(p.ing) ? p.ing : []).filter(x => x && chaves.has(x.k)).map(x => ({ k: x.k, q: Number(x.q) > 0 ? Number(x.q) : null }))
      })),
      notas: String(r.notas || ''), link: /^https:\/\/[^\s"'<>]+$/i.test(r.link || '') ? r.link : '', foto: fotoOk(r.foto), favorita: !!r.favorita, atalho: !!r.atalho
    });
  }
  const obter = id => { const r = D.obter(id); return r && arranja(r); };
  const somaTempos = r => Math.round(r.passos.reduce((t, p) => t + p.s.tempo, 0) / 60);
  const minTxt = m => M.tempTxt(m * 60);
  const total = r => r.total ? minTxt(r.total) : somaTempos(r) ? 'cerca de ' + minTxt(Math.ceil((somaTempos(r) + (r.prep || 10)) / 5) * 5) : '';

  /* Capa: a vossa fotografia, a da coleção, ou as imagens dos primeiros ingredientes. */
  const fotoCol = r => !r.foto && Object.hasOwn(window.FOTOS, r.id) ? window.FOTOS[r.id] : null;
  const srcFoto = r => r.foto || (fotoCol(r) ? 'fotos/' + r.id.slice(4) + '.jpg' : '');
  const credito = r => { const f = fotoCol(r); return f ? `<p class="credito nao">Foto ilustrativa: <a href="${h(f[3])}" target="_blank" rel="noopener noreferrer">${h(f[0])}</a>, ${f[2] ? `<a href="${h(f[2])}" target="_blank" rel="noopener noreferrer">${h(f[1])}</a>` : h(f[1])}, adaptada</p>` : ''; };
  function capa(r) {
    if (srcFoto(r)) return `<img class="capa" src="${h(srcFoto(r))}" alt="" loading="lazy">`;
    if (r.atalho) { const l = I.acharTodos(r.nome).slice(0, 3); return `<span class="capa desenho${l.length ? '' : ' so'}" aria-hidden="true">${I.FATIA}${l.map(i => I.imagem(i.nome)).join('')}</span>`; }
    const l = r.ingredientes.filter(i => I.achar(i.n)).slice(0, 4);
    return `<span class="capa desenho" aria-hidden="true">${(l.length ? l.map(i => i.n) : [r.nome]).map(n => I.imagem(n)).join('')}</span>`;
  }

  /* ---- Lista ---- */
  const filtro = { q: '', cat: '' };
  function cartoes() {
    const q = I.norm(filtro.q).split(' ').filter(Boolean);
    const l = D.todas().map(arranja).filter(r => {
      if (filtro.cat === '*' ? !r.favorita : filtro.cat && r.categoria !== filtro.cat) return false;
      const t = I.norm(r.nome + ' ' + r.categoria + ' ' + r.ingredientes.map(i => i.n).join(' '));
      return q.every(p => t.includes(p));
    }).sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
    if (!l.length) return `<div class="nada">${filtro.cat === '*' && !q.length ? IC.coracao + '<h2>Ainda não há favoritas</h2><p class="dica">Toca no coração de uma receita para a guardares aqui.</p>' : IC.lupa + '<h2>Nenhuma receita encontrada</h2><p class="dica">Experimenta outra palavra ou outra categoria.</p>'}</div>`;
    return (filtro.cat || q.length ? '' : destaque(l)) + '<div class="grelha">' + l.map(r => `<article class="cartao"><a href="#/r/${url(r.id)}"><div class="foto">${capa(r)}</div>
      <div class="t"><h3>${h(r.nome)}</h3><p>${[r.atalho ? M.NOMES[r.maquina] : '', total(r).replace('cerca de ', ''), r.doses ? r.doses + ' doses' : ''].filter(Boolean).map(h).join(' · ') || h(r.categoria)}</p></div></a>${btFav(r, 'favc')}</article>`).join('') + '</div>';
  }
  /* Uma sugestão por dia, sempre a mesma ao longo do dia. */
  function destaque(l) {
    const c = l.filter(srcFoto); if (c.length < 4) return '';
    const r = c[Math.floor(Date.now() / 864e5) % c.length];
    return `<a class="hoje" href="#/r/${url(r.id)}">${capa(r)}<div class="t"><small>Sugestão de hoje</small><h2>${h(r.nome)}</h2><p>${h([r.categoria, total(r).replace('cerca de ', '')].filter(Boolean).join(' · '))}</p><i>Ver receita</i></div></a>`;
  }
  function verLista() {
    const todas = D.todas();
    if (!todas.length) {
      app.innerHTML = `<div class="vazio"><div class="desfile" aria-hidden="true">${['bolo-de-laranja', 'bolo-de-cenoura-com-chocolate', 'bolo-de-bolacha', 'queques'].map(f => `<img src="fotos/${f}.jpg" alt="">`).join('')}</div><h1>Ainda não há receitas</h1>
        <p class="dica">Cria a primeira escolhendo os ingredientes pelas imagens, cola uma que já tenhas em texto, ou liga ao GitHub para trazer as do outro aparelho.</p>
        <div class="fila"><a class="bt pri" href="#/colecao">Escolher da coleção</a><a class="bt" href="#/nova">Nova receita</a><a class="bt" href="#/colar">Colar texto</a><a class="bt" href="#/definicoes">Ligar ao GitHub</a></div></div>`;
      return;
    }
    const cats = [...new Set(todas.map(r => arranja(r).categoria))].sort((a, b) => a.localeCompare(b, 'pt'));
    if (filtro.cat && filtro.cat !== '*' && !cats.includes(filtro.cat)) filtro.cat = '';
    app.innerHTML = `<div class="cabeca"><h1>Receitas</h1><label class="pilula">${IC.lupa}<input id="q" type="search" placeholder="Procurar por nome ou ingrediente" aria-label="Procurar" value="${h(filtro.q)}"></label></div>
      ${faixaCat([['', 'Todas'], ['*', 'Favoritas'], ...cats.map(c => [c, c])], 'cat', filtro.cat)}
      <div id="lista">${cartoes()}</div>`;
    $('#q').oninput = e => { filtro.q = e.target.value; $('#lista').innerHTML = cartoes(); };
  }

  /* ---- Mostradores (como no ecrã das máquinas) ---- */
  const relTxt = s => s >= 3600 ? Math.floor(s / 3600) + 'h' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const velCurta = v => !v ? '–' : v === .5 ? 'colher' : String(v).replace('.', ',');
  const VAL = {
    tempo: s => [s.tempo ? relTxt(s.tempo) : '–', s.tempo ? Math.min(1, Math.sqrt(s.tempo / 3600)) : 0],
    temp: (s, mx) => [s.temp ? s.temp + '°' : '–', s.temp / (mx || 120)],
    vel: s => [velCurta(s.vel), s.vel / 10]
  };
  const ROT = { tempo: 'Tempo', temp: 'Temperatura', vel: 'Velocidade' };
  function mostrador(k, s, mx) {
    const [t, f] = VAL[k](s, mx);
    return `<div class="mos ${k}${f ? '' : ' zero'}" style="--p:${Math.min(1, f)}"><span><b>${t}</b><small>${ROT[k]}</small></span></div>`;
  }
  function mostradores(p, rec) {
    if (p.tipo === 'manual' || (p.tipo === 'frio' && !p.s.tempo)) return '';
    if (p.tipo !== 'maquina') return `<div class="moss forno">${p.s.tempo ? mostrador('tempo', p.s) : ''}${p.s.temp ? mostrador('temp', p.s, 250) : ''}</div>`;
    const m = pref.maquina, s = M.paraMaquina(p, rec.maquina, m, lim(m)).s;
    if (!s.tempo && !s.temp && !s.vel && s.modo === 'normal') return '';
    const modo = { amassar: m === 'mc' ? 'Programa Amassar' : 'Modo Espiga', turbo: 'Turbo', vapor: m === 'mc' ? 'Programa Cozer a vapor' : 'Varoma' }[s.modo];
    const extra = [modo, s.inv && s.modo === 'normal' ? (m === 'mc' ? 'Rotação à esquerda' : 'Colher inversa') : '', s.borb ? (m === 'mc' ? 'Com batedor' : 'Com borboleta') : ''].filter(Boolean);
    return `<div class="moss ${m}">${mostrador('tempo', s)}${s.modo === 'normal' ? mostrador('temp', s, lim(m).tempMax) : ''}${s.modo === 'normal' || (s.modo === 'vapor' && m === 'bimby') ? mostrador('vel', s) : ''}</div>${extra.length ? `<div class="teclas ${m}">${extra.map(x => `<span>${x}</span>`).join('')}</div>` : ''}`;
  }

  /* ---- Ver receita ---- */
  const vista = { id: '', f: 1, forma: 0, feitos: new Set() };
  function blocoPasso(p, rec) {
    const m = pref.maquina, t = p.s.tempo ? [M.tempTxt(p.s.tempo)] : [];
    if (p.tipo === 'forno') return { p: [...(p.s.temp ? ['Forno ' + p.s.temp + ' °C'] : []), ...t], av: [], cls: '', tempo: p.s.tempo };
    if (p.tipo === 'frio') return { p: t, av: [], cls: '', tempo: p.s.tempo };
    if (p.tipo !== 'maquina') return { p: [], av: [], cls: '', tempo: 0 };
    const c = M.paraMaquina(p, rec.maquina, m, lim(m));
    return { p: M.partes(c.s, m), av: c.avisos, cls: m, tempo: c.s.tempo };
  }
  const htmlTeclas = b => (b.p.length ? `<div class="teclas ${b.cls}">${b.p.map(x => `<span>${h(x)}</span>`).join('')}</div>` : '') + htmlAvisos(b.av);
  const htmlAvisos = l => l.map(a => `<p class="nota">${h(a)}</p>`).join('');
  const htmlTroca = () => `<div class="seg" data-s="maq" style="--n:2;--i:${pref.maquina === 'mc' ? 1 : 0}" role="group" aria-label="Máquina">${['bimby', 'mc'].map(m => `<button data-a="maq" data-v="${m}" aria-pressed="${pref.maquina === m}">${M.NOMES[m]}</button>`).join('')}</div>`;
  /* Ingredientes de um passo, com a quantidade usada nesse passo. */
  const doPasso = (p, r) => p.ing.map(x => { const i = r.ingredientes.find(y => y.k === x.k); return Object.assign({}, i, x.q ? { q: x.q } : {}); });
  const grupos = l => { const m = new Map(); l.forEach(i => { if (!m.has(i.g)) m.set(i.g, []); m.get(i.g).push(i); }); return [...m]; };

  function verReceita(id) {
    const r = obter(id);
    if (!r) return naoHa();
    if (vista.id !== id) Object.assign(vista, { id, f: 1, forma: r.forma, feitos: new Set() });
    if (r.atalho) return verAtalho(r);
    const m = pref.maquina, f = vista.f, t = total(r);
    const meta = [['Preparação', r.prep ? minTxt(r.prep) : ''], [t.startsWith('cerca') ? 'Total aprox.' : 'Total', t.replace('cerca de ', '')], ['Doses', r.doses ? String(Math.round(r.doses * f)) : ''], ['Forma', r.forma ? vista.forma + ' cm' : ''], ['Dificuldade', r.dificuldade]].filter(x => x[1]);
    voltar('#/', 'Receitas');
    app.innerHTML = `<section class="heroi"><div>${capa(r)}${credito(r)}</div><div class="info"><p class="cat">${h(r.categoria)}</p><h1>${h(r.nome)}</h1>
        <ul class="dados">${meta.map(([k, x]) => `<li><small>${h(k)}</small><b>${h(x)}</b></li>`).join('')}</ul>
        <div class="nao">${htmlTroca()}${r.maquina !== m ? `<p class="dica">Escrita para a ${M.NOMES[r.maquina]} e convertida para a ${M.NOMES[m]}.</p>` : ''}</div>
        <div class="fila nao accao"><a class="bt pri grandeb" href="#/cozinhar/${url(id)}">Começar a cozinhar</a>${btFav(r, 'fav', true)}</div></div></section>
      ${htmlAvisos(M.avisosReceita(r, f, lim(m), I.gramas))}
      <div class="duas ler"><section class="cx lado"><h2>Ingredientes</h2>
        <div class="qtd nao">${r.doses ? `<div class="c"><label for="doses">Doses</label><div class="conta"><button data-a="dose" data-v="-1" aria-label="Menos uma dose">${IC.menos}</button><input id="doses" type="number" inputmode="numeric" min="1" max="200" value="${Math.round(r.doses * f)}"><button data-a="dose" data-v="1" aria-label="Mais uma dose">${IC.mais}</button></div></div>` : `<label class="c">Quantidade<select id="mult">${[.5, 1, 1.5, 2, 3].map(x => `<option value="${x}" ${x === f ? 'selected' : ''}>× ${String(x).replace('.', ',')}</option>`).join('')}</select></label>`}
        ${r.forma ? `<label class="c">Forma (cm)<input id="forma" type="number" inputmode="numeric" min="8" max="50" value="${vista.forma}"></label>` : ''}</div>
        ${f !== 1 ? '<p class="dica">Quantidades ajustadas. O tempo de forno não muda sozinho: confirma com um palito.</p>' : ''}
        ${grupos(r.ingredientes).map(([g, l]) => `${g ? `<h3 class="sub">${h(g)}</h3>` : ''}<ul class="ing">${l.map(i => `<li><button data-a="risca" data-k="${h(i.k)}" aria-pressed="${vista.feitos.has(i.k)}"><i class="im">${I.imagem(i.n)}</i><span>${h(i.n)}${i.d ? `<small>${h(i.d)}</small>` : ''}</span><b>${h(I.qtdTxt(i, f))}</b></button></li>`).join('')}</ul>`).join('') || '<p class="dica">Sem ingredientes.</p>'}</section>
      <section class="cx prep"><h2>Preparação</h2><ol class="passos">${r.passos.map(p => `<li><p>${h(p.texto)}</p>${p.ing.length ? `<div class="usa">${doPasso(p, r).map(i => `<span><i class="im">${I.imagem(i.n)}</i>${h([I.qtdTxt(i, f), i.n].filter(Boolean).join(' '))}</span>`).join('')}</div>` : ''}${htmlTeclas(blocoPasso(p, r))}</li>`).join('') || '<li><p>Sem passos.</p></li>'}</ol>
        ${r.notas ? `<div class="notas"><h2>Notas</h2><p class="texto">${h(r.notas)}</p></div>` : ''}${r.link ? `<p><a class="bt" href="${h(r.link)}" target="_blank" rel="noopener noreferrer">Abrir receita original</a></p>` : ''}</section></div>
      <div class="fila nao fundo"><a class="bt" href="#/editar/${url(id)}">${IC.lapis}Editar</a><button data-a="copiar">${IC.copia}Copiar texto</button><button data-a="imprimir">${IC.impressora}Imprimir</button><button class="perigo" data-a="apagar">${IC.lixo}Apagar</button></div>`;
    const muda = (sel, fn) => { const e = $(sel); if (e) e.onchange = () => { const v = +e.value; if (v > 0) fn(v); verReceita(id); }; };
    muda('#doses', v => { vista.f = v / r.doses; });
    muda('#mult', v => { vista.f = v; });
    muda('#forma', v => { vista.forma = v; vista.f = (v * v) / (r.forma * r.forma); });   // a área cresce com o quadrado
  }
  function verAtalho(r) {
    const t = total(r), meta = [['Máquina', M.NOMES[r.maquina]], ['Total', t], ['Doses', r.doses ? String(r.doses) : ''], ['Dificuldade', r.dificuldade]].filter(x => x[1]);
    voltar('#/', 'Receitas');
    app.innerHTML = `<section class="heroi">${capa(r)}<div class="info"><p class="cat">${h(r.categoria)}</p><h1>${h(r.nome)}</h1><ul class="dados">${meta.map(([k, x]) => `<li><small>${h(k)}</small><b>${h(x)}</b></li>`).join('')}</ul>
        <div class="fila nao" style="margin-top:16px">${r.link ? `<a class="bt pri grandeb" href="${h(r.link)}" target="_blank" rel="noopener noreferrer">Abrir receita</a>` : ''}${btFav(r, 'fav', true)}</div>
        <p class="dica">${h(sitio(r.link))}</p></div></section>
      <section class="cx"><h2>As nossas notas</h2>${r.notas ? `<p class="texto">${h(r.notas)}</p>` : '<p class="dica">Aponta aqui o que mudam nesta receita: menos açúcar, outro tempo de forno…</p>'}<a class="bt nao" href="#/editar/${url(r.id)}">${r.notas ? 'Editar' : 'Escrever notas'}</a></section>
      <p class="nao"><button class="perigo" data-a="apagar">Apagar</button></p>`;
  }
  const sitio = l => { try { return new URL(l).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  const doSite = l => /(^|\.)cookidoo\./.test(sitio(l)) ? 'bimby' : /(^|\.)monsieur-cuisine\.com$/.test(sitio(l)) ? 'mc' : '';
  function textoReceita(r) {
    return [r.nome, '', 'Ingredientes', ...grupos(r.ingredientes).flatMap(([g, l]) => [...(g ? [g + ':'] : []), ...l.map(i => I.linha(i, vista.f))]), '', 'Preparação',
      ...r.passos.map((p, i) => { const b = blocoPasso(p, r).p.join(' / '); return `${i + 1}. ${p.texto}${b ? ' (' + b + ')' : ''}`; }),
      ...(r.notas ? ['', 'Notas', r.notas] : [])].join('\n');
  }
  const naoHa = () => { app.innerHTML = '<div class="vazio"><h1>Receita não encontrada</h1><p class="dica">Pode ter sido apagada noutro aparelho.</p><div class="fila"><a class="bt pri" href="#/">Ver todas</a></div></div>'; };

  /* ---- Cozinhar: ecrã 0 reúne os ingredientes, depois um passo de cada vez ---- */
  const coz = { id: '', i: 0, fim: new Map(), feitos: new Set() };
  let som, luz;
  async function ecraLigado(sim) {
    try {
      if (sim && navigator.wakeLock && !document.hidden) { if (!luz || luz.released) luz = await navigator.wakeLock.request('screen'); }
      else if (!sim && luz) { const l = luz; luz = null; await l.release(); }
    } catch (e) { /* o aparelho não deixa: segue sem isso */ }
  }
  function toca() {
    if (navigator.vibrate) navigator.vibrate([400, 200, 400, 200, 400]);
    if (!som) return;
    for (let i = 0; i < 4; i++) {
      const o = som.createOscillator(), g = som.createGain(), t = som.currentTime + i * .5;
      o.frequency.value = 880; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + .4);
      o.connect(g).connect(som.destination); o.start(t); o.stop(t + .4);
    }
  }
  const mmss = s => (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + String(Math.floor(s % 3600 / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  const falta = i => Math.max(0, Math.ceil((coz.fim.get(i) - Date.now()) / 1000));
  setInterval(() => {
    for (const i of [...coz.fim.keys()]) {
      const s = falta(i), e = $('#rel' + i);
      if (e) e.textContent = mmss(s);
      if (!s) { coz.fim.delete(i); toca(); avisa(`Passo ${i}: o tempo acabou`); if (location.hash.startsWith('#/cozinhar/')) verCozinhar(coz.id); }
    }
  }, 500);
  const pesar = (l, f, pre) => `<div class="pesar">${l.map(i => { const k = pre + i.k; return `<button data-a="pesa" data-k="${h(k)}" aria-pressed="${coz.feitos.has(k)}"><i class="im">${I.imagem(i.n)}</i><b>${h(I.qtdTxt(i, f) || '—')}</b><span>${h(i.n)}${i.d ? ', ' + h(i.d) : ''}</span>${IC.certo}</button>`; }).join('')}</div>`;
  function verCozinhar(id) {
    const r = obter(id);
    if (!r) return naoHa();
    if (coz.id !== id) { coz.id = id; coz.i = 0; coz.fim.clear(); coz.feitos.clear(); }
    if (vista.id !== id) Object.assign(vista, { id, f: 1, forma: r.forma, feitos: new Set() });
    ecraLigado(true);
    const n = r.passos.length;
    if (!n) { app.innerHTML = `<div class="vazio"><h1>Esta receita ainda não tem passos</h1><div class="fila"><a class="bt pri" href="#/editar/${url(id)}">Editar</a></div></div>`; return; }
    coz.i = Math.min(coz.i, n);
    const i = coz.i, p = r.passos[i - 1], b = p && blocoPasso(p, r), f = vista.f;
    voltar('#/r/' + encodeURIComponent(id), r.nome);
    app.innerHTML = `<div class="coz"><div class="fila">${htmlTroca()}</div>
      <div class="prog" aria-hidden="true">${r.passos.map((_, k) => `<i class="${k < i ? 'v' : ''}"></i>`).join('')}</div>
      <div class="palco"><div class="folha">${!p ? `<p class="dica">Antes de começar</p><p class="grande">Reúne os ingredientes</p>${pesar(r.ingredientes, f, 'r:')}`
        : `<div class="passo2"><div><p class="dica tp">${IC[p.tipo]}Passo ${i} de ${n} · ${p.tipo === 'maquina' ? M.NOMES[pref.maquina] : TIPOS[p.tipo]}</p><p class="grande">${h(p.texto)}</p>
        ${p.ing.length ? pesar(doPasso(p, r), f, i + ':') : ''}</div><div class="def">${mostradores(p, r)}${htmlAvisos(b.av)}
        ${coz.fim.has(i) ? `<div class="relogio" id="rel${i}">${mmss(falta(i))}</div><p class="meio"><button data-a="para">Parar temporizador</button></p>`
          : b.tempo ? `<p class="meio"><button data-a="conta" data-v="${b.tempo}">${IC.relogio}Iniciar temporizador de ${M.tempTxt(b.tempo)}</button></p>` : ''}</div></div>`}
      ${[...coz.fim.keys()].filter(k => k !== i).map(k => `<p class="nota">Passo ${k} a contar: <b id="rel${k}">${mmss(falta(k))}</b></p>`).join('')}</div></div>
      <div class="nav"><button data-a="ant" ${i ? '' : 'disabled'}>Anterior</button>${i < n ? `<button class="pri" data-a="seg">${i ? 'Seguinte' : 'Começar'}</button>` : `<a class="bt pri" href="#/r/${url(id)}">Terminar</a>`}</div></div>`;
  }

  /* ---- Movimento: molas sem ressalto, sempre interrompíveis e sem trancar os toques ---- */
  const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MOLA = CSS.supports('transition-timing-function', 'linear(0, 1)')
    ? 'linear(' + Array.from({ length: 25 }, (_, i) => (i === 24 ? 1 : 1 - (1 + i * .375) * Math.exp(-i * .375)).toFixed(4)).join(',') + ')' : 'cubic-bezier(.2,.8,.2,1)';
  const anima = (e, de, para, ms, mais) => e && !document.hidden && e.animate([de, para], Object.assign({ duration: ms || 420, easing: MOLA }, mais));

  /* O polegar dos controlos segmentados desliza da posição anterior, mesmo quando o ecrã é redesenhado. */
  let segs = new Map();
  new MutationObserver(() => {
    const agora = new Map();
    for (const s of $$('.seg[data-s]', app)) {
      const k = s.dataset.s, i = +s.style.getPropertyValue('--i'), a = segs.get(k); agora.set(k, i);
      if (a !== undefined && a !== i && !calmo()) anima(s, { transform: `translateX(${a * 100}%)` }, { transform: `translateX(${i * 100}%)` }, 420, { pseudoElement: '::before' });
    }
    segs = agora; barraTopo();
  }).observe(app, { childList: true, subtree: true });

  /* Barra de cima: ganha material com o conteúdo por baixo e recebe o título quando ele sai do ecrã. */
  function barraTopo() {
    const t = $('h1', app), alt = $('.topo').offsetHeight;
    document.body.classList.toggle('rolou', scrollY > 4);
    if (t && $('#titulo').textContent !== t.textContent) $('#titulo').textContent = t.textContent;
    document.body.classList.toggle('titulado', !!t && scrollY > 4 && t.getBoundingClientRect().bottom < alt);
  }
  addEventListener('scroll', barraTopo, { passive: true });

  /* Folha do modo de cozinha. x é a posição que se vê: qualquer gesto ou toque parte daí. */
  const folha = { x: 0, raf: 0, lado: 0 };
  function poeFolha(x) {
    folha.x = x;
    const e = $('.folha:not(.sai)'), s = $('.folha.sai');
    if (e) e.style.transform = x ? `translateX(${x}px)` : '';
    if (s) s.style.transform = `translateX(${x - folha.lado}px)`;
  }
  function assenta(v) {     // mola criticamente amortecida até 0, a partir da posição e da velocidade atuais (px/s)
    cancelAnimationFrame(folha.raf);
    const x0 = folha.x, w = 2 * Math.PI / .38, t0 = performance.now();
    const fim = () => { poeFolha(0); const s = $('.folha.sai'); if (s) s.remove(); };
    if (document.hidden) return fim();
    const q = agora => {
      const t = Math.max(0, agora - t0) / 1000, x = (x0 + (v + w * x0) * t) * Math.exp(-w * t);
      if (t > .9 || (t > .1 && Math.abs(x) < .3)) return fim();
      poeFolha(x); folha.raf = requestAnimationFrame(q);
    };
    folha.raf = requestAnimationFrame(q);
  }
  function mudaPasso(d, v) {
    const velha = $('.folha:not(.sai)'), y = scrollY, x = folha.x;
    cancelAnimationFrame(folha.raf);
    coz.i += d; verCozinhar(coz.id); scrollTo(0, 0);
    const nova = $('.folha'); if (!velha || !nova) return;
    if (calmo()) { folha.x = 0; anima(nova, { opacity: 0 }, { opacity: 1 }, 200); return; }
    velha.classList.add('sai'); velha.inert = true; velha.style.top = -y + 'px';
    $$('[id]', velha).forEach(e => e.removeAttribute('id'));
    nova.parentNode.append(velha);
    folha.lado = d * nova.offsetWidth; poeFolha(x + folha.lado); assenta(v || 0);
  }
  let ges = null;
  app.addEventListener('pointerdown', e => {
    const f = e.target.closest('.folha:not(.sai)');
    if (f && e.isPrimary && e.pointerType !== 'mouse') ges = { f, id: e.pointerId, x: e.clientX, y: e.clientY, de: 0, ativo: false, h: [[e.timeStamp, e.clientX]] };
  });
  app.addEventListener('pointermove', e => {
    if (!ges || e.pointerId !== ges.id) return;
    if (!ges.f.isConnected) { ges = null; return; }
    const dx = e.clientX - ges.x, dy = e.clientY - ges.y;
    if (!ges.ativo) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { ges = null; return; }
      if (Math.abs(dx) < 10) return;
      cancelAnimationFrame(folha.raf);
      ges.ativo = true; ges.x = e.clientX; ges.de = folha.x; ges.f.setPointerCapture(e.pointerId); return;
    }
    ges.h.push([e.timeStamp, e.clientX]); ges.h = ges.h.filter(p => e.timeStamp - p[0] < 100);
    let x = ges.de + dx; const l = ges.f.offsetWidth, r = obter(coz.id);
    if (x > 0 ? !coz.i : coz.i >= r.passos.length) x = x * l * .55 / (l + .55 * Math.abs(x));     // nas pontas resiste em vez de parar
    poeFolha(x);
  });
  const largaGesto = e => {
    if (!ges || e.pointerId !== ges.id) return;
    const g = ges; ges = null; if (!g.ativo) return;
    const [a, b] = [g.h[0], g.h[g.h.length - 1]], v = e.type === 'pointerup' && b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) * 1000 : 0;
    const vai = e.type === 'pointerup' ? folha.x + v / 1000 * .99 / .01 : 0, d = vai < 0 ? 1 : -1;     // onde o gesto ia parar
    if (Math.abs(vai) > g.f.offsetWidth * .4 && (d > 0 ? coz.i < obter(coz.id).passos.length : coz.i > 0)) mudaPasso(d, v); else assenta(v);
  };
  app.addEventListener('pointerup', largaGesto); app.addEventListener('pointercancel', largaGesto);

  /* Entre ecrãs: avançar entra da direita, voltar da esquerda; a fotografia cresce a partir do cartão e regressa a ele. */
  const FUNDURA = { r: 1, nova: 1, colar: 1, editar: 2, cozinhar: 2 };
  const fotoDe = id => { const a = $$('.cartao > a', app).find(x => x.getAttribute('href') === '#/r/' + encodeURIComponent(id)); return a && $('.capa', a); };
  function transita(antes, onde, id, cx) {
    const d = (FUNDURA[onde] || 0) - (FUNDURA[antes] || 0);
    const f = calmo() ? null : onde === 'r' && !antes ? $('.heroi .capa') : antes === 'r' && !onde ? fotoDe(id) : null;
    const c = f && cx && f.getBoundingClientRect();
    if (c && c.width && c.bottom > 0 && c.top < innerHeight) {
      const el = f.closest('.cartao'); if (el) el.style.zIndex = 2;
      const m = anima(f, { transformOrigin: '0 0', transform: `translate(${cx.left - c.left}px, ${cx.top - c.top}px) scale(${cx.width / c.width}, ${cx.height / c.height})` }, { transformOrigin: '0 0', transform: 'none' }, 480);
      if (m && el) m.onfinish = m.oncancel = () => { el.style.zIndex = ''; };
      $$('.info, .credito, .duas, .fundo, .hoje, .cabeca, .faixa', app).forEach(e => anima(e, { opacity: 0 }, { opacity: 1 }, 480));
    } else anima(app, { opacity: 0, transform: d && !calmo() ? `translateX(${Math.sign(d) * 36}px)` : 'none' }, { opacity: 1, transform: 'none' }, d ? 420 : 240);
  }

  /* ---- Editor: Receita | Ingredientes | Passos ---- */
  let ras = null;    // rascunho: fica guardado se saíres sem querer do editor
  let conta = 0;
  const novaChave = () => 'i' + Date.now().toString(36) + (conta++).toString(36);
  function comecar(chave, base) {
    const r = arranja(base ? JSON.parse(JSON.stringify(base)) : { maquina: pref.maquina, categoria: 'Bolos' });
    if (!base) r.nome = '';
    ras = { chave, base: base && base.alterada, r, aba: 'dados', aberto: -1, sel: null, q: '', cat: '', escolher: false };
  }
  const op = (v, t, a) => `<option value="${h(v)}" ${String(v) === String(a) ? 'selected' : ''}>${h(t)}</option>`;
  /* Redesenha sem perder o sítio nem o foco do teclado. */
  function redes(fn) {
    const d = document.activeElement && document.activeElement.dataset, sel = d && (d.a || d.f)
      ? Object.entries(d).map(([k, v]) => `[data-${k}="${CSS.escape(v)}"]`).join('') : '';
    fn();
    const e = sel && $(sel, app); if (e) e.focus({ preventScroll: true });
  }

  function verEditor() {
    const r = ras.r, novo = ras.chave === 'nova', abas = [['dados', 'Receita'], ['ing', `Ingredientes (${r.ingredientes.length})`], ['passos', `Passos (${r.passos.length})`]];
    app.innerHTML = `<div class="fila entre"><h1>${novo ? 'Nova receita' : 'Editar receita'}</h1>${novo ? `<a class="bt" href="#/colar">${IC.copia}Colar de um texto</a>` : ''}</div>
      <div class="abas seg" data-s="aba" style="--n:3;--i:${abas.findIndex(([k]) => k === ras.aba)}" role="tablist" ${r.atalho ? 'hidden' : ''}>${abas.map(([k, t]) => `<button role="tab" data-a="aba" data-v="${k}" aria-selected="${ras.aba === k}">${t}</button>`).join('')}</div>
      <div id="aba"></div><div class="barra" id="barra"></div>`;
    ({ dados: abaDados, ing: abaIng, passos: abaPassos })[ras.aba]();
    barra();
  }
  function barra() {
    const i = ras.aba === 'ing' && ras.sel && ras.r.ingredientes.find(x => x.k === ras.sel);
    $('#barra').innerHTML = i ? htmlQtd(i) : `<div class="fila"><button class="pri" data-a="guardar">Guardar</button>${ras.r.atalho ? '' : ras.aba === 'dados' ? '<button data-a="aba" data-v="ing">Ingredientes</button>' : ras.aba === 'ing' ? '<button data-a="aba" data-v="passos">Passos</button>' : ''}<button data-a="cancelar">Cancelar</button></div>`;
    const b = $('#barra'); if (i && !b.classList.contains('qtdbar')) anima(b, calmo() ? { opacity: 0 } : { transform: 'translateY(110%)' }, calmo() ? { opacity: 1 } : { transform: 'none' });
    b.classList.toggle('qtdbar', !!i);
  }

  /* -- Receita -- */
  function abaDados() {
    const r = ras.r, n = (k, t, x) => `<label class="c">${t}<input data-f="r" data-k="${k}" type="number" inputmode="numeric" min="0" value="${r[k] || ''}" placeholder="${x || ''}"></label>`;
    $('#aba').innerHTML = `<div class="duas ed"><div class="cx"><h2>Fotografia</h2>${r.foto ? `<img class="mini" src="${h(r.foto)}" alt=""><button data-a="semfoto">Retirar fotografia</button>` : `${srcFoto(r) ? `<img class="mini" src="${h(srcFoto(r))}" alt=""><p class="dica">Foto ilustrativa da coleção. Podes trocá-la por uma vossa.</p>` : ''}<label class="larga-foto"><input id="foto" type="file" accept="image/*">Escolher ou tirar fotografia</label>`}</div>
      <div class="cx"><div class="campos"><label class="c larga">Nome<input data-f="r" data-k="nome" maxlength="120" value="${h(r.nome)}"></label>
      <label class="c">Categoria<select data-f="r" data-k="categoria">${[...new Set([...CATS, r.categoria])].map(c => op(c, c, r.categoria)).join('')}</select></label>
      <label class="c">Escrita para<select data-f="r" data-k="maquina">${op('bimby', 'Bimby', r.maquina)}${op('mc', 'Monsieur Cuisine', r.maquina)}</select></label>
      <label class="c">Dificuldade<select data-f="r" data-k="dificuldade">${op('', '–', r.dificuldade)}${['Fácil', 'Média', 'Difícil'].map(x => op(x, x, r.dificuldade)).join('')}</select></label>
      ${n('doses', 'Doses')}${n('forma', 'Forma redonda (cm)')}${n('prep', 'Preparação (min)')}${n('total', 'Tempo total (min)', 'automático')}</div>
      <label class="c" style="margin-top:14px">Notas<textarea rows="4" data-f="r" data-k="notas">${h(r.notas)}</textarea></label>
      <label class="c" style="margin-top:14px">Ligação da receita original<input data-f="r" data-k="link" type="url" inputmode="url" placeholder="https://cookidoo.pt/…" value="${h(r.link)}"></label></div></div>`;
    const f = $('#foto');
    if (f) f.onchange = async () => { try { r.foto = await reduzir(f.files[0]); verEditor(); } catch (e) { avisa('Não consegui abrir essa imagem. Experimenta em JPG.'); } };
  }
  async function reduzir(fich) {
    const u = URL.createObjectURL(fich);
    try {
      const img = new Image(); img.src = u; await img.decode();
      const k = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/jpeg', .78);
    } finally { URL.revokeObjectURL(u); }
  }

  /* -- Ingredientes: mosaicos, escolhidos em cima -- */
  function abaIng() {
    $('#aba').innerHTML = `<div id="escolhidos"></div>
      <div class="procuraing"><input id="qi" type="search" placeholder="Procurar ou escrever, por exemplo “200 g de nozes”" aria-label="Procurar ingrediente" value="${h(ras.q)}" autocomplete="off" enterkeyhint="done"></div>
      <div class="chips rola" id="catsi"></div><div id="catalogo"></div>`;
    const q = $('#qi');
    q.oninput = () => { ras.q = q.value; catalogo(); };
    q.onkeydown = e => { if (e.key === 'Enter' && q.value.trim()) { const b = $('#catalogo [data-a=poe]'); if (b) b.click(); } };
    escolhidos(); catalogo();
  }
  function escolhidos() {
    const l = ras.r.ingredientes;
    $('#escolhidos').innerHTML = l.length ? grupos(l).map(([g, x]) => `<h3 class="sub">${h(g || 'Nesta receita')}</h3><div class="mosaico">${x.map(i => `<button class="tijolo sim" data-a="sel" data-k="${h(i.k)}" aria-pressed="${ras.sel === i.k}"><i class="im">${I.imagem(i.n)}</i><span>${h(i.n)}</span><b>${h(I.qtdTxt(i) || 'quanto?')}</b></button>`).join('')}</div>`).join('')
      : '<p class="dica">Toca nos ingredientes que a receita leva. Depois dizes a quantidade de cada um.</p>';
    const t = $('.abas [data-v=ing]'); if (t) t.textContent = `Ingredientes (${l.length})`;
  }
  function usados() {     // os mais usados nas vossas receitas, incluindo os que não estão na base
    const m = new Map();
    for (const r of D.todas()) for (const i of I.lista(r.ingredientes)) { const b = I.achar(i.n), n = b && I.norm(b.nome) === I.norm(i.n) ? b.nome : i.n; m.set(n, (m.get(n) || 0) + 1); }
    return [...m].sort((a, b) => b[1] - a[1]).map(x => x[0]);
  }
  function catalogo() {
    const tem = new Set(ras.r.ingredientes.map(i => I.norm(i.n)));
    const tj = (n, u) => `<button class="tijolo" data-a="poe" data-n="${h(n)}" data-u="${h(u || '')}" aria-pressed="${tem.has(I.norm(n))}"><i class="im">${I.imagem(n)}</i><span>${h(n)}</span></button>`;
    const q = ras.q.trim(), cats = Object.keys(I.BASE), us = usados();
    $('#catsi').innerHTML = q ? '' : ['', ...cats].map(c => `<button data-a="cating" data-v="${h(c)}" aria-pressed="${ras.cat === c}">${h(c || 'Todos')}</button>`).join('');
    if (q) {
      const lido = I.ler(q, ''), l = I.procurar(lido.n), nn = I.norm(lido.n);
      const meus = us.filter(n => !I.TODOS.some(i => i.nome === n) && I.norm(n).includes(nn)).slice(0, 8);
      const exato = I.TODOS.some(i => I.norm(i.nome) === nn) || meus.some(n => I.norm(n) === nn);
      $('#catalogo').innerHTML = `<div class="mosaico">${l.slice(0, 40).map(i => tj(i.nome, i.u)).join('')}${meus.map(n => tj(n)).join('')}${exato ? '' : `<button class="tijolo novo" data-a="poe" data-n="${h(lido.n)}" data-u=""><i class="im">${I.imagem(lido.n)}</i><span>Juntar “${h(lido.n)}”</span></button>`}</div>`;
      return;
    }
    const freq = us.slice(0, 12);
    $('#catalogo').innerHTML = (freq.length && !ras.cat ? `<h3 class="sub">Os que mais usam</h3><div class="mosaico">${freq.map(n => tj(n)).join('')}</div>` : '')
      + cats.filter(c => !ras.cat || c === ras.cat).map(c => `<h3 class="sub">${h(c)}</h3><div class="mosaico">${I.TODOS.filter(i => i.cat === c).map(i => tj(i.nome, i.u)).join('')}</div>`).join('');
  }
  function htmlQtd(i) {
    return `<div class="cab"><span class="fila"><i class="im">${I.imagem(i.n)}</i><b>${h(i.n)}</b></span><button class="pri" data-a="okqtd">Pronto</button></div>
      <div class="qlin"><input id="qq" data-f="q" data-k="q" inputmode="decimal" autocomplete="off" aria-label="Quantidade" placeholder="Quanto?" value="${h(I.numTxt(i.q, i.u))}" ${i.u === 'q.b.' ? 'disabled' : ''}>
      <select data-f="q" data-k="u" aria-label="Unidade">${I.UNIDADES.map(u => op(u, u === 'unid.' ? 'unidades' : u, i.u || 'unid.')).join('')}</select></div>
      <div class="chips rola">${I.rapidas(i.u || 'unid.').map(q => `<button data-a="rapida" data-v="${q}" aria-pressed="${i.q === q}">${I.numTxt(q, i.u)}</button>`).join('')}</div>
      <div class="qlin"><input data-f="q" data-k="d" aria-label="Detalhe" placeholder="Detalhe: derretida, em cubos…" value="${h(i.d)}" maxlength="80"><select data-f="q" data-k="g" aria-label="Parte da receita">${op('', 'Sem divisão', i.g)}${[...new Set([...PARTES, ...ras.r.ingredientes.map(x => x.g).filter(Boolean)])].map(g => op(g, g, i.g)).join('')}</select></div>
      <div class="fila"><button data-a="outravez" data-n="${h(i.n)}">Juntar outra vez</button><button class="perigo" data-a="tiraing">Retirar</button></div>`;
  }
  const selec = () => ras.r.ingredientes.find(i => i.k === ras.sel);
  function poe(n, u, lido) {
    const b = I.achar(n), i = { k: novaChave(), n, q: null, u: u || (b && b.u) || 'g', d: '', g: ras.parte || '' };
    if (lido && (lido.q != null || lido.u)) Object.assign(i, { q: lido.q, u: lido.u || i.u, d: lido.d });
    ras.r.ingredientes.push(i); ras.sel = i.k; ras.q = '';
    const q = $('#qi'); if (q) q.value = '';
    escolhidos(); catalogo(); barra();
    const qq = $('#qq');
    if (qq && !qq.disabled && matchMedia('(pointer: fine)').matches) qq.focus();     // no telemóvel não abre o teclado sem pedir
  }

  /* -- Passos -- */
  const passoNovo = t => {
    const [, tipo, texto, s] = t, base = Object.assign(M.vazio(), s), m = ras.r.maquina;
    return { tipo, texto, s: tipo === 'maquina' && m === 'mc' ? M.converter(base, 'bimby', 'mc', lim('mc')).s : base, aj: null, ing: [] };
  };
  const faixa = (de, ate, p) => { const l = []; for (let x = de; x <= ate + 1e-9; x += p) l.push(x); return l; };
  const TEMPOS = [...faixa(0, 60, 5), ...faixa(75, 300, 15), ...faixa(330, 600, 30), ...faixa(660, 1800, 60), ...faixa(2100, 7200, 300), ...faixa(8100, 21600, 900), ...faixa(25200, 86400, 3600)];
  function valores(k, tipo, maq, atual) {
    let l = TEMPOS;
    if (tipo === 'forno' && k === 'tempo') l = [0, ...TEMPOS.filter(x => x >= 60 && x % 60 === 0)];
    if (k === 'temp') l = tipo === 'forno' ? [0, ...faixa(50, 250, 5)] : [0, 37, ...faixa(40, lim(maq).tempMax, 5)];
    if (k === 'vel') l = maq === 'bimby' ? [0, .5, ...faixa(1, 10, .5)] : faixa(0, 10, 1);
    return l.includes(atual) ? l : [...l, atual].sort((a, b) => a - b);
  }
  const mxTemp = (tipo, maq) => tipo === 'forno' ? 250 : lim(maq).tempMax;
  function botao(k, i, g, p, maq) {
    const s = p[g], l = valores(k, p.tipo, maq, s[k]), at = `data-i="${i}" data-g="${g}" data-k="${k}"`;
    return `<div class="ctl">${mostrador(k, s, mxTemp(p.tipo, maq))}<div><button data-a="passa" ${at} data-v="-1" aria-label="Menos ${ROT[k].toLowerCase()}">−</button><button data-a="passa" ${at} data-v="1" aria-label="Mais ${ROT[k].toLowerCase()}">+</button></div>
      <input type="range" data-f="des" ${at} min="0" max="${l.length - 1}" value="${l.indexOf(s[k])}" aria-label="${ROT[k]}"></div>`;
  }
  function painel(p, i, g, maq) {
    const s = p[g], b = (k, t) => `<button data-a="liga" data-i="${i}" data-g="${g}" data-k="${k}" aria-pressed="${s[k]}">${t}</button>`, mc = maq === 'mc';
    const modos = [['normal', 'Manual'], ['amassar', mc ? 'Amassar' : 'Espiga'], ['vapor', mc ? 'Cozer a vapor' : 'Varoma'], ['turbo', 'Turbo']];
    return `<div class="painel ${maq}"><div class="chips">${modos.map(([v, t]) => `<button data-a="modo" data-i="${i}" data-g="${g}" data-v="${v}" aria-pressed="${s.modo === v}">${t}</button>`).join('')}</div>
      <div class="ctls">${botao('tempo', i, g, p, maq)}${s.modo === 'normal' ? botao('temp', i, g, p, maq) : ''}${s.modo === 'normal' || (s.modo === 'vapor' && !mc) ? botao('vel', i, g, p, maq) : ''}</div>
      <div class="chips">${s.modo === 'normal' ? b('inv', mc ? 'Rotação à esquerda' : 'Colher inversa') : ''}${s.modo !== 'turbo' ? b('borb', mc ? 'Batedor' : 'Borboleta') : ''}</div></div>`;
  }
  function notasPasso(p) {
    if (p.tipo !== 'maquina') return '';
    const m = ras.r.maquina, o = outra(m), c = M.converter(p.s, m, o, lim(o));
    return htmlAvisos(M.limitar(p.s, m, lim(m)).avisos) + (p.aj ? htmlAvisos(M.limitar(p.aj, o, lim(o)).avisos)
      : `<p class="dica"><b>Na ${M.NOMES[o]}:</b> ${h(M.partes(c.s, o).join(' / ') || 'sem definições')}</p>`);
  }
  function resumo(p) {
    const m = ras.r.maquina, t = p.s.tempo ? [M.tempTxt(p.s.tempo)] : [];
    return p.tipo === 'maquina' ? M.partes(p.s, m) : p.tipo === 'forno' ? [...(p.s.temp ? [p.s.temp + ' °C'] : []), ...t] : p.tipo === 'frio' ? t : [];
  }
  function htmlPasso(p, i) {
    const r = ras.r, n = r.passos.length, o = outra(r.maquina), ings = doPasso(p, r);
    if (ras.aberto !== i) return `<div class="cx passo"><button class="abre" data-a="abre" data-i="${i}" aria-expanded="false"><i class="num ${p.tipo}">${IC[p.tipo]}</i><span><b>${i + 1}. ${h(p.texto || TIPOS[p.tipo])}</b><small>${h([...resumo(p), ...ings.map(x => x.n)].join(' · '))}</small></span></button></div>`;
    const usa = r.ingredientes.map(x => {
      const e = p.ing.find(y => y.k === x.k), noutro = !e && r.passos.some(y => y.ing.some(z => z.k === x.k));
      return `<button class="tijolo ${e ? 'sim' : ''} ${noutro ? 'gasto' : ''}" data-a="usa" data-i="${i}" data-k="${h(x.k)}" aria-pressed="${!!e}"><i class="im">${I.imagem(x.n)}</i><span>${h(x.n)}</span><b>${h(I.qtdTxt(e && e.q ? Object.assign({}, x, { q: e.q }) : x))}</b></button>`;
    }).join('');
    const parciais = p.ing.map(e => [e, r.ingredientes.find(x => x.k === e.k)]).filter(([, x]) => x.q != null);
    return `<div class="cx passo aberto"><div class="cab"><b>Passo ${i + 1} de ${n}</b><span class="fila"><button data-a="sobe" data-i="${i}" aria-label="Subir passo" ${i ? '' : 'disabled'}>↑</button><button data-a="desce" data-i="${i}" aria-label="Descer passo" ${i < n - 1 ? '' : 'disabled'}>↓</button><button data-a="abre" data-i="${i}">Fechar</button></span></div>
      <div class="chips">${Object.entries(TIPOS).map(([k, t]) => `<button data-a="tipo" data-i="${i}" data-v="${k}" aria-pressed="${p.tipo === k}">${IC[k]}${t}</button>`).join('')}</div>
      <label class="c">O que fazer<textarea rows="2" data-f="p" data-i="${i}">${h(p.texto)}</textarea></label>
      <h3 class="sub">Ingredientes deste passo</h3>${usa ? `<div class="mosaico pq">${usa}</div>` : '<p class="dica">Ainda não escolheste ingredientes na receita.</p>'}
      ${parciais.length ? `<details ${parciais.some(([e]) => e.q) ? 'open' : ''}><summary>Usar só uma parte neste passo</summary><div class="campos">${parciais.map(([e, x]) => `<label class="c">${h(x.n)} (${h(x.u === 'unid.' ? 'unidades' : x.u)})<input inputmode="decimal" data-f="parte" data-i="${i}" data-k="${h(e.k)}" placeholder="${h(I.numTxt(x.q, x.u))}, tudo" value="${h(I.numTxt(e.q, x.u))}"></label>`).join('')}</div></details>` : ''}
      ${p.tipo === 'maquina' ? `<h3 class="sub">Definições na ${M.NOMES[r.maquina]}</h3>${painel(p, i, 's', r.maquina)}` : p.tipo === 'forno' ? `<div class="ctls">${botao('temp', i, 's', p)}${botao('tempo', i, 's', p)}</div>` : p.tipo === 'frio' ? `<div class="ctls">${botao('tempo', i, 's', p)}</div>` : ''}
      <div data-av="${i}">${notasPasso(p)}</div>
      ${p.tipo === 'maquina' ? (p.aj ? `<h3 class="sub">Definições na ${M.NOMES[o]}, à mão</h3>${painel(p, i, 'aj', o)}<button data-a="auto" data-i="${i}">Voltar à conversão automática</button>` : `<button data-a="ajustar" data-i="${i}">Ajustar para a ${M.NOMES[o]}</button>`) : ''}
      <div class="fila fim"><button data-a="duplica" data-i="${i}">Duplicar</button><button class="perigo" data-a="tira" data-i="${i}">Remover passo</button></div></div>`;
  }
  function abaPassos() {
    const r = ras.r, soltos = r.ingredientes.filter(x => !r.passos.some(p => p.ing.some(y => y.k === x.k)));
    $('#aba').innerHTML = `${r.passos.map(htmlPasso).join('')}
      ${ras.escolher || !r.passos.length ? `<div class="cx"><h2>Que passo vem a seguir?</h2><div class="prontos">${M.PRONTOS.map(([t, tipo], i) => `<button data-a="pronto" data-v="${i}"><i class="num ${tipo}">${IC[tipo]}</i>${h(t)}</button>`).join('')}</div>${r.passos.length ? '<p><button data-a="fechaescolha">Fechar</button></p>' : ''}</div>` : '<button class="mais" data-a="mais">Juntar passo</button>'}
      ${r.passos.length && soltos.length ? `<div class="nota">Ainda sem passo: ${soltos.map(x => h(x.n)).join(', ')}. <button data-a="associar">Distribuir pelos passos que falam deles</button></div>` : ''}`;
    const t = $('.abas [data-v=passos]'); if (t) t.textContent = `Passos (${r.passos.length})`;
  }
  const repassos = () => redes(abaPassos);
  function mudaValor(b, passo, indice) {
    const { i, g, k } = b.dataset, p = ras.r.passos[i], maq = g === 'aj' ? outra(ras.r.maquina) : ras.r.maquina;
    const l = valores(k, p.tipo, maq, p[g][k]), n = indice != null ? indice : l.indexOf(p[g][k]) + passo;
    p[g][k] = l[Math.max(0, Math.min(l.length - 1, n))];
    const c = b.closest('.ctl');
    c.querySelector('.mos').outerHTML = mostrador(k, p[g], mxTemp(p.tipo, maq));
    c.querySelector('input').value = l.indexOf(p[g][k]);
    $(`[data-av="${i}"]`).innerHTML = notasPasso(p);
  }

  /* -- Campos escritos -- */
  app.addEventListener('input', e => {
    const t = e.target, { f, k, i } = t.dataset;
    if (!f || !ras) return;
    const r = ras.r;
    if (f === 'r') {
      r[k] = t.type === 'number' ? Math.max(0, +t.value || 0) : t.value;
      if (k === 'maquina') r.passos.forEach(p => { p.aj = null; });
    } else if (f === 'p') r.passos[i].texto = t.value;
    else if (f === 'parte') r.passos[i].ing.find(x => x.k === k).q = I.num(t.value);
    else if (f === 'des') mudaValor(t, 0, +t.value);
    else if (f === 'q') {
      const x = selec(); if (!x) return;
      if (k === 'q') { x.q = I.num(t.value); $$('#barra [data-a=rapida]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === x.q)); }
      else x[k] = t.value;
      if (k === 'u') { if (x.u === 'q.b.') x.q = null; redes(barra); }
      if (k === 'g') ras.parte = x.g;      // os próximos ficam na mesma parte
      escolhidos();
    }
  });
  app.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'qq') { acoes.okqtd(); const q = $('#qi'); if (q) q.focus(); } });

  function verColar() {
    voltar('#/', 'Receitas');
    app.innerHTML = `<h1>Colar texto de uma receita</h1>
      <p class="dica">Põe o nome na primeira linha e usa os títulos “Ingredientes” e “Preparação”. Os ingredientes ganham imagem e as definições, como “3 min / 37 °C / vel 4”, são reconhecidas. Podes corrigir tudo antes de guardar.</p>
      <textarea id="txt" rows="16" aria-label="Texto da receita" placeholder="Bolo de laranja&#10;&#10;Ingredientes&#10;4 ovos&#10;250 g de açúcar&#10;&#10;Preparação&#10;1. Bater os ovos com o açúcar 3 min / 37 °C / vel 4, com borboleta."></textarea>
      <p class="fila"><button class="pri" data-a="ler">Continuar</button></p>`;
  }

  /* ---- Coleção ---- */
  const col = { cat: '', sim: new Set() };
  const jaTem = c => D.obter(c.id) || D.todas().some(r => !r.atalho && I.norm(r.nome) === I.norm(c.nome));
  const TUDO = window.COLECAO, naCat = c => !col.cat || c.categoria === col.cat;
  function verColecao() {
    const cats = [['', 'Todas'], ...[...new Set(TUDO.map(c => c.categoria))].map(c => [c, c])], l = TUDO.filter(naCat);
    const livres = l.filter(c => !jaTem(c)), todasSim = livres.length && livres.every(c => col.sim.has(c.id)), n = col.sim.size;
    app.innerHTML = `<h1>Coleção</h1>
      <p class="dica">${window.COLECAO.length} receitas com passos para as duas máquinas, ainda não provadas: da primeira vez, vigia os tempos.</p>
      ${faixaCat(cats, 'colcat', col.cat)}
      <div class="grelha">${l.map(c => { const r = arranja(c), t = jaTem(c); return `<button class="cartao esc" data-a="colesc" data-k="${h(c.id)}" aria-pressed="${col.sim.has(c.id)}" ${t ? 'disabled' : ''}><div class="foto">${capa(r)}<span class="visto">${IC.certo}</span></div><div class="t"><h3>${h(c.nome)}</h3><p>${t ? 'Já está nas vossas receitas' : h([total(r).replace('cerca de ', ''), r.dificuldade].join(' · '))}</p></div></button>`; }).join('')}</div>
      <div class="barra"><div class="fila"><button class="pri" data-a="coljunta" ${n ? '' : 'disabled'}>${n ? `Juntar ${n} ${n === 1 ? 'receita' : 'receitas'}` : 'Escolhe as receitas'}</button>${livres.length ? `<button data-a="coltodas">${todasSim ? 'Tirar a escolha' : 'Escolher todas'}</button>` : ''}</div></div>`;
  }

  /* ---- Definições ---- */
  function verDef() {
    const c = D.config(), e = D.estado();
    const maq = m => {
      const l = lim(m), cp = (k, t, passo) => `<label class="c">${t}<input type="number" step="${passo || 1}" min="0" data-lim="${m}" data-c="${k}" value="${l[k]}"></label>`;
      return `<div class="cx"><b>${M.NOMES[m]}</b><div class="campos"><label class="c">Modelo<select data-modelo="${m}">${Object.keys(M.MODELOS[m]).map(x => op(x, x, pref.modelo[m])).join('')}</select></label>
        ${cp('tempMax', 'Temperatura máx. (°C)')}${cp('velCalor', 'Vel. máx. com calor')}${cp('velBorb', 'Vel. máx. com borboleta')}${cp('farinha', 'Farinha máx. a amassar (g)', 50)}${cp('capacidade', 'Copo (L)', .1)}</div></div>`;
    };
    app.innerHTML = `<div class="estreita"><h1>Definições</h1>
      <section><h2>Partilhar entre aparelhos</h2><div class="cx">${c ? `<p style="margin-top:0">Ligado a <b>${h(c.repo)}</b>.<br><span class="dica">${h(e.txt)}</span></p><div class="fila"><button class="pri" data-a="sinc">Sincronizar agora</button><button data-a="desligar">Desligar</button></div>`
        : `<p style="margin-top:0">As receitas estão só neste aparelho. Liga cada PC e telemóvel ao mesmo repositório privado do GitHub para verem todos o mesmo.</p>
        <ol class="dica"><li><a href="https://github.com/new" target="_blank" rel="noopener">Cria um repositório</a> <b>privado</b>, por exemplo “receitas-dados”.</li><li><a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">Cria uma chave</a>: em “Only select repositories” escolhe só esse, e em “Contents” dá “Read and write”.</li><li>Preenche aqui os dois campos.</li></ol>
        <div class="campos"><label class="c">Repositório<input id="repo" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="utilizador/receitas-dados"></label><label class="c">Chave<input id="token" type="password" autocomplete="off" placeholder="github_pat_…"></label></div>
        <p class="nota" id="erroLig" hidden></p><p><button class="pri" data-a="ligar">Ligar</button></p><p class="dica">A chave fica guardada neste aparelho e só é enviada ao GitHub.</p>`}</div>
      </section><section class="maqs"><h2>As nossas máquinas</h2>${maq('bimby')}${maq('mc')}
      <p class="dica">Estes limites são usados nos avisos e na conversão. Confirma-os no manual do vosso modelo e corrige se for preciso. A aplicação mostra as definições, mas não comanda as máquinas.</p>
      </section><section><h2>Cópia de segurança</h2><div class="fila"><button data-a="exportar">Guardar cópia num ficheiro</button><label class="bt">Repor de um ficheiro<input id="imp" type="file" accept=".json,application/json" hidden></label></div></section></div>`;
    $$('[data-modelo]').forEach(s => { s.onchange = () => { pref.modelo[s.dataset.modelo] = s.value; delete pref.limites[s.dataset.modelo]; gravaPref(); verDef(); }; });
    $$('[data-lim]').forEach(s => { s.onchange = () => { const m = s.dataset.lim, v = +s.value; if (v > 0) { pref.limites[m] = Object.assign({}, pref.limites[m], { [s.dataset.c]: v }); gravaPref(); avisa('Limite guardado'); } else s.value = lim(m)[s.dataset.c]; }; });
    $('#imp').onchange = async ev => {
      try {
        const l = JSON.parse(await ev.target.files[0].text());
        if (!Array.isArray(l)) throw 0;
        let n = 0;
        for (const x of l) {
          if (!x || !x.nome) continue;
          const id = /^[\w-]{1,60}$/.test(x.id) ? x.id : D.novoId();
          const ja = D.obter(id);
          if (ja && String(ja.alterada || '') >= String(x.alterada || '')) continue;    // a que está cá é igual ou mais recente
          await D.guardar(Object.assign(arranja(D.publico(x)), { id })); n++;
        }
        avisa(n + (n === 1 ? ' receita reposta' : ' receitas repostas'));
      } catch (er) { avisa('Esse ficheiro não é uma cópia desta aplicação.'); }
      ev.target.value = '';
    };
  }

  /* ---- Botões ---- */
  const acoes = {
    cat: b => { filtro.cat = b.dataset.v; verLista(); },
    colcat: b => { col.cat = b.dataset.v; redes(verColecao); },
    colesc: b => { const k = b.dataset.k; col.sim.has(k) ? col.sim.delete(k) : col.sim.add(k); redes(verColecao); },
    coltodas: () => { const l = TUDO.filter(c => naCat(c) && !jaTem(c)), tira = l.every(c => col.sim.has(c.id)); l.forEach(c => tira ? col.sim.delete(c.id) : col.sim.add(c.id)); redes(verColecao); },
    async coljunta() {
      const l = TUDO.filter(c => col.sim.has(c.id) && !jaTem(c));
      try { for (const c of l) { const r = arranja(c); I.associar(r.ingredientes, r.passos); await D.guardar(r); } }
      catch (e) { avisa('Não foi possível guardar: o aparelho pode estar sem espaço.'); return; }
      col.sim.clear(); location.hash = '#/'; avisa(l.length === 1 ? 'Receita juntada' : l.length + ' receitas juntadas');
    },
    maq: b => { pref.maquina = b.dataset.v; gravaPref(); rota(true); },
    async favc(b) {
      const r = D.obter(b.dataset.k); if (!r) return;
      await D.guardar(Object.assign({}, r, { favorita: !r.favorita }));
      if (filtro.cat === '*') $('#lista').innerHTML = cartoes(); else b.setAttribute('aria-pressed', String(!r.favorita));
    },
    dose: b => { const r = obter(vista.id); vista.f = Math.min(200, Math.max(1, Math.round(r.doses * vista.f) + +b.dataset.v)) / r.doses; redes(() => verReceita(vista.id)); },
    async fav() { const r = D.obter(vista.id); await D.guardar(Object.assign({}, r, { favorita: !r.favorita })); verReceita(vista.id); },
    async copiar() { const t = textoReceita(obter(vista.id));
      try { await navigator.clipboard.writeText(t); avisa('Receita copiada'); }
      catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); avisa(ok ? 'Receita copiada' : 'Não foi possível copiar.'); } },
    risca: b => { const k = b.dataset.k, s = vista.feitos; s.has(k) ? s.delete(k) : s.add(k); b.setAttribute('aria-pressed', s.has(k)); },
    pesa: b => { const k = b.dataset.k, s = coz.feitos; s.has(k) ? s.delete(k) : s.add(k); b.setAttribute('aria-pressed', s.has(k)); },
    imprimir: () => print(),
    async apagar() { const r = D.obter(vista.id); if (r && confirm(`Apagar “${r.nome}” em todos os aparelhos?`)) { await D.apagar(r.id); location.hash = '#/'; avisa('Receita apagada'); } },
    ant: () => mudaPasso(-1),
    seg: () => mudaPasso(1),
    conta: b => { try { som = som || new (window.AudioContext || window.webkitAudioContext)(); som.resume(); } catch (e) { /* sem som */ } coz.fim.set(coz.i, Date.now() + b.dataset.v * 1000); verCozinhar(coz.id); },
    para: () => { coz.fim.delete(coz.i); verCozinhar(coz.id); },
    /* editor */
    aba: b => { ras.aba = b.dataset.v; ras.sel = null; verEditor(); scrollTo(0, 0); },
    sel: b => { ras.sel = ras.sel === b.dataset.k ? null : b.dataset.k; redes(escolhidos); barra(); },
    cating: b => { ras.cat = b.dataset.v; redes(catalogo); },
    poe(b) {
      const n = b.dataset.n, ja = ras.r.ingredientes.find(i => I.norm(i.n) === I.norm(n));
      if (ja && I.ler(ras.q, '').q == null) { ras.sel = ja.k; escolhidos(); barra(); return; }     // já está: abre a quantidade
      poe(n, b.dataset.u, ras.q.trim() ? I.ler(ras.q, '') : null);
    },
    outravez: b => poe(b.dataset.n),
    rapida: b => { selec().q = +b.dataset.v; escolhidos(); redes(barra); },
    okqtd: () => { ras.sel = null; escolhidos(); barra(); },
    tiraing: () => { const k = ras.sel; ras.r.ingredientes = ras.r.ingredientes.filter(i => i.k !== k); ras.r.passos.forEach(p => { p.ing = p.ing.filter(x => x.k !== k); }); ras.sel = null; escolhidos(); catalogo(); barra(); },
    abre: b => { const i = +b.dataset.i; ras.aberto = ras.aberto === i ? -1 : i; ras.escolher = false; repassos(); },
    mais: () => { ras.escolher = true; ras.aberto = -1; repassos(); $('.prontos').scrollIntoView({ block: 'center' }); },
    fechaescolha: () => { ras.escolher = false; repassos(); },
    pronto: b => { ras.r.passos.push(passoNovo(M.PRONTOS[b.dataset.v])); ras.escolher = false; ras.aberto = ras.r.passos.length - 1; abaPassos(); $('.passo.aberto').scrollIntoView({ block: 'start' }); },
    tipo: b => { const p = ras.r.passos[b.dataset.i]; if (p.tipo !== b.dataset.v) { p.tipo = b.dataset.v; p.s = Object.assign(M.vazio(), { tempo: p.s.tempo }, p.tipo === 'forno' ? { temp: 180 } : {}); p.aj = null; } repassos(); },
    usa: b => { const p = ras.r.passos[b.dataset.i], k = b.dataset.k; p.ing = p.ing.some(x => x.k === k) ? p.ing.filter(x => x.k !== k) : [...p.ing, { k, q: null }]; repassos(); },
    passa: b => mudaValor(b, +b.dataset.v),
    liga: b => { const s = ras.r.passos[b.dataset.i][b.dataset.g]; s[b.dataset.k] = !s[b.dataset.k]; repassos(); },
    modo: b => { const s = ras.r.passos[b.dataset.i][b.dataset.g]; s.modo = b.dataset.v; if (s.modo !== 'normal') { s.temp = 0; s.inv = false; s.vel = s.modo === 'vapor' ? 1 : 0; } if (s.modo === 'turbo') s.borb = false; repassos(); },
    duplica: b => { const i = +b.dataset.i; ras.r.passos.splice(i + 1, 0, JSON.parse(JSON.stringify(ras.r.passos[i]))); ras.aberto = i + 1; repassos(); },
    tira: b => { ras.r.passos.splice(+b.dataset.i, 1); ras.aberto = -1; repassos(); },
    sobe: b => { const i = +b.dataset.i, p = ras.r.passos; [p[i - 1], p[i]] = [p[i], p[i - 1]]; ras.aberto = i - 1; repassos(); },
    desce: b => { const i = +b.dataset.i, p = ras.r.passos; [p[i + 1], p[i]] = [p[i], p[i + 1]]; ras.aberto = i + 1; repassos(); },
    ajustar: b => { const p = ras.r.passos[b.dataset.i], o = outra(ras.r.maquina); p.aj = M.converter(p.s, ras.r.maquina, o, lim(o)).s; repassos(); },
    auto: b => { ras.r.passos[b.dataset.i].aj = null; repassos(); },
    associar: () => { I.associar(ras.r.ingredientes, ras.r.passos); repassos(); },
    semfoto: () => { ras.r.foto = ''; verEditor(); },
    cancelar: () => { const c = ras.chave; if (!confirm('Sair sem guardar as alterações?')) return; ras = null; location.hash = c === 'nova' ? '#/' : '#/r/' + encodeURIComponent(c); },
    async guardar() {
      const r = ras.r;
      r.nome = r.nome.trim();
      if (!r.nome) { ras.aba = 'dados'; ras.sel = null; verEditor(); avisa('Falta o nome da receita'); $('[data-k=nome]').focus(); return; }
      r.passos = r.passos.filter(p => p.texto.trim() || p.ing.length || (p.tipo !== 'manual' && (p.s.tempo || p.s.temp || p.s.vel)));
      const id = ras.chave === 'nova' ? D.novoId() : ras.chave, la = D.obter(id);
      if (ras.chave !== 'nova' && la && la.alterada !== ras.base && !confirm('Esta receita foi alterada noutro aparelho enquanto a editavas. Ficar com a tua versão?')) return;
      try { await D.guardar(Object.assign({}, r, { id })); } catch (e) { avisa('Não foi possível guardar: o aparelho pode estar sem espaço.'); return; }
      ras = null; vista.id = ''; location.hash = '#/r/' + encodeURIComponent(id); avisa('Receita guardada');
    },
    ler() {
      const t = $('#txt').value;
      if (!t.trim()) return avisa('Cola primeiro o texto da receita');
      const r = M.lerTexto(t);
      comecar('nova', null);
      ras.r = arranja(Object.assign({}, ras.r, r, { nome: r.nome || ' ', maquina: /monsieur/i.test(t) ? 'mc' : pref.maquina }));
      I.associar(ras.r.ingredientes, ras.r.passos);
      if (!r.ingredientes.length || !r.passos.length) avisa('Não encontrei tudo. Confirma os ingredientes e os passos.');
      location.hash = '#/nova';
    },
    async ligar(b) {
      const erro = t => { const e = $('#erroLig'); e.textContent = t; e.hidden = false; };
      const repo = $('#repo').value.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/(\.git)?\/*$/, ''), tk = $('#token').value.trim();
      if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !tk) return erro('Escreve o repositório como utilizador/nome e cola a chave.');
      b.disabled = true; b.textContent = 'A ligar…';
      try { await D.ligar(repo, tk); verDef(); avisa('Ligado ao GitHub'); }
      catch (e) { if (D.config()) { verDef(); avisa(e.message); } else { erro(e.message); b.disabled = false; b.textContent = 'Ligar'; } }
    },
    async sinc() { await D.sincronizar(); verDef(); },
    async desligar() { if (confirm('Desligar este aparelho do GitHub? As receitas continuam aqui e no GitHub.')) { await D.desligar(); verDef(); } },
    exportar() {
      const a = document.createElement('a'), u = URL.createObjectURL(new Blob([JSON.stringify(D.todas().map(D.publico), null, 1)], { type: 'application/json' }));
      a.href = u; a.download = 'receitas-' + new Date().toISOString().slice(0, 10) + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
    }
  };
  app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) acoes[b.dataset.a](b); });

  /* ---- Navegação ---- */
  let ecra = null, alturaLista = 0, ultima = '';
  history.scrollRestoration = 'manual';
  function rota(mesma) {
    const [, onde = '', cru = ''] = location.hash.split('/');
    const antes = ecra; ecra = onde;
    $('#voltar').hidden = true; $('.marca').hidden = false;
    document.body.dataset.ecra = onde || 'lista';
    $$('#nav a', document).forEach(a => a.getAttribute('href') === '#/' + onde ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    if (antes === '' && onde) alturaLista = scrollY;
    let id = ''; try { id = decodeURIComponent(cru); } catch (e) { /* endereço estragado */ }
    if (onde !== 'cozinhar') ecraLigado(false);
    const troca = mesma !== true && antes !== null, qual = onde === 'r' ? id : ultima; ultima = onde === 'r' ? id : '';
    const de = troca && (onde === 'r' && !antes ? fotoDe(id) : antes === 'r' && !onde ? $('.heroi .capa') : null), cx = de && de.getBoundingClientRect();
    if (onde === 'r') verReceita(id);
    else if (onde === 'cozinhar') verCozinhar(id);
    else if (onde === 'nova') { if (!ras || ras.chave !== 'nova') comecar('nova', null); verEditor(); }
    else if (onde === 'editar') { const r = D.obter(id); if (!r) return naoHa(); if (!ras || ras.chave !== id) comecar(id, r); verEditor(); }
    else if (onde === 'colar') verColar();
    else if (onde === 'colecao') verColecao();
    else if (onde === 'definicoes') verDef();
    else verLista();
    if (mesma !== true) scrollTo(0, onde === '' && antes === 'r' ? alturaLista : 0);     // da receita volta ao mesmo sítio da lista
    if (troca) transita(antes, onde, qual, cx);
    barraTopo();
  }
  D.aoMudar((e, mudou) => {
    const s = $('#estado'); s.className = 'estado ' + e.tipo; s.innerHTML = `<span>${h(e.tipo === 'erro' ? 'Erro a sincronizar' : e.txt)}</span>`; s.title = e.txt;
    const onde = location.hash.split('/')[1] || '';
    if (mudou && (onde === '' || onde === 'r')) rota(true);     // não mexe no editor nem no modo de cozinha
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && location.hash.startsWith('#/cozinhar/')) ecraLigado(true); });
  addEventListener('hashchange', rota);
  /* No .exe as receitas abrem numa janela da aplicação; no telemóvel, no browser. */
  document.addEventListener('click', e => {
    const a = e.target.closest('a[target=_blank]'), api = window.pywebview && window.pywebview.api;
    if (a && api && api.abrir && doSite(a.href)) { e.preventDefault(); api.abrir(a.href); }
  });
  /* Apaga os atalhos que vinham na versão 1.2, menos os que têm notas, fotografia ou são favoritos. */
  async function limpaAtalhos() {
    for (const r of D.todas()) if (r.atalho && /^site-/.test(r.id) && !r.notas && !r.foto && !r.favorita) await D.apagar(r.id);
  }
  D.iniciar().then(limpaAtalhos).then(() => { rota(); D.sincronizar(); }).catch(() => { app.innerHTML = '<div class="vazio"><h1>Não consigo guardar receitas aqui</h1><p class="dica">O browser está a bloquear o armazenamento. Sai da navegação privada e tenta de novo.</p></div>'; });
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
