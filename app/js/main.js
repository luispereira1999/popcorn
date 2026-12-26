// este ficheiro serve para declarar variáveis globais e
// manipular os eventos que surgem durante o funcionamento do site

let imageIndex = 0;
let slideshowIsActive = true;

let searchContentType = "";
let searchResultType = "";
let numberOfResultsToSearch = 0;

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

let favorites = [];
let sidebarOpened = false;


$(window).ready(function() {
   // iniciar slideshow ao carregar a página
   let slideshowId = showSlideshow();


   // clicar no botão para a pesquisa principal
   $(".btn-main-search").click(function(e) {
      e.preventDefault();

      searchContentType = getSearchContentOption();
      let textToSearch = getInputText();
      searchResultType = getSearchResultOption();
      numberOfResultsToSearch = getInputNumber();

      if (searchContentType != "" && textToSearch != "" && searchResultType != "" && (numberOfResultsToSearch >= 1 && numberOfResultsToSearch <= 20)) {
         if (thereIsHtmlCardsFromLastSearch()) {
            destroyHtmlCards();
         }

         // procurar o artigo correspondente ao texto e obter as recomendações
         searchArticle(textToSearch, searchContentType, function(articleTitle) {
            searchRecommendations(articleTitle, searchResultType, numberOfResultsToSearch, function(response) {
               // ao fazer a pesquisa pela primeira vez
               if (slideshowIsActive) {
                  slideshowIsActive = disableSlideshow(slideshowId);
                  removeSlideshow();
                  displayCardsDiv();
               }

               let results = getResults(response);
               createHtmlCards(results, searchResultType);
            });
         });
      } else {
         showMessage("Valor não inserido corretamente!", "error");
      }
   });


   // clicar no botão de pesquisa em um card
   $(".cards").on("click", ".card .btn-card-search", function(e) {
      e.preventDefault();

      let h3_card = $(this).parent().children("h3");
      let textToSearch = getTitleText(h3_card);
      destroyHtmlCards();

      // o título do card já é o título do artigo
      searchRecommendations(textToSearch, searchResultType, numberOfResultsToSearch, function(response) {
         let results = getResults(response);
         createHtmlCards(results, searchResultType);
      });
   });


   // clicar no botão de ouvir em um card
   $(".cards").on("click", ".card .btn-listen", function() {
      let button_listen = $(this);
      let div_card = button_listen.closest(".card");
      let artist = removeParentheses(getTitleText(div_card.find("h3")));

      button_listen.prop("disabled", true);
      searchSong(artist, function(song) {
         createHtmlSong(div_card, song);
         button_listen.remove();
      }, function() {
         button_listen.prop("disabled", false);
      });
   });


   // clicar no ícone de favorito em um card
   $(".cards").on("click", ".card .btn-favorite", function(e) {
      let title = $(this).parent().children("h3").text();

      if (!favorites.includes(title)) {
         favorites = addFavoriteFromArray(favorites, title);
         createHtmlFavorite(title, searchResultType);

         let thisElement = $(e.target);
         enableFavoriteIconColor(thisElement);

         let numberOfFavorites = getNumberOfFavorites();
         numberOfFavorites = increaseNumberOfFavorites(numberOfFavorites);
         updateNumberOfFavoritesOnPage(numberOfFavorites);
      } else {
         let div_favorite = getElementsWithTitle(".favorite-title", title).parent();
         favorites = removeFavoriteFromArray(favorites, title);
         destroyHtmlFavorite(div_favorite);
         disableFavoriteIconColor(title);

         let numberOfFavorites = getNumberOfFavorites();
         numberOfFavorites = decreaseNumberOfFavorites(numberOfFavorites);
         updateNumberOfFavoritesOnPage(numberOfFavorites);
      }
   });


   // clicar no botão de remover favorito
   $(".favorites-items").on("click", ".favorite .btn-del", function(e) {
      let title = $(this).parent().children("h4").text();
      let div_favorite = $(this).parent();
      favorites = removeFavoriteFromArray(favorites, title);
      destroyHtmlFavorite(div_favorite);
      disableFavoriteIconColor(title);

      let numberOfFavorites = getNumberOfFavorites();
      numberOfFavorites = decreaseNumberOfFavorites(numberOfFavorites);
      updateNumberOfFavoritesOnPage(numberOfFavorites);
   });


   // clicar no botão de mostrar a lista favoritos
   $(".btn-open").click(function() {
      sidebarOpened = true;
      $(".favorites").css("width", "256px");
      $("main").addClass("main-with-sidebar");
      $("main").removeClass("main-without-sidebar");
   });


   // clicar no botão de fechar a lista favoritos
   $(".btn-close").click(function() {
      sidebarOpened = false;
      $(".favorites").css("width", "0px");
      $("main").addClass("main-without-sidebar");
      $("main").removeClass("main-with-sidebar");
   });


   // clicar no botão para ir para o topo da página
   $(".btn-up").click(function() {
      $("html").animate({ scrollTop: 0 }, 1000);
   });


   // fechar lista de favoritos ao clicar fora
   $("html").mouseup(function(e) {
      if (sidebarOpened) {
         let elementClicked = $(e.target);
         let div_favorites = $(".favorites");

         if (!div_favorites.is(elementClicked) && div_favorites.has(elementClicked).length == 0) {
            $(".btn-close").trigger("click");
         }
      }
   });
});