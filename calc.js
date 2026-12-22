// Contas do app. Funções puras, sem tela: dá para testar no Node (node --test).
(function (raiz) {
  'use strict';
  const soma = (l, f) => l.reduce((t, x) => t + (Number(f(x)) || 0), 0);
  const addM = (ym, n) => {
    const [a, m] = ym.split('-').map(Number), t = a * 12 + (m - 1) + n;
    return Math.floor(t / 12) + '-' + String((t % 12) + 1).padStart(2, '0');
  };
  const meses = (ini, fim) => { const r = []; for (let m = ini; m <= fim; m = addM(m, 1)) r.push(m); return r; };
  const ativo = (x, m) => (!x.ini || x.ini <= m) && (!x.fim || x.fim >= m);
  // Contas fixas que valem no mês. Sem primeiro mês, a conta começa junto com o plano.
  const contas = (d, m) => m < d.cfg.inicio ? [] : d.fixos.filter(x => ativo(x, m));
  const pulada = (d, x, m) => !!(x.opcional && d.pulos && d.pulos[m + ':' + x.id]);
  const naFatura = (c, m) => !!c.ini && c.ini <= m && addM(c.ini, (Number(c.n) || 1) - 1) >= m;

  function reaisPorCategoria(d, m) {
    const r = {};
    for (const g of d.gastos) if (g.data.slice(0, 7) === m) r[g.cat] = (r[g.cat] || 0) + g.valor;
    return r;
  }
  // Mês que ainda não fechou usa o limite de cada categoria, ou o gasto real se já passou dele.
  function diaADia(d, m, mesAtual) {
    const real = reaisPorCategoria(d, m), total = soma(Object.values(real), v => v);
    if (m < mesAtual) return total;
    const conhecidas = new Set(d.cats.map(c => c.id));
    return soma(d.cats, c => Math.max(Number(c.lim) || 0, real[c.id] || 0)) +
      soma(Object.keys(real).filter(k => !conhecidas.has(k)), k => real[k]);
  }
  function resumo(d, m, mesAtual) {
    const renda = soma(d.renda.filter(x => ativo(x, m)), x => x.valor);
    const valem = contas(d, m).filter(x => !pulada(d, x, m));
    const fixos = soma(valem, x => x.valor), opcionais = soma(valem.filter(x => x.opcional), x => x.valor);
    const itens = d.cartao.filter(c => naFatura(c, m));
    const fatura = soma(itens, c => c.valor), cartao = soma(itens.filter(c => c.quem !== 'fora'), c => c.valor);
    const terceiro = soma(itens.filter(c => c.quem === 'outro'), c => c.valor);
    const dia = diaADia(d, m, mesAtual);
    const recebido = Number(d.terceiroPagou[m]) || 0;
    const gastos = fixos + cartao + dia;
    const guardar = d.guardei[m] != null ? Number(d.guardei[m]) : Number(d.cfg.guardarMes) || 0;
    const sobra = renda + recebido - gastos;
    return { m, renda, fixos, opcionais, fatura, cartao, terceiro, dia, recebido, gastos, sobra, guardar, livre: sobra - guardar };
  }
  function previsao(d, mesAtual) {
    let ac = 0;
    return meses(d.cfg.inicio, d.cfg.fim).map(m => {
      const r = resumo(d, m, mesAtual);
      ac += r.livre; r.acumulado = ac;
      r.situacao = r.renda === 0 ? 'renda' : r.livre >= 0 ? 'cabe' : ac >= 0 ? 'sobra' : r.sobra >= 0 ? 'apertada' : 'vermelho';
      return r;
    });
  }
  function meta(d, mesAtual) {
    const guardado = soma(Object.values(d.guardei), v => v);
    let t = 0, chega = null; const linha = [];
    for (const m of meses(d.cfg.inicio, d.cfg.fim)) {
      t += d.guardei[m] != null ? Number(d.guardei[m]) : m < mesAtual ? 0 : Number(d.cfg.guardarMes) || 0;
      linha.push({ m, total: t });
      if (!chega && t >= d.cfg.meta) chega = m;
    }
    return { guardado, falta: Math.max(0, d.cfg.meta - guardado), chega, linha };
  }
  function lerValor(s) {
    s = String(s).replace(/[R$\s]/g, '');
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    const n = Number(s);
    return s !== '' && isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null;
  }
  const limpa = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const VAZIAS = new Set(['gastei', 'paguei', 'peguei', 'comprei', 'reais', 'real', 'com', 'para', 'pra', 'por', 'uma', 'hoje', 'ontem', 'foi', 'fui', 'dos', 'das', 'ate']);
  // "gastei 45 no mercado", "moto 11", "uber ufpa ontem"
  function entender(frase, atalhos) {
    const txt = limpa(frase);
    const num = txt.match(/\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?/);
    const valor = num ? lerValor(num[0]) : null;
    const palavras = (num ? txt.replace(num[0], ' ') : txt).split(/[^a-z]+/).filter(p => p && !VAZIAS.has(p));
    let melhor = null, pontos = 0;
    for (const a of atalhos) {
      const nome = limpa(a.nome).split(/[^a-z]+/).filter(p => p.length > 1 && !['da', 'de', 'do', 'com', 'ou', 'no'].includes(p));
      const p = nome.filter(n => palavras.includes(n)).length;
      const nota = p ? p + p / nome.length / 10 : 0;
      if (nota > pontos) { pontos = nota; melhor = a; }
    }
    return { valor: valor != null ? valor : melhor && melhor.preco != null ? melhor.preco : null, atalho: melhor, ontem: /\bontem\b/.test(txt) };
  }
  const api = { addM, meses, ativo, contas, pulada, naFatura, reaisPorCategoria, diaADia, resumo, previsao, meta, lerValor, entender };
  if (typeof module !== 'undefined') module.exports = api; else raiz.Calc = api;
})(this);
