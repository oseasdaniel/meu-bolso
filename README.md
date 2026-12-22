# Meu Bolso

App pessoal de finanças para iPhone. Abre em tela cheia, funciona sem internet e guarda os dados só no aparelho.

## Publicar no GitHub Pages

1. Crie um repositório **público** e envie estes arquivos para a branch `main`.
2. Em **Settings > Pages**, escolha **Deploy from a branch**, `main`, pasta `/ (root)`.
3. Depois de alguns minutos, o endereço será `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## Instalar no iPhone

1. Abra o endereço no **Safari**.
2. Toque em **Compartilhar** e em **Adicionar à Tela de Início**.
3. Abra o app **pelo ícone** e vá em **Ajustes > Trazer dados de uma cópia**.

Traga os dados só depois de instalar: o app da tela de início não enxerga o que foi salvo no Safari.

## Cuidados

- O repositório é público: nunca envie para cá o arquivo com seus dados. O `.gitignore` já bloqueia `meus-dados*` e `meu-bolso-*.json`.
- Apagar o app apaga os dados. Salve uma cópia toda semana em **Ajustes**.
- Ao mudar o código, aumente a versão em `sw.js`.

## Arquivos

| Arquivo | Para quê |
|---|---|
| `calc.js` | Contas: previsão do mês, limites, meta e leitura das frases |
| `app.js` | Telas e toques |
| `estilo.css` | Aparência |
| `dados-iniciais.js` | Modelo vazio, sem dados pessoais |
| `sw.js` | Funcionamento sem internet |
| `testes/` | Testes das contas: `node --test testes/*.js` |
