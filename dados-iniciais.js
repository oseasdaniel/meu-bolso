// Dados de exemplo para começar. Os seus valores ficam só no aparelho, nunca neste arquivo.
window.DADOS_INICIAIS = {
  v: 1,
  cfg: { meta: 10000, guardarMes: 0, inicio: null, fim: null, terceiro: 'Outra pessoa', cartao: { fecha: 5, paga: 10 } },
  cats: [
    { id: 'moradia', nome: 'Moradia', lim: null, cor: '#3b6fc4' }, { id: 'casa', nome: 'Contas da casa', lim: null, cor: '#0f7f7a' },
    { id: 'mercado', nome: 'Mercado', lim: null, cor: '#2f7d32' }, { id: 'rua', nome: 'Alimentação fora', lim: null, cor: '#a87708' },
    { id: 'transporte', nome: 'Transporte', lim: null, cor: '#c2570c' }, { id: 'saude', nome: 'Saúde e bem-estar', lim: null, cor: '#b3383c' },
    { id: 'educacao', nome: 'Educação', lim: null, cor: '#6b3fa8' }, { id: 'trabalho', nome: 'Trabalho', lim: null, cor: '#33505e' },
    { id: 'lazer', nome: 'Lazer e assinaturas', lim: null, cor: '#b32d7d' }, { id: 'presentes', nome: 'Roupas e presentes', lim: null, cor: '#8a4b9e' },
    { id: 'outros', nome: 'Outros', lim: null, cor: '#666666' }
  ],
  atalhos: [
    { id: 'a1', nome: 'Uber', preco: null, cat: 'transporte', ic: 'carro' }, { id: 'a2', nome: 'Moto', preco: null, cat: 'transporte', ic: 'moto' },
    { id: 'a3', nome: 'Ônibus', preco: null, cat: 'transporte', ic: 'onibus' }, { id: 'a4', nome: 'Almoço', preco: null, cat: 'rua', ic: 'prato' },
    { id: 'a5', nome: 'Mercado', preco: null, cat: 'mercado', ic: 'carrinho' }, { id: 'a6', nome: 'Farmácia', preco: null, cat: 'saude', ic: 'remedio' },
    { id: 'outro', nome: 'Outro gasto', preco: null, cat: 'outros', ic: 'mais' }
  ],
  renda: [], fixos: [], cartao: [], gastos: [], pagos: {}, terceiroPagou: {}, guardei: {}
};
