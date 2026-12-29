/* Guarda as receitas no aparelho (IndexedDB) e sincroniza com um repositório privado do GitHub.
   No GitHub fica um ficheiro por receita: receitas/<id>.json
   Campos só deste aparelho: _sha (versão do GitHub), _sujo (por enviar), _apagada (por apagar no GitHub) */
(function () {
  'use strict';
  const CHAVE = 'receitas-bolos.github', PASTA = 'receitas';
  let bd = null, ocupado = null, repetir = false;
  const mem = new Map();
  const ouvintes = [];
  let estado = { tipo: 'local', txt: 'Só neste aparelho' };

  const avisar = mudou => ouvintes.forEach(f => f(estado, mudou));
  const por = (tipo, txt, mudou) => { estado = { tipo, txt }; avisar(mudou); };

  function abrir() {
    return new Promise((ok, erro) => {
      const p = indexedDB.open('receitas-bolos', 1);
      p.onupgradeneeded = () => p.result.createObjectStore('receitas', { keyPath: 'id' });
      p.onsuccess = () => ok(p.result);
      p.onerror = () => erro(p.error);
    });
  }
  function op(modo, f) {
    return new Promise((ok, erro) => {
      const t = bd.transaction('receitas', modo), p = f(t.objectStore('receitas'));
      t.oncomplete = () => ok(p.result);
      t.onerror = t.onabort = () => erro(t.error);
    });
  }
  async function gravar(r) { await op('readwrite', s => s.put(r)); mem.set(r.id, r); }
  async function tirar(id) { await op('readwrite', s => s.delete(id)); mem.delete(id); }

  const config = () => { try { return JSON.parse(localStorage.getItem(CHAVE)); } catch (e) { return null; } };
  const publico = r => Object.fromEntries(Object.entries(r).filter(([k]) => k[0] !== '_'));

  const conteudo = r => JSON.stringify(Object.entries(publico(r)).filter(([k]) => k !== 'alterada').sort((a, b) => a[0] < b[0] ? -1 : 1));   // a hora não conta como diferença

  /* ---- GitHub ---- */
  const paraB64 = t => { let b = ''; for (const x of new TextEncoder().encode(t)) b += String.fromCharCode(x); return btoa(b); };
  const deB64 = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\s/g, '')), c => c.charCodeAt(0)));

  async function gh(c, caminho, opc = {}) {
    let r;
    try {
      r = await fetch('https://api.github.com/repos/' + c.repo + caminho, {
        method: opc.metodo || 'GET', cache: 'no-store',
        headers: { Authorization: 'Bearer ' + c.token, Accept: 'application/vnd.github+json' },
        body: opc.corpo ? JSON.stringify(opc.corpo) : undefined
      });
    } catch (e) { throw Object.assign(new Error('Sem ligação à internet'), { rede: true }); }
    if (r.ok) return r.json();
    const msg = {
      401: 'O GitHub recusou a chave. Pode ter expirado: cria uma nova.',
      403: 'A chave não tem permissão para escrever neste repositório.',
      404: 'Repositório não encontrado, ou a chave não lhe dá acesso.'
    }[r.status] || 'O GitHub respondeu com o erro ' + r.status;
    throw Object.assign(new Error(msg), { codigo: r.status });
  }
  const fich = id => `/contents/${PASTA}/${encodeURIComponent(id)}.json`;

  async function listar(c) {
    try {
      const l = await gh(c, '/contents/' + PASTA);
      return new Map(l.filter(x => x.type === 'file' && x.name.endsWith('.json')).map(x => [x.name.slice(0, -5), x.sha]));
    } catch (e) {
      if (e.codigo !== 404) throw e;
      await gh(c, '');            // 404 porque a pasta ainda não existe, ou porque não há acesso? Aqui falha se não houver.
      return new Map();
    }
  }

  async function umaVolta(c) {
    const remoto = await listar(c);
    let mudou = false;
    const enviadas = [...mem.values()].filter(r => r._sha && !r._sujo && !r._apagada);
    if (!remoto.size && enviadas.length > 1)
      throw new Error('O repositório está vazio mas aqui há receitas. Por segurança nada foi apagado: desliga e volta a ligar nas definições para as reenviar.');

    for (const [id, sha] of remoto) {
      const local = mem.get(id);
      if (local && local._sha === sha) continue;
      const f = await gh(c, fich(id));
      let nova;
      try { nova = JSON.parse(deB64(f.content)); } catch (e) { continue; }   // ficheiro estragado: não estraga o resto
      if (!nova || typeof nova !== 'object') continue;
      nova.id = id; nova._sha = f.sha;
      const atual = mem.get(id);
      if (atual && atual._sujo && !atual._apagada && conteudo(atual) !== conteudo(nova)) {
        // Alterada nos dois lados: ficam as duas
        await gravar(Object.assign(publico(atual), { id: novoId(), nome: atual.nome + ' (cópia deste aparelho)', _sujo: 1 }));
      }
      await gravar(nova);
      mudou = true;
    }
    for (const r of [...mem.values()]) {
      if (r._sha && !remoto.has(r.id)) {
        if (r._sujo && !r._apagada) await gravar(Object.assign({}, r, { _sha: undefined }));
        else { await tirar(r.id); mudou = true; }
      }
    }
    for (const r of [...mem.values()]) {
      if (r._apagada) {
        if (r._sha) await gh(c, fich(r.id), { metodo: 'DELETE', corpo: { message: 'Apagar: ' + r.nome, sha: r._sha } });
        await tirar(r.id);
      } else if (r._sujo) {
        const f = await gh(c, fich(r.id), {
          metodo: 'PUT',
          corpo: { message: 'Guardar: ' + r.nome, content: paraB64(JSON.stringify(publico(r), null, 1)), sha: r._sha }
        });
        const agora = mem.get(r.id);     // pode ter sido alterada enquanto era enviada
        if (agora) await gravar(Object.assign({}, agora, { _sha: f.content.sha, _sujo: agora === r ? 0 : agora._sujo }));
      }
    }
    return mudou;
  }

  function sincronizar() {
    const c = config();
    if (!c) { por('local', 'Só neste aparelho'); return Promise.resolve(); }
    if (ocupado) { repetir = true; return ocupado; }
    por('a', 'A sincronizar…');
    ocupado = (async () => {
      let mudou = false;
      try {
        do {
          repetir = false;
          try { mudou = await umaVolta(c) || mudou; }
          catch (e) { if (e.codigo !== 409) throw e; mudou = await umaVolta(c) || mudou; }  // outro aparelho gravou ao mesmo tempo
        } while (repetir);
        por('ok', 'Sincronizado', mudou);
      } catch (e) { por(e.rede ? 'rede' : 'erro', e.rede ? 'Sem internet' : e.message, mudou); }
    })().finally(() => { ocupado = null; });
    return ocupado;
  }

  let espera;
  const daquiAPouco = () => { clearTimeout(espera); espera = setTimeout(sincronizar, 1200); };
  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  window.Dados = {
    novoId, config, sincronizar, publico,
    estado: () => estado,
    aoMudar: f => ouvintes.push(f),
    async iniciar() {
      bd = await abrir();
      for (const r of await op('readonly', s => s.getAll())) mem.set(r.id, r);
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      addEventListener('online', sincronizar);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) sincronizar(); });
    },
    todas: () => [...mem.values()].filter(r => !r._apagada),
    obter: id => { const r = mem.get(id); return r && !r._apagada ? r : null; },
    async guardar(r) {
      const antes = mem.get(r.id);
      const novo = Object.assign(publico(r), { alterada: new Date().toISOString(), _sha: antes && antes._sha, _sujo: 1 });
      await gravar(novo);
      daquiAPouco();
      return novo;
    },
    async apagar(id) {
      const r = mem.get(id);
      if (!r) return;
      if (config() || r._sha) { await gravar(Object.assign({}, r, { _apagada: 1, _sujo: 1 })); daquiAPouco(); }
      else await tirar(id);
    },
    async ligar(repo, token) {
      const c = { repo, token };
      const info = await gh(c, '');
      if (!info.private) throw new Error('Este repositório é público. Usa um privado, para as receitas ficarem só para vocês.');
      localStorage.setItem(CHAVE, JSON.stringify(c));
      await sincronizar();
      if (estado.tipo === 'erro') throw new Error(estado.txt);
    },
    async desligar() {
      if (ocupado) await ocupado;
      localStorage.removeItem(CHAVE);
      for (const r of [...mem.values()]) {
        if (r._apagada) await tirar(r.id);
        else await gravar(Object.assign({}, r, { _sha: undefined, _sujo: 1 }));
      }
      por('local', 'Só neste aparelho');
    }
  };
})();
