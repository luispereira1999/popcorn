// esta classe serve para criar os elementos HTML do leitor de música (de um card)

class HtmlPlayer {
   constructor(artist) {
      this.artist = artist;
      this.audio = null;

      this.div_player = $("<div></div>");
      this.button_listen = $("<button></button>");
      this.i_listen = $("<i></i>");
      this.span_progress = $("<span></span>");
      this.span_progressBar = $("<span></span>");
      this.span_text = $("<span></span>");
   }


   setHtmlAttributes() {
      this.div_player.addClass("player");
      this.button_listen.addClass("btn-listen");
      this.button_listen.attr("type", "button");
      this.button_listen.attr("aria-label", "Ouvir excerto de " + this.artist);
      this.i_listen.addClass("fas fa-play");
      this.i_listen.attr("aria-hidden", "true");
      this.span_progress.addClass("player-progress");
      this.span_progressBar.addClass("player-progress-bar");
      this.span_text.addClass("player-text");
   }


   setHtmlText() {
      this.span_text.text("Ouvir excerto");
   }


   // o excerto só é pedido ao clicar, porque a API limita o número de pedidos
   setEvents() {
      this.button_listen.click(() => {
         if (this.audio == null) {
            this.loadSong();
         } else if (this.audio.paused) {
            this.play();
         } else {
            this.audio.pause();
         }
      });
   }


   loadSong() {
      this.button_listen.prop("disabled", true);
      this.span_text.text("A carregar...");

      searchSong(this.artist, (song) => {
         this.button_listen.prop("disabled", false);
         this.createAudio(song);
         this.createSongLink(song);
         this.play();
      }, (message) => {
         this.button_listen.prop("disabled", false);
         this.setHtmlText();
         showMessage(message, "error");
      });
   }


   createAudio(song) {
      let audio_song = $("<audio></audio>");
      audio_song.addClass("player-audio");
      audio_song.attr("src", song.previewUrl);
      audio_song.on("play pause ended", () => this.updateIcon());
      audio_song.on("timeupdate loadedmetadata", () => this.updateProgress());

      this.audio = audio_song[0];
      this.div_player.append(audio_song);
      this.span_progress.css("display", "block");
      this.updateProgress();
   }


   createSongLink(song) {
      let a_song = $("<a></a>");
      a_song.addClass("player-song");
      a_song.attr("href", song.trackViewUrl);
      a_song.attr("target", "_blank");
      a_song.attr("rel", "noopener");
      a_song.text(song.trackName + " (Apple Music)");
      this.div_player.append(a_song);
   }


   play() {
      // tocar só um excerto de cada vez
      $(".player-audio").not(this.audio).each(function() {
         this.pause();
      });

      // alguns browsers só deixam tocar depois de um segundo clique
      this.audio.play().catch(() => this.updateIcon());
   }


   updateIcon() {
      let isPlaying = !this.audio.paused;
      this.i_listen.toggleClass("fa-pause", isPlaying);
      this.i_listen.toggleClass("fa-play", !isPlaying);
      this.button_listen.attr("aria-label", (isPlaying ? "Parar" : "Ouvir") + " excerto de " + this.artist);
   }


   updateProgress() {
      let duration = this.audio.duration || 30;
      let seconds = Math.floor(this.audio.currentTime);
      this.span_progressBar.css("width", (this.audio.currentTime / duration * 100) + "%");
      this.span_text.text("0:" + String(seconds).padStart(2, "0"));
   }


   addHtmlToElement(element) {
      this.span_progress.append(this.span_progressBar);
      this.button_listen.append(this.i_listen, this.span_progress, this.span_text);
      this.div_player.append(this.button_listen);
      element.append(this.div_player);
   }
}
