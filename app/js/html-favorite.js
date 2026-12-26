// esta classe serve para criar os elementos HTML de um favorito (da lista de favoritos)

class HtmlFavorite {
   constructor() {
      this.div_favorite = $("<div></div>");
      this.button_title = $("<button></button>");
      this.p_tag = $("<p></p>");
      this.button_delete = $("<button></button>");
      this.i_delete = $("<i></i>");
   }


   setHtmlAttributes(favorite) {
      this.div_favorite.addClass("favorite");
      this.div_favorite.data("favorite", favorite);
      this.button_title.addClass("favorite-title");
      this.button_title.attr({ "type": "button", "title": "Ver parecidos" });
      this.button_delete.addClass("btn btn-del");
      this.button_delete.attr({ "type": "button", "aria-label": "Remover " + removeParentheses(favorite.title) });
      this.i_delete.addClass("fas fa-trash-alt");
      this.i_delete.attr("aria-hidden", "true");
   }


   setHtmlText(title) {
      this.button_title.text(removeParentheses(title));
   }


   createHtmlTag(searchResultType) {
      let tag = new HtmlTag(this.p_tag, searchResultType);
      let applyTag = tag.getFunctionToSetHtmlTag();
      tag.setHtmlTag(applyTag);
   }


   addHtmlToPage() {
      this.button_delete.append(this.i_delete);
      this.div_favorite.append(this.button_title, this.p_tag, this.button_delete);
      $(".favorites-items").append(this.div_favorite);
   }
}
