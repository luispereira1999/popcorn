<p align="center">
  <a href="https://luispereiralabs.com/projetos/popcorn.html"><img src="https://luispereiralabs.com/assets/popcorn/page-cover.webp" alt="Capa do projeto Popcorn" width="100%"></a>
</p>

<h1 align="center">Popcorn</h1>

<p align="center">Descobre coisas parecidas com aquilo de que já gostas.</p>

<p align="center">
  <a href="https://luispereiralabs.com/projetos/popcorn/"><img src="https://img.shields.io/badge/Experimentar_a_demo-b31ccf?style=for-the-badge" alt="Experimentar a demo"></a>
  <a href="https://luispereiralabs.com/projetos/popcorn.html"><img src="https://img.shields.io/badge/Ver_no_portfolio-392358?style=for-the-badge" alt="Ver no portfolio"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML-392358?logo=html5&logoColor=03e9f4" alt="HTML">
  <img src="https://img.shields.io/badge/CSS-392358?logo=css&logoColor=03e9f4" alt="CSS">
  <img src="https://img.shields.io/badge/JavaScript-392358?logo=javascript&logoColor=03e9f4" alt="JavaScript">
  <img src="https://img.shields.io/badge/jQuery-392358?logo=jquery&logoColor=03e9f4" alt="jQuery">
  <img src="https://img.shields.io/badge/Cypress-392358?logo=cypress&logoColor=03e9f4" alt="Cypress">
</p>

## Sobre o projeto

Popcorn é uma aplicação web de recomendações, adaptada a qualquer dispositivo. Pesquisas algo de que gostas e recebes sugestões parecidas, em sete categorias: músicas, filmes, séries, livros, autores, jogos e podcasts.

Em 2026, a aplicação foi redesenhada e passou a usar os dados da Wikipédia.

| Ano | 2019, redesenhado em 2026 |
| :-- | :-- |
| **Plataforma** | Web |
| **Contexto** | Projeto universitário de Programação Web 1, TeSP em Desenvolvimento Web e Multimédia, Instituto Politécnico do Cávado e do Ave |
| **Equipa** | Francisca Costa, Lara Ribeiro, Luís Pereira |

## O que faz

- Procura recomendações a partir de um artista, filme, jogo ou outro tema.
- Toca excertos das músicas, com a API do iTunes.
- Guarda os teus favoritos no browser.

## Imagens

<p align="center">
  <img src="https://luispereiralabs.com/assets/popcorn/1.webp" alt="Página inicial" width="32%">
  <img src="https://luispereiralabs.com/assets/popcorn/2.webp" alt="Resultados de uma pesquisa" width="32%">
  <img src="https://luispereiralabs.com/assets/popcorn/3.webp" alt="Lista de favoritos" width="32%">
</p>

<sub>Fotografias: Larry Klein, por Alan Shaffer (CC BY-SA 3.0); Lionel Loueke, por Sheldon (Shelly) Levy (CC BY-SA 2.0); Wayne Shorter, por Chris Hakkens (CC BY 2.0); Robert Glasper, por SSPoffice (CC BY-SA 4.0).</sub>

## Como executar

Não é preciso instalar nada no projeto. Basta um servidor HTTP que mostre a pasta `app`, por exemplo com o [Node.js](https://nodejs.org):

```sh
git clone https://github.com/luispereira1999/popcorn.git
cd popcorn
npx serve app
```

Depois, abre o endereço que aparece na consola.

## Testes

Os testes automáticos usam o [Cypress](https://www.cypress.io) e estão em [`cypress/integration/app.spec.js`](cypress/integration/app.spec.js).

```sh
npm install
npm run cypress:open   # abre a interface do Cypress
npm run cypress:run    # corre tudo na consola e grava um vídeo
```

## Estrutura

```
app/
├── css/              estilos
├── images/           imagens
├── js/
│   ├── main.js       variáveis e eventos
│   ├── functions.js  pesquisa, favoritos e funções auxiliares
│   └── html-*.js     HTML dos cartões, favoritos, leitor e etiquetas
└── index.html
cypress/              testes automáticos
```

## Regras do código

<details>
<summary>Ver as regras de HTML, CSS e JavaScript</summary>

<br>

**Geral**

- O código escreve-se em inglês e os comentários em português.
- Cada ficheiro começa com uma descrição.
- Todas as funcionalidades novas têm testes automáticos.

**HTML**

- Etiquetas e atributos em minúsculas.
- Para identificar elementos, usam-se só classes, e não `id`.
- As secções são separadas por comentários em maiúsculas, como `<!-- CABEÇALHO -->`.

**CSS**

- Classes com `-` entre palavras, como `main-with-sidebar`, a começar pelo nome da secção sempre que possível.
- Propriedades por ordem alfabética.
- Classes organizadas pelas mesmas secções do HTML.

**JavaScript**

- Variáveis em *camel case*.
- Uma variável que guarda um elemento HTML junta o tipo e o que representa, como `div_favorites` ou `h3_title`.

</details>

## Licença

Código disponível com a licença [MIT](LICENSE).
