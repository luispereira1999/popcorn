// este ficheiro serve para declarar variáveis globais e
// manipular os eventos que surgem durante o funcionamento do site

let imageIndex = 0;
let slideshowId = 0;

let searchContentType = "music";
let searchResultType = "music";
let resultsPerPage = 12;
let maximumOfResults = 20;

// título do artigo para o qual se procuram recomendações
let currentArticle = "";
// número da pesquisa atual, para ignorar respostas de pesquisas anteriores
let currentSearch = 0;

// modelo da Wikipédia que identifica os artigos de cada categoria
let wikipediaTemplates = {
   music: "Infobox musical artist",
   movie: "Infobox film",
   show: "Infobox television",
   book: "Infobox book",
   author: "Infobox writer",
   game: "Infobox video game",
   podcast: "Infobox podcast"
};

let categoryNames = {
   music: "Músicas",
   movie: "Filmes",
   show: "Séries",
   book: "Livros",
   author: "Autores",
   game: "Jogos",
   podcast: "Podcasts"
};

let categoryIcons = {
   music: "fa-music",
   movie: "fa-film",
   show: "fa-tv",
   book: "fa-book",
   author: "fa-pen-nib",
   game: "fa-gamepad",
   podcast: "fa-podcast"
};

let favorites = [];


$(window).ready(function() {
   // iniciar slideshow ao carregar a página
   showSlideshow();

   // mostrar os favoritos guardados no browser
   favorites = loadFavorites();
   favorites.forEach(createHtmlFavorite);
   updateFavoritesOnPage();


   // submeter a pesquisa principal
   $(".search-form").submit(function(e) {
      e.preventDefault();

      let textToSearch = $(".search-text").val().trim();
      if (textToSearch == "") {
         $(".search-error").text("Escreve o nome de algo de que já gostas.");
         $(".search-text").focus();
         return;
      }

      searchContentType = $(".search-content").val();
      searchFromText(textToSearch);
   });


   // clicar numa categoria do que se quer descobrir
   $(".btn-category").click(function() {
      selectCategory($(this).data("type"));

      // repetir a pesquisa atual com a nova categoria
      if (currentArticle != "") {
         searchFromArticle(currentArticle);
      }
   });


   // clicar num exemplo da página inicial
   $(".btn-example").click(function() {
      searchContentType = $(this).data("type");
      selectCategory(searchContentType);
      fillSearchForm($(this).text(), searchContentType);
      searchFromText($(this).text());
   });


   // clicar no botão de ver mais resultados
   $(".btn-more").click(function() {
      showMoreRecommendations();
   });


   // clicar no botão de pesquisa em um card
   $(".cards").on("click", ".card .btn-card-search", function() {
      searchSimilar($(this).closest(".card").data("title"), searchResultType);
   });


   // clicar no ícone de favorito em um card
   $(".cards").on("click", ".card .btn-favorite", function() {
      let title = $(this).closest(".card").data("title");

      if (isFavorite(title, searchResultType)) {
         removeFavorite(title, searchResultType);
      } else {
         addFavorite(title, searchResultType);
      }
   });


   // clicar no título de um favorito
   $(".favorites-items").on("click", ".favorite .favorite-title", function() {
      let favorite = $(this).parent().data("favorite");
      closeFavorites();
      selectCategory(favorite.type);
      searchSimilar(favorite.title, favorite.type);
   });


   // clicar no botão de remover favorito
   $(".favorites-items").on("click", ".favorite .btn-del", function() {
      let favorite = $(this).parent().data("favorite");
      removeFavorite(favorite.title, favorite.type);
      $(".btn-close").focus();
   });


   // clicar no botão de mostrar a lista favoritos
   $(".btn-open").click(openFavorites);


   // clicar no botão de fechar a lista favoritos, ou fora dela
   $(".btn-close, .favorites-background").click(closeFavorites);


   // fechar a lista de favoritos com a tecla Escape
   $(document).keydown(function(e) {
      if (e.key == "Escape" && $(".favorites").hasClass("favorites-opened")) {
         closeFavorites();
      }
   });


   // clicar no botão para ir para o topo da página
   $(".btn-up").click(goToTop);
});
