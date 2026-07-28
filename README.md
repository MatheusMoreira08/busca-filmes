# 🎬 Busca Filmes

Aplicação web para pesquisar filmes, séries e documentários utilizando a [OMDb API](https://www.omdbapi.com/).

## ✨ Funcionalidades

- 🔍 **Busca inteligente** com debounce em tempo real
- 🎬 **Grid responsivo** de cards com poster, título, ano e tipo
- 📄 **Modal de detalhes** com sinopse, elenco, diretor e avaliações (IMDb, Rotten Tomatoes, Metacritic)
- ⭐ **Favoritos** salvos no localStorage com aba dedicada
- 🔄 **Paginação** completa dos resultados
- 🌙 **Dark/Light mode** com persistência
- ⚡ **Skeleton loaders** durante carregamento
- 📱 **Design responsivo** (mobile, tablet e desktop)
- 🎨 **Design premium** com glassmorphism, gradientes e micro-animações

## 🛠️ Tecnologias

- HTML5 semântico
- CSS3 (Custom Properties, Grid, Flexbox, Animações)
- JavaScript ES6+ (Vanilla)
- [OMDb API](https://www.omdbapi.com/)

## 🚀 Como usar

1. Clone o repositório:
   ```bash
   git clone https://github.com/MatheusMoreira08/busca-filmes.git
   ```

2. Abra o arquivo `index.html` no navegador.

3. Digite o nome de um filme na barra de busca e explore!

## 🔑 API Key

A aplicação usa uma chave demo (`trilogy`) com limitações. Para uso ilimitado:

1. Obtenha sua chave gratuita em [omdbapi.com/apikey.aspx](https://www.omdbapi.com/apikey.aspx)
2. Substitua no arquivo `app.js`:
   ```js
   API_KEY: 'sua_chave_aqui',
   ```

## 📸 Preview

| Dark Mode | Light Mode |
|-----------|------------|
| Tema escuro premium com glassmorphism | Tema claro minimalista |

## 📄 Licença

Este projeto é open source e está disponível sob a [MIT License](LICENSE).

---

Feito com ❤️ por [Matheus Moreira](https://github.com/MatheusMoreira08)
