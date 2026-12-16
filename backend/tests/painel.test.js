const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

class Elemento {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
  }

  set innerHTML(_valor) { throw new Error("Use operações explícitas do DOM"); }
  append(...filhos) { this.children.push(...filhos); }
  appendChild(filho) { this.append(filho); }
  replaceChildren(...filhos) { this.children = filhos; }
  addEventListener() {}
}

test("os três painéis mantêm caracteres especiais no texto das células", async () => {
  const titulo = "Aventura < especial & inédita";
  const nomes = ["arcos", "personagens", "nen"];
  const tabelas = Object.fromEntries(nomes.map((nome) => [`#tabela-${nome}`, new Elemento("tbody")]));
  const document = {
    createElement: (tag) => new Elemento(tag),
    querySelector: (seletor) => tabelas[seletor],
    addEventListener: () => {}
  };
  const window = {
    location: { href: "http://localhost:5500/admin.html" },
    HXHApi: {
      getArcos: async () => [{ nome: titulo, imagem: "assets/arco.jpg" }],
      getPersonagens: async () => [{ nome: titulo }],
      getSecoesNen: async () => [{ titulo, slug: "introducao" }]
    }
  };
  const codigo = fs.readFileSync(path.join(__dirname, "../../frontend/js/admin.js"), "utf8");
  const contexto = vm.createContext({ document, window, URL });
  vm.runInContext(codigo, contexto);
  await vm.runInContext("Promise.all([carregarArcos(), carregarPersonagens(), carregarSecoesNen()])", contexto);
  for (const nome of nomes) {
    const [linha] = tabelas[`#tabela-${nome}`].children;
    expect(linha.children[1].textContent).toBe(titulo);
  }
  expect(tabelas["#tabela-arcos"].children[0].children[0].children[0].src).toBe("assets/arco.jpg");
});
