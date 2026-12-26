// este ficheiro serve para armazenar as funções que são chamadas quando os eventos são manipulados no main.js

function showSlideshow() {
   let images = $(".slideshow-image");
   let numberOfImages = images.length;

   if (numberOfImages == 0) {
      return;
   }

   hideAllImages(images, numberOfImages);
   imageIndex = getIndexOfNextImage(imageIndex);
   if (imageIndex > numberOfImages) {
      imageIndex = restartSlideshow();
   }

   showCurrentImage(images, imageIndex);
   // imagem muda a cada 4 segundos
   return setTimeout(showSlideshow, 4000);
}


function restartSlideshow() {
   return 0;
}


function disableSlideshow(slideshowId) {
   clearTimeout(slideshowId);
   return false;
}


function removeSlideshow() {
   $("section").remove(".slideshow");
}


function hideAllImages(images, numberOfImages) {
   for (let i = 0; i < numberOfImages; i++) {
      images.eq(i).css("display", "none");
   }
}


function getIndexOfNextImage(imageIndex) {
   return imageIndex += 1;
}


function showCurrentImage(images, imageIndex) {
   images.eq(imageIndex - 1).css("display", "block");
}


function displayCardsDiv() {
   $(".cards").css("display", "flex");
}


function getSearchContentOption() {
   let text = $(".search-content option:selected").val();
   return text;
}


function getSearchResultOption() {
   let text = $(".search-result option:selected").val();
   return text;
}


function getInputText() {
   return $(".search-text").val();
}


function getInputNumber() {
   return $(".search-number").val();
}


function getTitleText(element) {
   return element.text();
}


function removeParentheses(title) {
   // "Muse (band)" passa a "Muse"
   return title.replace(/ \([^)]*\)$/, "");
}


function callWikipedia(parameters, onSuccess) {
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
         if (response.error) {
            showMessage("Erro ao comunicar com o servidor!", "error");
         } else if (getNumberOfResultsObtained(response) > 0) {
            onSuccess(response);
         } else {
            showMessage("Sem resultados!", "error");
         }
      },

      error: function() {
         showMessage("Erro ao comunicar com o servidor!", "error");
      }
   });
}


function searchArticle(text, contentType, onSuccess) {
   let parameters = {
      gsrsearch: text + ' hastemplate:"' + wikipediaTemplates[contentType] + '"',
      gsrlimit: 10
   };

   callWikipedia(parameters, function(response) {
      let pages = getPages(response);

      // preferir o artigo com o nome exato, senão usar o primeiro
      let exactPage = pages.find(function(page) {
         return removeParentheses(page.title).toLowerCase() == text.trim().toLowerCase();
      });
      onSuccess((exactPage || pages[0]).title);
   });
}


function searchRecommendations(articleTitle, resultType, numberOfResults, onSuccess) {
   let title = articleTitle.replace(/"/g, '\\"');
   let parameters = {
      gsrsearch: 'morelikethis:"' + title + '" hastemplate:"' + wikipediaTemplates[resultType] + '"',
      gsrlimit: numberOfResults,
      prop: "extracts|info|pageimages",
      exchars: 500,
      exintro: 1,
      exlimit: "max",
      explaintext: 1,
      inprop: "url",
      pilicense: "any",
      pithumbsize: 500
   };

   callWikipedia(parameters, onSuccess);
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
            showMessage("Sem excerto para ouvir!", "error");
            onError();
         }
      },

      error: function() {
         showMessage("Erro ao comunicar com o servidor!", "error");
         onError();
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


function getNumberOfResultsObtained(response) {
   return response.query ? response.query.pages.length : 0;
}


function createHtmlCards(results, searchResultType) {
   results.forEach(function(currentResult) {
      let card = new HtmlCard();
      card.setHtmlAttributes(currentResult);
      card.setHtmlText(currentResult.title, currentResult.description);
      card.createHtmlTag(searchResultType);
      card.addHtmlToPage();
   });
}


function createHtmlSong(div_card, song) {
   let audio_song = $("<audio controls autoplay></audio>");
   audio_song.addClass("card-audio");
   audio_song.attr("src", song.previewUrl);

   let a_song = $("<a></a>");
   a_song.addClass("card-song");
   a_song.attr("href", song.trackViewUrl);
   a_song.attr("target", "_blank");
   a_song.text(song.trackName + " - " + song.artistName + " (Apple Music)");

   div_card.children(".card-header").after(audio_song, a_song);
}


function destroyHtmlCards() {
   $(".cards").children(".card").remove();
}


function thereIsHtmlCardsFromLastSearch() {
   if ($(".cards").find(".card").length > 0) {
      return true;
   } else
      return false;
}


function getElementsWithTitle(selector, title) {
   // comparar o título completo, para "Portal" não apanhar também "Portal 2"
   return $(selector).filter(function() {
      return $(this).text() == title;
   });
}


function enableFavoriteIconColor(element) {
   if (element.is("button")) {
      element.children().css("color", "#a946ffe3");
   } else if (element.is("i")) {
      element.css("color", "#a946ffe3");
   }
}


function disableFavoriteIconColor(title) {
   getElementsWithTitle(".card-header h3", title).parent().children(".btn-favorite").children("i").css("color", "white");
}


function addFavoriteFromArray(favorites, title) {
   favorites.push(title);
   return favorites;
}


function removeFavoriteFromArray(favorites, title) {
   return favorites = $.grep(favorites, function(currentItem) {
      // retorna todos os ítens diferentes de title
      return currentItem != title;
   });
}


function createHtmlFavorite(title, searchResultType) {
   let favorite = new HtmlFavorite();
   favorite.setHtmlAttributes();
   favorite.setHtmlText(title);
   favorite.createHtmlTag(searchResultType);
   favorite.addHtmlToPage();
}


function destroyHtmlFavorite(element) {
   element.remove();
}


function getNumberOfFavorites() {
   let currentNumber = $(".header-number-favorites").text();
   return currentNumber;
}


function increaseNumberOfFavorites(currentNumber) {
   currentNumber = parseInt(currentNumber);
   return currentNumber += 1;
}


function decreaseNumberOfFavorites(currentNumber) {
   currentNumber = parseInt(currentNumber);
   return currentNumber -= 1;
}


function updateNumberOfFavoritesOnPage(number) {
   $(".header-number-favorites").text(number);
}


function showMessage(message, error) {
   alertify.set("notifier", "position", "top-center");
   alertify.notify(message, error);
}