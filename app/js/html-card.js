// esta classe serve para criar os elementos HTML de um card (de um resultado da pesquisa)

class HtmlCard {
   constructor() {
      this.div_card = $("<article></article>");

      this.div_body = $("<div></div>");
      this.h2_title = $("<h2></h2>");
      this.a_wikipediaLink = $("<a></a>");
      this.p_description = $("<p></p>");
      this.p_tag = $("<p></p>");

      this.div_buttons = $("<div></div>");
      this.button_favorite = $("<button></button>");
      this.i_favorite = $("<i></i>");
      this.button_search = $("<button></button>");
      this.i_search = $("<i></i>");
      this.a_youtubeLink = $("<a></a>");
      this.i_youtube = $("<i></i>");
   }


   setHtmlAttributes(result) {
      this.name = removeParentheses(result.title);

      this.div_card.addClass("card");
      this.div_card.data("title", result.title);

      // nem todos os artigos têm imagem
      if (result.image != "") {
         this.element_image = $("<img>");
         this.element_image.attr("src", result.image);
         this.element_image.attr("alt", "");
      } else {
         this.element_image = $("<div></div>");
         this.element_image.append($("<i></i>").addClass("fas " + categoryIcons[searchResultType]).attr("aria-hidden", "true"));
      }
      this.element_image.addClass("card-image");

      this.div_body.addClass("card-body");
      this.h2_title.addClass("card-title");
      this.a_wikipediaLink.attr("href", result.wikipediaLink);
      this.a_wikipediaLink.attr("target", "_blank");
      this.a_wikipediaLink.attr("rel", "noopener");
      this.p_description.addClass("card-description");
      this.p_description.attr("lang", "en");

      this.div_buttons.addClass("card-buttons");
      this.button_favorite.addClass("btn btn-card btn-favorite");
      this.button_favorite.attr({ "type": "button", "title": "Favorito", "aria-label": "Favorito: " + this.name });
      this.i_favorite.addClass("fa-star");
      this.button_search.addClass("btn btn-card btn-card-search");
      this.button_search.attr({ "type": "button", "title": "Ver parecidos", "aria-label": "Ver parecidos com " + this.name });
      this.i_search.addClass("fas fa-search");
      this.a_youtubeLink.addClass("btn btn-card btn-youtube");
      this.a_youtubeLink.attr({ "title": "Ver no YouTube", "aria-label": "Ver " + this.name + " no YouTube", "target": "_blank", "rel": "noopener" });
      this.a_youtubeLink.attr("href", "https://www.youtube.com/results?search_query=" + encodeURIComponent(this.name + " " + searchResultType));
      this.i_youtube.addClass("fab fa-youtube");

      updateFavoriteButton(this.button_favorite.append(this.i_favorite), isFavorite(result.title, searchResultType));
   }


   setHtmlText(description) {
      this.a_wikipediaLink.text(this.name);
      this.p_description.text(description);
   }


   createHtmlTag(searchResultType) {
      let tag = new HtmlTag(this.p_tag, searchResultType);
      let applyTag = tag.getFunctionToSetHtmlTag();
      tag.setHtmlTag(applyTag);
   }


   addHtmlToPage() {
      this.h2_title.append(this.a_wikipediaLink);
      this.div_body.append(this.h2_title, this.p_description);

      // só as músicas têm excerto para ouvir
      if (searchResultType == "music") {
         let player = new HtmlPlayer(this.name);
         player.setHtmlAttributes();
         player.setHtmlText();
         player.setEvents();
         player.addHtmlToElement(this.div_body);
         this.div_buttons.css("margin-top", 0);
      }

      this.button_search.append(this.i_search);
      this.a_youtubeLink.append(this.i_youtube);
      this.div_buttons.append(this.button_favorite, this.button_search, this.a_youtubeLink);
      this.div_buttons.find("i").attr("aria-hidden", "true");
      this.div_body.append(this.div_buttons);

      this.div_card.append(this.element_image, this.p_tag, this.div_body);
      $(".cards").append(this.div_card);
   }
}
