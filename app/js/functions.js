// este ficheiro serve para armazenar as funções que são chamadas quando os eventos são manipulados no main.js

/**** SLIDESHOW ****/

function showSlideshow() {
   let images = $(".slideshow-image");

   images.css("display", "none");
   images.eq(imageIndex).css("display", "block");
   imageIndex = (imageIndex + 1) % images.length;

   // imagem muda a cada 4 segundos, exceto para quem pede menos movimento
   if (!prefersReducedMotion()) {
      slideshowId = setTimeout(showSlideshow, 4000);
   }
}


function removeHome() {
   clearTimeout(slideshowId);
   $(".home").remove();
}


function prefersReducedMotion() {
   return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}


function goToTop() {
   $("html").animate({ scrollTop: 0 }, prefersReducedMotion() ? 0 : 600);
}


/**** FORMULÁRIO ****/

function fillSearchForm(text, contentType) {
   $(".search-text").val(text);
   $(".search-content").val(contentType);
}


function selectCategory(resultType) {
   searchResultType = resultType;
   $(".btn-category").each(function() {
      $(this).attr("aria-pressed", String($(this).data("type") == resultType));
   });
}


/**** PESQUISA ****/

function startSearch() {
   currentSearch += 1;
   currentArticle = "";
   removeHome();
   $(".search-error").text("");
   $(".results").css("display", "block");
   $(".results-status").text("A pesquisar...");
   $(".btn-more").css("display", "none");
   $(".cards").empty();
   for (let i = 0; i < 4; i++) {
      $(".cards").append($("<div></div>").addClass("card-loading"));
   }
}


function searchFromText(text) {
   startSearch();
   searchArticle(text, searchContentType, function(articleTitle) {
      currentArticle = articleTitle;
      showRecommendations();
   }, function(message) {
      showSearchError(message || "Não encontrámos \"" + text + "\". Confirma o nome e a categoria, ou experimenta o título em inglês.");
   });
}


function searchFromArticle(articleTitle) {
   startSearch();
   currentArticle = articleTitle;
   showRecommendations();
}


function searchSimilar(articleTitle, contentType) {
   searchContentType = contentType;
   fillSearchForm(removeParentheses(articleTitle), contentType);
   searchFromArticle(articleTitle);
   goToTop();
}


function showRecommendations() {
   searchRecommendations(currentArticle, searchResultType, resultsPerPage, 0, function(response) {
      $(".cards").empty();
      $(".results-status").text(categoryNames[searchResultType] + " para quem gosta de " + removeParentheses(currentArticle));
      createHtmlCards(getResults(response), searchResultType);
      updateMoreButton(response);
   }, function(message) {
      showSearchError(message || "Não encontrámos nada nesta categoria. Experimenta outra.");
   });
}


function showMoreRecommendations() {
   let numberOfCards = $(".card").length;

   $(".btn-more").prop("disabled", true);
   searchRecommendations(currentArticle, searchResultType, maximumOfResults - numberOfCards, numberOfCards, function(response) {
      createHtmlCards(getResults(response), searchResultType);
      updateMoreButton(response);
      // continuar no primeiro dos novos resultados
      $(".card").eq(numberOfCards).find(".card-title a").focus();
   }, function(message) {
      updateMoreButton();
      showMessage(message || "Não há mais resultados.", "error");
   });
}


function updateMoreButton(response) {
   let thereIsMore = response && response.continue && $(".card").length < maximumOfResults;
   $(".btn-more").prop("disabled", false);
   $(".btn-more").css("display", thereIsMore ? "flex" : "none");
}


function showSearchError(message) {
   $(".cards").empty();
   $(".results-status").text(message);
}


function removeParentheses(title) {
   // "Muse (band)" passa a "Muse"
   return title.replace(/ \([^)]*\)$/, "");
}


/**** API ****/

// em onError, a mensagem só vem preenchida se a comunicação falhar
function callWikipedia(parameters, onSuccess, onError) {
   let searchOfThisCall = currentSearch;
   let defaultParameters = {
      action: "query",
      format: "json",
      formatversion: 2,
      generator: "search",
      origin: "*"
   };

   // fazer chamada à API
   $.ajax({
      dataType: "json",
      type: "get",
      url: "https://en.wikipedia.org/w/api.php",
      data: $.extend(defaultParameters, parameters),

      success: function(response) {
         // entretanto foi feita outra pesquisa
         if (searchOfThisCall != currentSearch) {
            return;
         }

         if (response.error) {
            onError("Não foi possível pesquisar. Tenta de novo daqui a pouco.");
         } else if (response.query) {
            onSuccess(response);
         } else {
            onError();
         }
      },

      error: function() {
         if (searchOfThisCall == currentSearch) {
            onError("Não foi possível pesquisar. Verifica a ligação e tenta de novo daqui a pouco.");
         }
      }
   });
}


function searchArticle(text, contentType, onSuccess, onError) {
   let parameters = {
      gsrsearch: text + ' hastemplate:"' + wikipediaTemplates[contentType] + '"',
      gsrlimit: 10
   };

   callWikipedia(parameters, function(response) {
      let pages = getPages(response);

      // preferir o artigo com o nome exato, senão usar o primeiro
      let exactPage = pages.find(function(page) {
         return removeParentheses(page.title).toLowerCase() == text.toLowerCase();
      });
      onSuccess((exactPage || pages[0]).title);
   }, onError);
}


