(() => {
'use strict';
const C = window.Calc, CHAVE = 'meu-bolso-v1';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const R = n => (Number(n) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const hoje = () => iso(new Date());
const ontem = () => { const d = new Date(); d.setDate(d.getDate() - 1); return iso(d); };
const data = s => new Date(s.slice(0, 7) + '-' + (s.slice(8, 10) || '01') + 'T12:00:00');
const nomeMes = (m, curto) => data(m).toLocaleDateString('pt-BR', curto ? { month: 'short', year: '2-digit' } : { month: 'long', year: 'numeric' }).replace(' de ', curto ? '/' : ' de ').replace('.', '');
const nomeDia = s => s === hoje() ? 'Hoje' : s === ontem() ? 'Ontem' : data(s).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });

const T = 'fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"';
const IC = {
  carro: `<path d="M5 28v-8l4-9c.6-1.300 1.500-2 3-2h16c1.500 0 2.400.7 3 2l4 9v8zM5 20h30M9 28v4M31 28v4" ${T}/><circle cx="11" cy="24" r="1.700" fill="currentColor"/><circle cx="29" cy="24" r="1.700" fill="currentColor"/>`,
  moto: `<circle cx="9" cy="27" r="5.500" ${T}/><circle cx="31" cy="27" r="5.500" ${T}/><path d="M9 27l7-9h9l6 9M16 18l5 9H9M25 18l-3-7h5M12 15h7" ${T}/>`,
  onibus: `<rect x="7" y="6" width="26" height="24" rx="4" ${T}/><path d="M7 20h26M20 6v14M12 30v4M28 30v4" ${T}/><circle cx="13" cy="25" r="1.700" fill="currentColor"/><circle cx="27" cy="25" r="1.700" fill="currentColor"/>`,
  prato: `<circle cx="22" cy="20" r="9.500" ${T}/><circle cx="22" cy="20" r="4.500" ${T}/><path d="M5 8v7c0 4 5 4 5 0V8M7.500 8v24M36 32V8" ${T}/>`,
  bandeja: `<path d="M4 29h32M8 29c0-16 24-16 24 0M20 17v-4M17 13h6" ${T}/>`,
  carrinho: `<path d="M4 7h5l4 18h17l4-13H11" ${T}/><circle cx="15" cy="32" r="2.500" ${T}/><circle cx="28" cy="32" r="2.500" ${T}/>`,
  coracao: `<path d="M20 33C6 24 4 17 7 12c3-5 10-5 13 1 3-6 10-6 13-1 3 5 1 12-13 21z" ${T}/>`,
  tesoura: `<circle cx="10" cy="29" r="4.500" ${T}/><circle cx="30" cy="29" r="4.500" ${T}/><path d="M12.500 25L28 6M27.500 25L12 6" ${T}/>`,
  remedio: `<rect x="4" y="13" width="32" height="14" rx="7" transform="rotate(-35 20 20)" ${T}/><path d="M16 14l8 12" ${T}/>`,
  presente: `<path d="M6 17h28v17H6zM4 11h32v6H4zM20 11v23M20 11c-8 0-9-7-5-7 3 0 5 4 5 7 0-3 2-7 5-7 4 0 3 7-5 7" ${T}/>`,
  mais: `<path d="M20 8v24M8 20h24" ${T}/>`, lapis: `<path d="M7 33l2-8L26 8l6 6-17 17zM22 12l6 6" ${T}/>`,
  mes: `<path d="M6 33h28M10 27v-7M20 27V9M30 27V15" ${T} stroke-width="4"/>`, contas: `<path d="M9 5h22v30l-5-3-6 3-6-3-5 3zM15 13h10M15 20h10" ${T}/>`,
  meta: `<circle cx="20" cy="20" r="14" ${T}/><circle cx="20" cy="20" r="7" ${T}/><circle cx="20" cy="20" r="2" fill="currentColor"/>`,
  ajustes: `<path d="M5 12h16M31 12h4M5 28h4M19 28h16" ${T}/><circle cx="26" cy="12" r="4.500" ${T}/><circle cx="14" cy="28" r="4.500" ${T}/>`,
  esq: `<path d="M25 8L13 20l12 12" ${T}/>`, dir: `<path d="M15 8l12 12-12 12" ${T}/>`, ok: `<path d="M8 21l8 8 16-18" ${T} stroke-width="4"/>`, x: `<path d="M10 10l20 20M30 10L10 30" ${T}/>`, envia: `<path d="M20 33V8M9 18L20 7l11 11" ${T} stroke-width="3.500"/>`
};
const ic = (n, s = 26) => `<svg viewBox="0 0 40 40" width="${s}" height="${s}" aria-hidden="true">${IC[n] || IC.mais}</svg>`;

/* ---------- dados ---------- */
const copia = x => JSON.parse(JSON.stringify(x));
let guardaOk = true;
function valida(d) {
  const lista = ['cats', 'atalhos', 'renda', 'fixos', 'cartao', 'gastos'], mapa = ['pagos', 'pulos', 'terceiroPagou', 'guardei'];
  if (!d || typeof d !== 'object' || !d.cfg || lista.some(k => !Array.isArray(d[k]))) return null;
  d = copia(d); mapa.forEach(k => { if (!d[k] || typeof d[k] !== 'object') d[k] = {}; });
  const mes = m => typeof m === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(m) ? m : null, num = v => v === null || v === '' || !isFinite(v) ? null : Number(v);
  ['renda', 'fixos', 'cartao'].forEach(k => d[k].forEach(x => { x.id = String(x.id || novoId()); x.valor = num(x.valor); x.ini = mes(x.ini); if (k !== 'cartao') x.fim = mes(x.fim); }));
  d.gastos = d.gastos.filter(g => /^\d{4}-\d\d-\d\d$/.test(g.data) && num(g.valor) != null).map(g => ({ ...g, id: String(g.id || novoId()), valor: Number(g.valor) }));
  d.atalhos.forEach(a => { a.id = String(a.id || novoId()); a.preco = num(a.preco); });
  d.cats.forEach(c => { c.lim = num(c.lim); if (!/^#[0-9a-f]{6}$/i.test(c.cor)) c.cor = '#666666'; });
  d.cfg.meta = num(d.cfg.meta) || 0; d.cfg.guardarMes = num(d.cfg.guardarMes) || 0;
  d.cfg.inicio = mes(d.cfg.inicio) || hoje().slice(0, 7); d.cfg.fim = mes(d.cfg.fim) || C.addM(d.cfg.inicio, 11);
  if (d.cfg.fim < d.cfg.inicio) d.cfg.fim = d.cfg.inicio;
  if (C.meses(d.cfg.inicio, C.addM(d.cfg.inicio, 119)).indexOf(d.cfg.fim) < 0) d.cfg.fim = C.addM(d.cfg.inicio, 119);
  d.cfg.terceiro = d.cfg.terceiro || 'Outra pessoa'; d.cfg.cartao = Object.assign({ fecha: 5, paga: 10 }, d.cfg.cartao);
  return d;
}
let D = null;
try { D = valida(JSON.parse(localStorage.getItem(CHAVE))); } catch (e) { D = null; }
if (!D) D = valida(window.DADOS_INICIAIS);
function salva() {
  try { localStorage.setItem(CHAVE, JSON.stringify(D)); guardaOk = true; } catch (e) { guardaOk = false; }
  desenha();
}

/* ---------- telas ---------- */
const mesAtual = () => hoje().slice(0, 7);
const prende = m => m < D.cfg.inicio ? D.cfg.inicio : m > D.cfg.fim ? D.cfg.fim : m;
let aba = 'anotar', M = prende(mesAtual());
const cat = id => D.cats.find(c => c.id === id) || { id, nome: 'Outros', cor: '#666666', lim: null };
const iconeDe = g => (D.atalhos.find(a => a.nome === g.nome) || {}).ic || 'mais';
const linhaGasto = g => `<button class="linha" data-a="gasto" data-id="${esc(g.id)}"><span class="bola" style="--c:${cat(g.cat).cor}">${ic(iconeDe(g), 22)}</span><span class="t"><b>${esc(g.nome)}</b><small>${esc(cat(g.cat).nome)}</small></span><span class="v">${R(g.valor)}</span></button>`;
const topoMes = titulo => {
  const min = mesAtual() < D.cfg.inicio ? mesAtual() : D.cfg.inicio;
  return `<div class="barra"><h1>${titulo}</h1><button class="redondo" data-a="ajustes" aria-label="Ajustes">${ic('ajustes')}</button></div><div class="mes"><button class="redondo" data-a="mes" data-n="-1" aria-label="Mês anterior" ${M <= min ? 'disabled' : ''}>${ic('esq')}</button><b>${nomeMes(M)}</b><button class="redondo" data-a="mes" data-n="1" aria-label="Próximo mês" ${M >= D.cfg.fim ? 'disabled' : ''}>${ic('dir')}</button></div>`;
};
const SIT = { cabe: 'Cabe a meta', sobra: 'Usa a sobra', apertada: 'Meta apertada', vermelho: 'No vermelho', renda: 'Falta a renda' };

const telas = {
  anotar() {
    const h = hoje(), total = D.gastos.filter(g => g.data === h).reduce((t, g) => t + g.valor, 0);
    const recentes = [...D.gastos].map((g, i) => [g, i]).sort((a, b) => b[0].data.localeCompare(a[0].data) || b[1] - a[1]).slice(0, 30).map(x => x[0]);
    const dias = [...new Set(recentes.map(g => g.data))];
    $('#topo').innerHTML = `<div class="barra"><h1>Anotar gasto</h1><button class="redondo" data-a="ajustes" aria-label="Ajustes">${ic('ajustes')}</button></div>
      <form class="dizer" data-f="dizer"><input id="frase" name="frase" aria-label="Escreva ou dite o gasto" placeholder="gastei 45 no mercado" autocomplete="off" enterkeyhint="done"><button aria-label="Salvar gasto">${ic('envia')}</button></form>`;
    const novo = !window.TESTE && !D.renda.length && !D.fixos.length && !D.gastos.length;
    return `${novo ? '<section class="cartao"><h2>Traga seus dados</h2><p>Copie o texto na conversa com o Claude, volte aqui e toque no botão. Se o aparelho perguntar, toque em Colar.</p><button class="bt" data-a="colar">Colar meus dados</button><button class="bt leve" data-a="importar">Usar o arquivo</button></section>' : ''}<div class="cab"><h2>Toque para salvar</h2><span>Hoje: ${R(total)}</span></div>
      <div class="grade">${D.atalhos.map(a => `<button class="atalho" style="--c:${cat(a.cat).cor}" data-a="atalho" data-id="${esc(a.id)}">${ic(a.ic, 34)}<b>${esc(a.nome)}</b><span>${a.preco != null ? R(a.preco) : 'Digitar'}</span></button>`).join('')}</div>
      ${dias.length ? dias.map(d => `<section class="cartao"><div class="cab"><h2>${nomeDia(d)}</h2><span>${R(D.gastos.filter(g => g.data === d).reduce((t, g) => t + g.valor, 0))}</span></div><div class="lista">${recentes.filter(g => g.data === d).map(linhaGasto).join('')}</div></section>`).join('') : '<p class="vazio">Nenhum gasto anotado ainda.</p>'}`;
  },
  mes() {
    if (M < D.cfg.inicio) {
      const l = D.gastos.filter(g => g.data.slice(0, 7) === M).sort((a, b) => b.data.localeCompare(a.data));
      $('#topo').innerHTML = topoMes('Seu mês') + `<p class="sub">Gastos anotados</p><div class="grande">${R(l.reduce((t, g) => t + g.valor, 0))}</div>`;
      return `<section class="cartao"><h2>Mês fora do plano</h2><p>Seu plano começa em ${nomeMes(D.cfg.inicio)}. Aqui aparece só o que você anotar.</p>${l.length ? `<div class="lista">${l.map(linhaGasto).join('')}</div>` : ''}</section>`;
    }
    const real = C.reaisPorCategoria(D, M), dentro = M >= D.cfg.inicio, p = C.previsao(D, mesAtual()).find(x => x.m === M);
    const comLim = D.cats.filter(c => c.lim || real[c.id]), limite = D.cats.reduce((t, c) => t + (c.lim || 0), 0), gasto = Object.values(real).reduce((t, v) => t + v, 0);
    $('#topo').innerHTML = topoMes('Seu mês') + `<p class="sub">${gasto > limite && limite ? 'Passou do limite do dia a dia em' : 'Ainda pode gastar no dia a dia'}</p><div class="grande">${R(Math.abs(limite - gasto))}</div>`;
    const lin = (t, v, k = '') => `<div class="${k}"><span>${t}</span><span class="v ${v < 0 && /^Sobra/.test(t) ? 'neg' : ''}">${R(v)}</span></div>`;
    return `<section class="cartao"><h2>Limites do mês</h2>${comLim.length ? comLim.map(c => { const g = real[c.id] || 0, l = c.lim || 0, pas = l && g > l; return `<div class="lim ${pas ? 'passou' : ''}" style="--c:${pas ? '#a8322f' : c.cor}"><div class="cab"><b>${esc(c.nome)}</b><span class="v">${R(g)}</span></div>${l ? `<div class="trilho"><i style="width:${Math.min(100, g / l * 100)}%"></i></div><small>${pas ? 'Passou ' + R(g - l) : 'Restam ' + R(l - g)} de ${R(l)}</small>` : ''}</div>`; }).join('') : '<p class="vazio">Defina limites em Ajustes.</p>'}</section>
      ${dentro && p ? `<section class="cartao"><div class="cab"><h2>Previsão</h2><span class="selo ${p.situacao}">${SIT[p.situacao]}</span></div><div class="conta">${lin('Entra', p.renda)}${p.recebido ? lin(esc(D.cfg.terceiro) + ' pagou', p.recebido) : ''}${lin('Contas obrigatórias', p.opcionais - p.fixos)}${p.opcionais ? lin('Contas opcionais', -p.opcionais) : ''}${lin('Cartão', -p.cartao)}${lin('Dia a dia', -p.dia)}${lin('Guardar para a meta', -p.guardar)}${lin('Sobra no mês', p.livre, 'tot')}${lin('Sobra acumulada', p.acumulado)}</div></section>` : `<p class="vazio">A previsão começa em ${nomeMes(D.cfg.inicio)}.</p>`}`;
  },
  contas() {
    if (M < D.cfg.inicio) {
      $('#topo').innerHTML = topoMes('Contas') + `<p class="sub">Nada para pagar aqui</p>`;
      return `<section class="cartao"><h2>Mês fora do plano</h2><p>Suas contas começam em ${nomeMes(D.cfg.inicio)}.</p><button class="bt leve" data-a="inicio">Ver ${nomeMes(D.cfg.inicio)}</button></section>`;
    }
    const r = C.resumo(D, M, mesAtual()), pago = id => !!D.pagos[M + ':' + id];
    const fx = C.contas(D, M).map(x => ({ id: x.id, nome: x.nome, valor: x.valor, dia: x.dia, opcional: !!x.opcional, pulada: C.pulada(D, x, M) })), compras = D.cartao.filter(c => C.naFatura(c, M));
    if (compras.length) fx.push({ id: 'cartao', nome: 'Cartão', valor: r.cartao, dia: D.cfg.cartao.paga, nota: r.fatura - r.cartao > 0.004 ? 'Fatura inteira: ' + R(r.fatura) : '' });
    fx.sort((a, b) => (a.dia || 99) - (b.dia || 99));
    const soma = l => l.filter(x => !pago(x.id) && !x.pulada).reduce((t, x) => t + (x.valor || 0), 0);
    const obr = fx.filter(x => !x.opcional), opc = fx.filter(x => x.opcional), rest = r.terceiro - r.recebido;
    $('#topo').innerHTML = topoMes('Contas') + `<p class="sub">Falta pagar${opc.length ? ', sem os opcionais' : ''}</p><div class="grande">${R(soma(obr))}</div>`;
    const conta = x => { const p = pago(x.id); return `<div class="linha ${x.pulada ? 'pulada' : p ? 'pago' : ''}"><button class="miolo" ${x.pulada ? 'disabled' : ''} data-a="pagar" data-id="${esc(x.id)}" aria-pressed="${p}"><span class="caixa">${ic('ok', 18)}</span><span class="t"><b>${esc(x.nome)}</b><small>${x.pulada ? 'Pulado' : x.dia ? 'Dia ' + esc(x.dia) : 'Sem dia definido'}${x.nota ? '<br>' + esc(x.nota) : ''}</small></span><span class="v">${x.valor == null ? 'Sem valor' : R(x.valor)}</span></button>${x.opcional && !p ? `<button class="mini" data-a="pular" data-id="${esc(x.id)}" aria-label="${x.pulada ? 'Voltar' : 'Pular'} ${esc(x.nome)}">${x.pulada ? 'Voltar' : 'Pular'}</button>` : ''}</div>`; };
    return `<section class="cartao"><div class="cab"><h2>Obrigatórias</h2><span>Toque para marcar</span></div><div class="lista">${obr.map(conta).join('') || '<p class="vazio">Nenhuma conta neste mês.</p>'}</div></section>
      ${opc.length ? `<section class="cartao"><div class="cab"><h2>Opcionais</h2><span>Faltam ${R(soma(opc))}</span></div><div class="lista">${opc.map(conta).join('')}</div></section>` : ''}
      ${compras.length ? `<section class="cartao"><div class="cab"><h2>Na fatura</h2><span>Fecha dia ${esc(D.cfg.cartao.fecha)}</span></div><div class="lista">${compras.map(c => { const k = C.meses(c.ini, M).length; return `<button class="linha" data-a="item" data-l="cartao" data-id="${esc(c.id)}"><span class="t"><b>${esc(c.nome)}</b><small>${c.n > 1 ? `Parcela ${k} de ${c.n}` : 'Parcela única'}${c.quem === 'outro' ? ', ' + esc(D.cfg.terceiro) : c.quem === 'fora' ? '<br>Outra pessoa paga' : ''}</small></span><span class="v ${c.quem === 'fora' ? 'fora' : ''}">${R(c.valor)}</span></button>`; }).join('')}</div></section>` : ''}
      ${r.terceiro || r.recebido ? `<section class="cartao"><div class="cab"><h2>${esc(D.cfg.terceiro)}: parte na fatura</h2><span class="v">${R(r.terceiro)}</span></div><p>Pagou ${R(r.recebido)}. ${rest > 0 ? 'Faltam ' + R(rest) + '.' : 'Tudo certo neste mês.'}</p><button class="bt leve" data-a="terceiro">Anotar pagamento</button></section>` : ''}`;
  },
  meta() {
    const x = C.meta(D, mesAtual()), pct = D.cfg.meta ? Math.min(1, x.guardado / D.cfg.meta) : 0, c = 2 * Math.PI * 84;
    $('#topo').innerHTML = `<div class="barra"><h1>Meta de ${R(D.cfg.meta).replace(',00', '')}</h1><button class="redondo" data-a="ajustes" aria-label="Ajustes">${ic('ajustes')}</button></div><p class="sub">${x.falta === 0 && D.cfg.meta ? 'Meta batida' : x.chega ? 'Nesse ritmo, você chega em ' + nomeMes(x.chega) : 'Nesse ritmo, não chega até ' + nomeMes(D.cfg.fim)}</p>`;
    const reg = Object.keys(D.guardei).sort().reverse(), max = Math.max(D.cfg.meta, ...x.linha.map(l => l.total), 1), W = 320, H = 130, n = Math.max(1, x.linha.length - 1);
    const px = i => 8 + i * (W - 16) / n, py = v => H - 6 - v / max * (H - 22);
    return `<section class="cartao"><div class="anel"><svg viewBox="0 0 200 200" width="210" height="210" role="img" aria-label="${Math.round(pct * 100)}% da meta"><circle cx="100" cy="100" r="84" fill="none" stroke="#dde8da" stroke-width="18"/><circle cx="100" cy="100" r="84" fill="none" stroke="#35701f" stroke-width="18" stroke-linecap="round" stroke-dasharray="${pct * c} ${c}" transform="rotate(-90 100 100)" ${pct ? '' : 'opacity="0"'}/></svg><div><b>${R(x.guardado)}</b><span>faltam ${R(x.falta)}</span></div></div><button class="bt" data-a="guardar">Guardei este mês</button></section>
      <section class="cartao"><div class="cab"><h2>Plano</h2><span>${R(D.cfg.guardarMes)} por mês</span></div><svg viewBox="0 0 ${W} ${H + 18}" width="100%" role="img" aria-label="Total planejado mês a mês"><path d="M8 ${py(D.cfg.meta)}H${W - 8}" stroke="#a87708" stroke-width="2"/><text x="8" y="${py(D.cfg.meta) - 6}" font-size="12" fill="#6d4c00">Meta</text><path d="${x.linha.map((l, i) => (i ? 'L' : 'M') + px(i).toFixed(1) + ' ' + py(l.total).toFixed(1)).join('')}" fill="none" stroke="#35701f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><text x="8" y="${H + 14}" font-size="12" fill="#56654f">${nomeMes(D.cfg.inicio, 1)}</text><text x="${W - 8}" y="${H + 14}" font-size="12" text-anchor="end" fill="#56654f">${nomeMes(D.cfg.fim, 1)}: ${R(x.linha.length ? x.linha[x.linha.length - 1].total : 0)}</text></svg></section>
      <section class="cartao"><h2>O que você guardou</h2><div class="lista">${reg.map(m => `<button class="linha" data-a="guardar" data-m="${m}"><span class="t"><b>${nomeMes(m)}</b></span><span class="v">${R(D.guardei[m])}</span></button>`).join('') || '<p class="vazio">Nada guardado ainda. O primeiro passo é este mês.</p>'}</div></section>`;
  },
  ajustes() {
    $('#topo').innerHTML = `<div class="barra"><h1>Ajustes</h1><button class="redondo" data-a="aba" data-t="anotar" aria-label="Fechar ajustes">${ic('x')}</button></div>`;
    const sec = (t, l, f, novo) => `<section class="cartao"><h2>${t}</h2><div class="lista">${D[l].map(x => `<button class="linha" data-a="item" data-l="${l}" data-id="${esc(x.id)}"><span class="t"><b>${esc(x.nome)}</b></span><span class="v">${f(x)}</span></button>`).join('')}</div>${novo ? `<button class="bt leve" data-a="item" data-l="${l}">${novo}</button>` : ''}</section>`;
    return `${guardaOk ? '' : '<p class="erro">Este navegador não está guardando os dados. Faça uma cópia antes de fechar.</p>'}
      ${window.TESTE ? '<section class="cartao"><h2>Versão de teste</h2><p>Use para conhecer o app. O que você anotar aqui pode sumir; o app instalado guarda de verdade.</p></section>' : '<section class="cartao"><h2>Cópia de segurança</h2><p>Seus dados ficam só neste aparelho. Faça uma cópia toda semana.</p><button class="bt" data-a="exportar">Salvar cópia</button><button class="bt leve" data-a="colar">Colar dados copiados</button><button class="bt leve" data-a="importar">Trazer dados de uma cópia</button></section>'}
      <section class="cartao"><h2>Plano</h2><button class="linha" data-a="plano"><span class="t"><b>Meta e período</b><small>${nomeMes(D.cfg.inicio, 1)} a ${nomeMes(D.cfg.fim, 1)}</small></span><span class="v">${R(D.cfg.meta)}</span></button></section>
      ${sec('Atalhos', 'atalhos', a => a.preco != null ? R(a.preco) : 'Digitar', 'Novo atalho')}
      ${sec('Limites por categoria', 'cats', c => c.lim ? R(c.lim) : 'Sem limite')}
      ${sec('Renda', 'renda', x => R(x.valor), 'Nova renda')}
      ${sec('Contas fixas', 'fixos', x => (x.opcional ? 'Opcional, ' : '') + (x.valor == null ? 'sem valor' : R(x.valor)), 'Nova conta')}
      ${sec('Compras parceladas', 'cartao', x => `${x.n} x ${R(x.valor)}`, 'Nova compra')}`;
  }
};
const ABAS = [['anotar', 'Anotar', 'mais'], ['mes', 'Mês', 'mes'], ['contas', 'Contas', 'contas'], ['meta', 'Meta', 'meta']];
function desenha() {
  $('#tela').innerHTML = telas[aba]();
  $('#abas').innerHTML = ABAS.map(([k, n, i]) => `<button data-a="aba" data-t="${k}" ${k === aba ? 'aria-current="page"' : ''}>${ic(i, 26)}${n}</button>`).join('');
}

/* ---------- aviso e folha ---------- */
let relogio, acaoAviso = {};
function avisa(txt, acoes = {}) {
  acaoAviso = acoes; clearTimeout(relogio);
  $('#aviso').innerHTML = `<span>${esc(txt)}</span>` + Object.keys(acoes).map(k => `<button data-a="aviso" data-k="${esc(k)}">${esc(k)}</button>`).join('');
  $('#aviso').classList.add('on'); relogio = setTimeout(() => $('#aviso').classList.remove('on'), Object.keys(acoes).length ? 6000 : 3000);
}
let aoSalvar = null, aoApagar = null;
function folha(titulo, corpo, salvar, apagar, rotulo = 'Salvar') {
  aoSalvar = salvar; aoApagar = apagar;
  $('#folha').innerHTML = `<form data-f="folha" novalidate><div class="barra"><h2>${esc(titulo)}</h2><button type="button" class="redondo" data-a="fechar" aria-label="Fechar">${ic('x')}</button></div>${corpo}<p class="erro" id="falha" role="alert" hidden></p><button class="bt">${rotulo}</button>${apagar ? '<button type="button" class="bt perigo" data-a="apagar">Apagar</button>' : ''}</form>`;
  if (!$('#folha').open) $('#folha').showModal();
}
const fecha = () => $('#folha').close();
const falha = t => { const f = $('#falha'); f.textContent = t; f.hidden = false; return false; };
const num = v => v == null ? '' : String(v).replace('.', ',');
const campo = (rot, nome, valor, extra = '') => `<label>${rot}<input name="${nome}" id="c-${nome}" value="${esc(valor)}" autocomplete="off" ${extra}></label>`;
const dinheiro = (rot, nome, v, grande) => campo(rot, nome, num(v), `inputmode="decimal" placeholder="0,00" ${grande ? 'class="din"' : ''}`);
const escolhe = (rot, nome, ops, v) => `<label>${rot}<select name="${nome}" id="c-${nome}">${ops.map(([k, t]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
const opCats = () => D.cats.map(c => [c.id, c.nome]);

function anota(g, frase) {
  g = { id: novoId(), data: hoje(), ...g }; D.gastos.push(g); salva();
  avisa(`${g.nome}: ${R(g.valor)}${frase ? ', ' + nomeDia(g.data).toLowerCase() : ''}`, { Mudar: () => editaGasto(g), Desfazer: () => { D.gastos = D.gastos.filter(x => x.id !== g.id); salva(); avisa('Gasto desfeito'); } });
}
function editaGasto(g, novo) {
  folha(novo ? g.nome : 'Mudar gasto', dinheiro('Valor', 'valor', g.valor, true) + campo('O que foi', 'nome', g.nome) + `<div class="dois">${campo('Data', 'data', g.data || hoje(), 'type="date"')}${escolhe('Categoria', 'cat', opCats(), g.cat)}</div>`, f => {
    const v = C.lerValor(f.valor); if (!v) return falha('Digite um valor, como 12,50.');
    if (!/^\d{4}-\d\d-\d\d$/.test(f.data)) return falha('Escolha a data.');
    const dados = { nome: f.nome.trim() || 'Gasto', valor: v, data: f.data, cat: f.cat };
    if (novo) anota(dados); else { Object.assign(D.gastos.find(x => x.id === g.id) || {}, dados); salva(); avisa('Gasto atualizado'); }
  }, novo ? null : () => { const i = D.gastos.findIndex(x => x.id === g.id), t = D.gastos[i]; D.gastos.splice(i, 1); salva(); avisa('Gasto apagado', { Desfazer: () => { D.gastos.splice(i, 0, t); salva(); } }); });
  const v = $('#c-valor'); v.focus(); v.select();
}
const FORM = {
  atalhos: ['atalho', x => campo('Nome', 'nome', x.nome) + dinheiro('Preço comum (vazio = digitar na hora)', 'preco', x.preco) + escolhe('Categoria', 'cat', opCats(), x.cat || 'outros') + escolhe('Desenho', 'ic', [['carro', 'Carro'], ['moto', 'Moto'], ['onibus', 'Ônibus'], ['prato', 'Prato'], ['bandeja', 'Bandeja'], ['carrinho', 'Carrinho'], ['coracao', 'Coração'], ['tesoura', 'Tesoura'], ['remedio', 'Remédio'], ['presente', 'Presente'], ['mais', 'Mais']], x.ic || 'mais'), ['preco']],
  cats: ['limite', x => dinheiro('Limite por mês (vazio = sem limite)', 'lim', x.lim, true), ['lim']],
  renda: ['renda', x => campo('De onde vem', 'nome', x.nome) + dinheiro('Valor', 'valor', x.valor, true) + `<div class="dois">${campo('Primeiro mês', 'ini', x.ini, 'type="month"')}${campo('Último mês', 'fim', x.fim, 'type="month"')}</div>`, ['valor'], ['valor']],
  fixos: ['conta', x => campo('Conta', 'nome', x.nome) + dinheiro('Valor', 'valor', x.valor, true) + `<div class="dois">${campo('Vence dia', 'dia', x.dia, 'inputmode="numeric"')}${escolhe('Categoria', 'cat', opCats(), x.cat || 'outros')}</div>${escolhe('Tipo', 'opcional', [['nao', 'Obrigatória'], ['sim', 'Opcional, posso pular']], x.opcional ? 'sim' : 'nao')}<div class="dois">${campo('Primeiro mês', 'ini', x.ini, 'type="month"')}${campo('Último mês', 'fim', x.fim, 'type="month"')}</div>`, ['valor']],
  cartao: ['compra', x => campo('Compra', 'nome', x.nome) + dinheiro('Valor da parcela', 'valor', x.valor, true) + `<div class="dois">${campo('Parcelas', 'n', x.n || 1, 'inputmode="numeric"')}${campo('Primeira fatura', 'ini', x.ini || M, 'type="month"')}</div>` + escolhe('De quem é', 'quem', [['eu', 'Minha'], ['outro', D.cfg.terceiro], ['fora', 'Outra pessoa paga, não é gasto meu']], x.quem || 'eu'), ['valor'], ['valor', 'ini']]
};
function editaItem(l, id) {
  const [rot, corpo, valores, exige = []] = FORM[l], x = D[l].find(i => i.id === id) || {}, novo = !id;
  folha(novo ? (l === 'atalhos' ? 'Novo ' : 'Nova ') + rot : x.nome, corpo(x), f => {
    const r = { ...x };
    for (const k in f) {
      let v = f[k].trim();
      if (valores.includes(k)) { if (v === '') v = null; else { v = C.lerValor(v); if (v == null) return falha('Confira o valor, como 12,50.'); } }
      else if (k === 'dia' || k === 'n') { if (v === '') v = k === 'n' ? 1 : null; else { v = Number(v); if (!Number.isInteger(v) || v < 1 || v > (k === 'dia' ? 31 : 120)) return falha(k === 'dia' ? 'O dia vai de 1 a 31.' : 'Confira o número de parcelas.'); } }
      else if (k === 'ini' || k === 'fim') v = v || null;
      else if (k === 'opcional') v = v === 'sim';
      r[k] = v;
    }
    if ('nome' in f && !r.nome) return falha('Escreva um nome.');
    if (exige.some(k => r[k] == null)) return falha('Preencha o valor' + (exige.includes('ini') ? ' e a primeira fatura.' : '.'));
    if (r.ini && r.fim && r.fim < r.ini) return falha('O último mês vem antes do primeiro.');
    if (novo) { r.id = novoId(); const o = l === 'atalhos' ? D[l].findIndex(a => a.id === 'outro') : -1; D[l].splice(o < 0 ? D[l].length : o, 0, r); } else Object.assign(x, r);
    salva(); avisa('Salvo');
  }, novo || l === 'cats' || id === 'outro' ? null : () => { const i = D[l].indexOf(x); D[l].splice(i, 1); salva(); avisa(x.nome + ' apagado', { Desfazer: () => { D[l].splice(i, 0, x); salva(); } }); });
}
function guardar(m) {
  m = m || (aba === 'meta' ? prende(mesAtual()) : M);
  const ops = C.meses(D.cfg.inicio, D.cfg.fim).map(k => [k, nomeMes(k)]);
  folha('Quanto você guardou?', dinheiro('Valor', 'valor', D.guardei[m] != null ? D.guardei[m] : D.cfg.guardarMes, true) + escolhe('Mês', 'm', ops, m), f => {
    const v = C.lerValor(f.valor); if (v == null) return falha('Digite um valor, como 1200.');
    if (v === 0) delete D.guardei[f.m]; else D.guardei[f.m] = v;
    salva(); avisa(v ? `${R(v)} guardados em ${nomeMes(f.m)}` : 'Registro apagado');
  });
}
async function exportar() {
  const nome = `meu-bolso-${hoje()}.json`, txt = JSON.stringify(D, null, 1), arq = new File([txt], nome, { type: 'application/json' });
  try { if (navigator.canShare && navigator.canShare({ files: [arq] })) { await navigator.share({ files: [arq] }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(arq); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); avisa('Cópia gerada');
}
// Aceita o texto mesmo com sobras em volta (aspas curvas, marcas de código, espaços).
function leCopia(t) {
  t = String(t || '').replace(/[\u201c\u201d]/g, '"'); const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a < 0 || b < a) return null;
  try { const d = JSON.parse(t.slice(a, b + 1)); return d.ajuste ? ajusta(d) : valida(d); } catch (e) { return null; }
}
// Um ajuste troca só os itens citados (pelo id) e mantém gastos, pagos e o que foi guardado.
function ajusta(aj) {
  const d = copia(D); let n = 0;
  for (const l of ['cats', 'atalhos', 'renda', 'fixos', 'cartao']) for (const x of aj[l] || []) {
    const i = d[l].findIndex(y => y.id === x.id);
    if (i >= 0 && x.apagar) d[l].splice(i, 1); else if (i >= 0) Object.assign(d[l][i], x); else if (x.nome) d[l].push(x); else continue;
    n++;
  }
  if (aj.cfg && typeof aj.cfg === 'object') { Object.assign(d.cfg, aj.cfg); n++; }
  return n ? valida(d) : null;
}
function carrega(d) {
  const antes = D; D = d; M = prende(mesAtual()); aba = 'anotar'; salva(); if ($('#folha').open) fecha(); scrollTo(0, 0);
  avisa('Dados carregados', { Desfazer: () => { D = antes; salva(); } });
}
async function colar() {
  let t = '';
  try { t = await navigator.clipboard.readText(); } catch (e) { importar(); falha('Não consegui colar sozinho. Toque no campo do texto, segure e escolha Colar.'); return; }
  const d = leCopia(t); if (d) return carrega(d);
  importar(); falha(t.trim() ? 'O texto copiado não é a cópia dos seus dados, ou veio cortado. Copie de novo na conversa.' : 'Nada copiado ainda. Copie o texto na conversa e volte aqui.');
}
function importar() {
  folha('Trazer dados', `<p>Isso troca tudo o que está no app agora.</p><label>Arquivo da cópia<input type="file" id="arq" accept=".json,application/json,text/plain" style="padding:11px"></label><label>Ou cole o texto da cópia<textarea name="txt" id="c-txt"></textarea></label>`, f => {
    const a = $('#arq').files[0];
    const usa = t => { const d = leCopia(t); if (!d) return falha('Isso não é uma cópia do Meu Bolso, ou veio cortado.'); carrega(d); return false; };
    if (a) { a.text().then(usa, () => falha('Não consegui abrir o arquivo.')); return false; }
    if (!f.txt.trim()) return falha('Escolha o arquivo ou cole o texto.');
    return usa(f.txt);
  }, null, 'Trazer dados');
}
function plano() {
  const c = D.cfg;
  folha('Meta e período', dinheiro('Meta', 'meta', c.meta, true) + dinheiro('Guardar por mês', 'g', c.guardarMes) + `<div class="dois">${campo('Começa em', 'ini', c.inicio, 'type="month"')}${campo('Termina em', 'fim', c.fim, 'type="month"')}</div><div class="dois">${campo('Fatura fecha dia', 'fecha', c.cartao.fecha, 'inputmode="numeric"')}${campo('Pago o cartão dia', 'paga', c.cartao.paga, 'inputmode="numeric"')}</div>${campo('Quem divide o cartão', 'terc', c.terceiro)}`, f => {
    const m = C.lerValor(f.meta), g = C.lerValor(f.g || '0'); if (m == null || g == null) return falha('Confira os valores.');
    if (!f.ini || !f.fim || f.fim < f.ini) return falha('Confira o período.');
    Object.assign(D.cfg, { meta: m, guardarMes: g, inicio: f.ini, fim: f.fim, terceiro: f.terc.trim() || 'Outra pessoa', cartao: { fecha: Number(f.fecha) || 5, paga: Number(f.paga) || 10 } });
    D = valida(D); M = prende(M); salva(); avisa('Plano salvo');
  });
}

/* ---------- toques ---------- */
const acoes = {
  aba: b => { aba = b.dataset.t; $('#aviso').classList.remove('on'); desenha(); scrollTo(0, 0); }, ajustes: () => { aba = 'ajustes'; desenha(); scrollTo(0, 0); },
  mes: b => { M = C.addM(M, Number(b.dataset.n)); desenha(); },
  atalho: b => { const a = D.atalhos.find(x => x.id === b.dataset.id); if (a.preco != null) anota({ nome: a.nome, valor: a.preco, cat: a.cat }); else editaGasto({ nome: a.nome, cat: a.cat }, true); },
  gasto: b => editaGasto(D.gastos.find(g => g.id === b.dataset.id)), item: b => editaItem(b.dataset.l, b.dataset.id),
  pagar: b => { const k = M + ':' + b.dataset.id; if (D.pagos[k]) delete D.pagos[k]; else D.pagos[k] = true; salva(); },
  pular: b => { const k = M + ':' + b.dataset.id; if (D.pulos[k]) delete D.pulos[k]; else D.pulos[k] = true; salva(); },
  inicio: () => { M = D.cfg.inicio; desenha(); scrollTo(0, 0); },
  terceiro: () => { const m = M; folha(`${D.cfg.terceiro} pagou quanto?`, dinheiro(`Total pago em ${nomeMes(m)}`, 'valor', D.terceiroPagou[m], true), f => { const v = C.lerValor(f.valor || '0'); if (v == null) return falha('Digite um valor, como 300.'); if (v) D.terceiroPagou[m] = v; else delete D.terceiroPagou[m]; salva(); avisa('Pagamento anotado'); }); },
  guardar: b => guardar(b.dataset.m), exportar, importar, colar, plano, fechar: fecha,
  apagar: () => { const f = aoApagar; fecha(); f && f(); }, aviso: b => { const f = acaoAviso[b.dataset.k]; $('#aviso').classList.remove('on'); f && f(); }
};
document.addEventListener('click', e => {
  if (e.target === $('#folha')) return fecha();
  const b = e.target.closest('[data-a]'); if (b && acoes[b.dataset.a]) acoes[b.dataset.a](b);
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = Object.fromEntries([...new FormData(e.target)].filter(([, v]) => typeof v === 'string'));
  if (e.target.dataset.f === 'folha') { if (aoSalvar(f) !== false) fecha(); return; }
  const frase = f.frase.trim(); if (!frase) return; $('#frase').blur();
  const r = C.entender(frase, D.atalhos), a = r.atalho, dia = r.ontem ? ontem() : hoje();
  const limpo = frase.replace(/r?\$?\s*\d[\d.,]*/i, '').replace(/^\s*(gastei|paguei|comprei)\b/i, '').replace(/\breais\b/i, '').replace(/^\s*(no|na|em|com|de)\s+/i, '').replace(/\s+/g, ' ').trim();
  const g = { nome: a ? a.nome : (limpo.charAt(0).toUpperCase() + limpo.slice(1)) || 'Outro gasto', cat: a ? a.cat : 'outros', data: dia };
  if (r.valor) anota({ ...g, valor: r.valor }, true); else editaGasto(g, true);
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('#folha').open && document.activeElement !== $('#frase')) desenha(); });
desenha();
try { navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {}); } catch (e) { /* opcional */ }
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost') && !window.SEM_OFFLINE) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
