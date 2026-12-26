// este ficheiro serve para criar os testes automáticos

/// <reference types="cypress" />

// fazer uma pesquisa e esperar pelos resultados
function search(type, text) {
   cy.get(".search-content").select(type)
   cy.get(".search-text").clear().type(text)
   cy.get(".btn-main-search").click()
   cy.get(".card", { timeout: 10000 }).should("have.length", 12)
}


describe("app", () => {
   beforeEach(() => {
      cy.visit("./app/index.html")
   })


   it("deve fazer pesquisa principal", () => {
      search("Música", "Limp Bizkit")
      cy.get(".results-status").should("have.text", "Músicas para quem gosta de Limp Bizkit")
      cy.get(".home").should("not.exist")
   })


   it("deve pedir o texto da pesquisa", () => {
      cy.get(".btn-main-search").click()
      cy.get(".search-error").should("not.be.empty")
      cy.get(".card").should("not.exist")
   })


   it("deve avisar quando não há resultados", () => {
      cy.get(".search-text").type("xqzvwkj")
      cy.get(".btn-main-search").click()
      cy.get(".results-status", { timeout: 10000 }).should("contain", "Não encontrámos")
   })


   it("deve pesquisar a partir de um exemplo", () => {
      cy.get(".btn-example").contains("Inception").click()
      cy.get(".results-status", { timeout: 10000 }).should("have.text", "Filmes para quem gosta de Inception")
      cy.get(".card").should("have.length", 12)
   })


   it("deve mostrar resultados em todas as categorias", () => {
      const categories = ["Filmes", "Séries", "Livros", "Autores", "Jogos", "Podcasts", "Músicas"]

      search("Música", "Muse")
      categories.forEach((category) => {
         cy.get(".btn-category").contains(category).click().should("have.attr", "aria-pressed", "true")
         cy.get(".results-status", { timeout: 10000 }).should("have.text", category + " para quem gosta de Muse")
         cy.get(".card").should("have.length", 12)
      })
   })


   it("deve mostrar mais resultados", () => {
      search("Música", "Limp Bizkit")
      cy.get(".btn-more").click()
      cy.get(".card", { timeout: 10000 }).should("have.length", 20)
      cy.get(".btn-more").should("not.be.visible")
   })


   it("deve fazer pesquisa num card", () => {
      search("Música", "Limp Bizkit")
      cy.get(".card-title").first().invoke("text").then((title) => {
         cy.get(".btn-card-search").first().click()
         cy.get(".results-status", { timeout: 10000 }).should("have.text", "Músicas para quem gosta de " + title)
         cy.get(".search-text").should("have.value", title)
      })
   })


   it("deve mostrar o excerto de uma música", () => {
      search("Música", "Limp Bizkit")
      cy.get(".btn-listen").first().click()
      cy.get(".player-audio", { timeout: 10000 }).should("have.length", 1)
      cy.get(".player-song").should("contain", "Apple Music")
   })


   it("deve adicionar e remover favorito num card", () => {
      search("Música", "Limp Bizkit")
      cy.get(".btn-favorite").first().click().should("have.attr", "aria-pressed", "true")
      cy.get(".header-number-favorites").should("have.text", "1")
      cy.get(".btn-favorite").first().click().should("have.attr", "aria-pressed", "false")
      cy.get(".header-number-favorites").should("have.text", "0")
   })


   it("deve guardar os favoritos ao recarregar a página", () => {
      search("Música", "Limp Bizkit")
      cy.get(".btn-favorite").first().click()
      cy.reload()
      cy.get(".header-number-favorites").should("have.text", "1")
      cy.get(".favorite").should("have.length", 1)
   })


   it("deve remover favorito na lista de favoritos", () => {
      search("Música", "Limp Bizkit")
      cy.get(".btn-favorite").first().click()
      cy.get(".btn-open").click()
      cy.get(".btn-del").click()
      cy.get(".favorite").should("not.exist")
      cy.get(".favorites-empty").should("be.visible")
   })


   it("deve abrir e fechar a lista de favoritos", () => {
      cy.get(".btn-open").click()
      cy.get(".favorites").should("be.visible")
      cy.get(".btn-close").click()
      cy.get(".favorites").should("not.be.visible")
   })


   it("deve ir para o topo da página", () => {
      search("Música", "Limp Bizkit")
      cy.scrollTo("bottom")
      cy.get(".btn-up").click()
      cy.window().its("scrollY").should("equal", 0)
   })


   it("deve ter a ligação para o GitHub", () => {
      cy.get(".btn-github").should("have.attr", "href", "https://github.com/luispereira1999/popcorn")
   })
})