function searchRecommendations(articleTitle, resultType, numberOfResults, offset, onSuccess, onError) {
   let title = articleTitle.replace(/"/g, '\\"');
   let parameters = {
      gsrsearch: 'morelikethis:"' + title + '" hastemplate:"' + wikipediaTemplates[resultType] + '"',
      gsrlimit: numberOfResults,
      gsroffset: offset,
      prop: "extracts|info|pageimages",
      exchars: 300,
      exintro: 1,
      exlimit: "max",
      explaintext: 1,
      inprop: "url",
      pilicense: "any",
      pithumbsize: 500
   };

   callWikipedia(parameters, onSuccess, onError);
}


function searchSong(artist, onSuccess, onError) {
   // fazer chamada à API do iTunes, que dá um excerto de 30 segundos
   $.ajax({
      dataType: "json",
      type: "get",
      url: "https://itunes.apple.com/search",
      data: { term: artist, media: "music", entity: "song", attribute: "artistTerm", country: "PT", limit: 1 },

      success: function(response) {
         if (response.results.length > 0 && response.results[0].previewUrl) {
            onSuccess(response.results[0]);
         } else {
            onError("Não há excerto para ouvir.");
         }
      },

      error: function() {
         onError("Não foi possível carregar o excerto.");
      }
   });
}


function getPages(response) {
   // a API não devolve os artigos por ordem de relevância
   return response.query.pages.sort(function(a, b) {
      return a.index - b.index;
   });
}


function getResults(response) {
   return getPages(response).map(function(page) {
      return {
         image: page.thumbnail ? page.thumbnail.source : "",
         title: page.title,
         wikipediaLink: page.fullurl,
         description: page.extract
      };
   });
}


/**** CARDS ****/

function createHtmlCards(results, searchResultType) {
   results.forEach(function(currentResult) {
      let card = new HtmlCard();
      card.setHtmlAttributes(currentResult);
      card.setHtmlText(currentResult.description);
      card.createHtmlTag(searchResultType);
      card.addHtmlToPage();
   });
}


/**** FAVORITOS ****/

function openFavorites() {
   $(".favorites").addClass("favorites-opened");
   $(".favorites-background").css("display", "block");
   // impedir que o teclado chegue ao que está por trás
   $(".main").prop("inert", true);
   $(".btn-close").focus();
}


function closeFavorites() {
   $(".favorites").removeClass("favorites-opened");
   $(".favorites-background").css("display", "none");
   $(".main").prop("inert", false);
   $(".btn-open").focus();
}


function isFavorite(title, type) {
   return favorites.some(function(favorite) {
      return favorite.title == title && favorite.type == type;
   });
}


function addFavorite(title, type) {
   let favorite = { title: title, type: type };
   favorites.push(favorite);
   createHtmlFavorite(favorite);
   saveFavorites();
   updateFavoritesOnPage();
}


function removeFavorite(title, type) {
   favorites = favorites.filter(function(favorite) {
      return favorite.title != title || favorite.type != type;
   });
   $(".favorite").filter(function() {
      let favorite = $(this).data("favorite");
      return favorite.title == title && favorite.type == type;
   }).remove();
   saveFavorites();
   updateFavoritesOnPage();
}


function createHtmlFavorite(favorite) {
   let htmlFavorite = new HtmlFavorite();
   htmlFavorite.setHtmlAttributes(favorite);
   htmlFavorite.setHtmlText(favorite.title);
   htmlFavorite.createHtmlTag(favorite.type);
   htmlFavorite.addHtmlToPage();
}


function updateFavoritesOnPage() {
   $(".header-number-favorites").text(favorites.length);
   $(".favorites-empty").css("display", favorites.length == 0 ? "block" : "none");
   $(".card").each(function() {
      updateFavoriteButton($(this).find(".btn-favorite"), isFavorite($(this).data("title"), searchResultType));
   });
}


function updateFavoriteButton(button_favorite, active) {
   button_favorite.attr("aria-pressed", String(active));
   button_favorite.children("i").toggleClass("fas", active).toggleClass("far", !active);
}


function loadFavorites() {
   // o browser pode não deixar guardar dados, ou os dados podem estar estragados
   try {
      let savedFavorites = JSON.parse(localStorage.getItem("popcorn-favorites")) || [];
      return savedFavorites.filter(function(favorite) {
         return typeof favorite.title == "string" && wikipediaTemplates.hasOwnProperty(favorite.type);
      });
   } catch (error) {
      return [];
   }
}


function saveFavorites() {
   try {
      localStorage.setItem("popcorn-favorites", JSON.stringify(favorites));
   } catch (error) {
      showMessage("Não foi possível guardar os favoritos neste browser.", "error");
   }
}


/**** MENSAGENS ****/

function showMessage(message, type) {
   alertify.set("notifier", "position", "top-center");
   alertify.notify(message, type);
}
