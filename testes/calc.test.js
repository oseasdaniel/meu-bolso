const test = require('node:test'), assert = require('node:assert');
const C = require('../calc.js');
const base = () => ({ cfg: { meta: 1000, guardarMes: 100, inicio: '2027-01', fim: '2028-02' },
  cats: [{ id: 't', lim: 50 }, { id: 'x', lim: null }], renda: [{ valor: 500 }], fixos: [{ valor: 100, ini: '2027-02', fim: '2027-02' }],
  cartao: [{ valor: 20, n: 3, ini: '2026-12', quem: 'outro' }], gastos: [], terceiroPagou: {}, guardei: {} });
test('meses atravessam o ano', () => { assert.equal(C.addM('2027-12', 1), '2028-01'); assert.equal(C.addM('2027-01', -1), '2026-12'); assert.equal(C.meses('2027-11', '2028-02').length, 4); });
test('fixo e parcela só contam nos meses deles', () => {
  const d = base(); assert.equal(C.resumo(d, '2027-01', '2027-01').fixos, 0); assert.equal(C.resumo(d, '2027-02', '2027-01').fixos, 100);
  assert.equal(C.resumo(d, '2027-02', '2027-01').cartao, 20); assert.equal(C.resumo(d, '2027-03', '2027-01').cartao, 0); });
test('mês aberto usa o limite, ou o real se passou; mês fechado usa o real', () => {
  const d = base(); d.gastos = [{ data: '2027-01-05', valor: 30, cat: 't' }, { data: '2027-01-06', valor: 7, cat: 'x' }];
  assert.equal(C.diaADia(d, '2027-01', '2027-01'), 57); assert.equal(C.diaADia(d, '2027-01', '2027-02'), 37);
  d.gastos.push({ data: '2027-01-07', valor: 40, cat: 't' }); assert.equal(C.diaADia(d, '2027-01', '2027-01'), 77); });
test('pagamento de terceiro aumenta a sobra, sem mexer nos gastos', () => {
  const d = base(), a = C.resumo(d, '2027-01', '2027-01'); d.terceiroPagou['2027-01'] = 20; const b = C.resumo(d, '2027-01', '2027-01');
  assert.equal(a.gastos, b.gastos); assert.equal(b.sobra - a.sobra, 20); });
test('meta: mês passado sem registro não conta', () => {
  const d = base(); assert.equal(C.meta(d, '2027-01').chega, '2027-10'); assert.equal(C.meta(d, '2027-03').chega, '2027-12'); });
test('valores digitados', () => { assert.equal(C.lerValor('1.200'), 1200); assert.equal(C.lerValor('1.234,56'), 1234.56); assert.equal(C.lerValor('45,5'), 45.5); assert.equal(C.lerValor('2.30'), 2.3); assert.equal(C.lerValor('abc'), null); assert.equal(C.lerValor(''), null); });
test('entende frases', () => {
  const A = [{ nome: 'Uber casa e UFPA', preco: 12 }, { nome: 'Uber casa e Bia', preco: 12 }, { nome: 'Moto', preco: 9 }, { nome: 'Mercado', preco: null }, { nome: 'RU da UFPA', preco: 1 }];
  let r = C.entender('gastei 45 no mercado', A); assert.equal(r.valor, 45); assert.equal(r.atalho.nome, 'Mercado');
  r = C.entender('moto 11 ontem', A); assert.equal(r.valor, 11); assert.ok(r.ontem); assert.equal(r.atalho.nome, 'Moto');
  assert.equal(C.entender('uber da bia', A).atalho.nome, 'Uber casa e Bia'); assert.equal(C.entender('uber para ufpa', A).atalho.nome, 'Uber casa e UFPA');
  assert.equal(C.entender('almocei no ru', A).atalho.nome, 'RU da UFPA'); assert.equal(C.entender('cinema 30', A).atalho, null); });
test('conta sem primeiro mês só vale a partir do começo do plano', () => {
  const d = base(); d.fixos = [{ id: 'a', valor: 30, ini: null, fim: null }];
  assert.equal(C.resumo(d, '2026-12', '2026-12').fixos, 0); assert.equal(C.resumo(d, '2027-01', '2026-12').fixos, 30); assert.equal(C.contas(d, '2026-12').length, 0); });
test('conta opcional pode ser pulada só naquele mês', () => {
  const d = base(); d.fixos = [{ id: 'a', valor: 30 }, { id: 'w', valor: 140, opcional: true }]; d.pulos = { '2027-02:w': true };
  const jan = C.resumo(d, '2027-01', '2027-01'), fev = C.resumo(d, '2027-02', '2027-01');
  assert.equal(jan.fixos, 170); assert.equal(jan.opcionais, 140); assert.equal(fev.fixos, 30); assert.equal(fev.opcionais, 0); assert.equal(fev.livre - jan.livre, 140); });
test('parcela que outra pessoa paga entra na fatura, mas não no gasto', () => {
  const d = base(), a = C.resumo(d, '2027-01', '2027-01'); d.cartao.push({ valor: 40.5, n: 3, ini: '2027-01', quem: 'fora' });
  const b = C.resumo(d, '2027-01', '2027-01'), abr = C.resumo(d, '2027-04', '2027-01');
  assert.equal(b.cartao, a.cartao); assert.equal(b.livre, a.livre); assert.equal(b.terceiro, a.terceiro); assert.equal(Math.round(b.fatura * 100), 6050); assert.equal(abr.fatura, 0); });
