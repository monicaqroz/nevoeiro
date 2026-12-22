// Projeto Olímpico 2027 — matérias de cada olimpíada para o 9º ano do Ensino Fundamental.
// Para incluir um tópico novo, acrescente o texto no fim da lista "topicos" do assunto
// (não mude a ordem dos que já existem: o código de cada tópico depende da posição).
// "quando" é só uma referência de anos anteriores: a data oficial é cadastrada na aba "Olimpíadas & datas".

const OLIMPIADAS = [
  { id: "obmep", sigla: "OBMEP", nome: "Olimpíada Brasileira de Matemática das Escolas Públicas e Privadas",
    nivel: "Nível 2 • 8º e 9º ano", area: "Matemática", cor: "#ebc94e", icone: "➗",
    site: "https://www.obmep.org.br", quando: "Em anos anteriores: 1ª fase por volta de junho e 2ª fase por volta de outubro.",
    assuntos: [
      { nome: "Números e aritmética", topicos: [
        "Divisibilidade e critérios de divisibilidade", "Números primos e fatoração", "MDC e MMC",
        "Restos da divisão (noções de congruência)", "Paridade (par e ímpar)", "Frações, decimais e dízimas periódicas",
        "Porcentagem e juros simples", "Razão, proporção e regra de três", "Potências e raízes",
        "Sistema de numeração e problemas com algarismos"] },
      { nome: "Álgebra", topicos: [
        "Expressões algébricas e produtos notáveis", "Fatoração algébrica", "Equações do 1º grau",
        "Sistemas de equações", "Equações do 2º grau", "Inequações", "Funções: noções e gráfico da reta",
        "Montar equações a partir de problemas"] },
      { nome: "Geometria", topicos: [
        "Ângulos e retas paralelas", "Triângulos: soma dos ângulos e classificação", "Congruência de triângulos",
        "Semelhança e Teorema de Tales", "Teorema de Pitágoras", "Polígonos: ângulos e diagonais", "Quadriláteros",
        "Circunferência e círculo: ângulos e arcos", "Áreas e perímetros", "Volumes, cubos e planificações",
        "Simetria, reflexão e rotação", "Malhas quadriculadas e contagem de figuras"] },
      { nome: "Contagem e probabilidade", topicos: [
        "Princípio multiplicativo", "Permutações e arranjos", "Combinações (escolhas sem ordem)",
        "Princípio da casa dos pombos", "Probabilidade simples", "Contagem por casos e pelo complemento"] },
      { nome: "Lógica e resolução de problemas", topicos: [
        "Problemas de lógica (verdade e mentira)", "Sequências e padrões", "Invariantes e jogos",
        "Problemas de calendário e relógio", "Estratégias: desenho, tabela, testar casos, trabalhar de trás para frente",
        "Leitura de gráficos e tabelas"] },
    ] },

  { id: "canguru", sigla: "Canguru", de: "do", nome: "Canguru de Matemática Brasil",
    nivel: "Nível C • 9º ano", area: "Matemática", cor: "#df6d35", icone: "🦘",
    site: "https://www.cangurudematematicabrasil.com.br", quando: "Em anos anteriores: prova por volta de março.",
    assuntos: [
      { nome: "Raciocínio lógico", topicos: [
        "Quebra-cabeças lógicos", "Padrões e sequências", "Problemas de ordem e posição", "Verdade e mentira"] },
      { nome: "Geometria visual e espacial", topicos: [
        "Áreas por decomposição de figuras", "Visão espacial: cubos, dados e vistas", "Dobraduras e planificações",
        "Simetria e rotações", "Contagem de figuras (triângulos, quadrados, caminhos)"] },
      { nome: "Números e álgebra", topicos: [
        "Operações e estimativas", "Frações e porcentagem", "Equações em problemas", "Divisibilidade e algarismos"] },
      { nome: "Estratégia de prova", topicos: [
        "Eliminar alternativas", "Gestão do tempo (questões de 3, 4 e 5 pontos)", "Quando vale a pena chutar (pontuação)"] },
    ] },

  { id: "oba", sigla: "OBA", nome: "Olimpíada Brasileira de Astronomia e Astronáutica",
    nivel: "Nível 3 • 6º ao 9º ano", area: "Astronomia", cor: "#5fb3d9", icone: "🔭",
    site: "https://www.oba.org.br", quando: "Em anos anteriores: prova por volta de maio (junto com a MOBFOG, de foguetes).",
    assuntos: [
      { nome: "Terra e Lua", topicos: [
        "Movimentos da Terra: rotação e translação", "Estações do ano", "Dia, noite e fusos horários (noções)",
        "Fases da Lua", "Eclipses do Sol e da Lua", "Marés", "Pontos cardeais e orientação pelo Sol",
        "Gnômon e relógio de sol"] },
      { nome: "Sistema Solar", topicos: [
        "O Sol: estrutura e energia", "Planetas rochosos e gasosos", "Planetas anões, asteroides e cometas",
        "Distâncias e escalas (unidade astronômica)", "Gravidade e órbitas"] },
      { nome: "Universo", topicos: [
        "Estrelas: cor, temperatura e ciclo de vida", "Constelações e o céu do Brasil (Cruzeiro do Sul)",
        "Via Láctea e outras galáxias", "Ano-luz e distâncias no Universo", "Big Bang (noções)"] },
      { nome: "Astronáutica", topicos: [
        "Foguetes: ação e reação (3ª lei de Newton)", "Satélites artificiais e órbitas", "Estação Espacial Internacional",
        "Programa espacial brasileiro", "Exploração da Lua e de Marte", "MOBFOG: foguete de garrafa PET"] },
    ] },

  { id: "obr", sigla: "OBR", nome: "Olimpíada Brasileira de Robótica",
    nivel: "Teórica e prática • 9º ano", area: "Robótica", cor: "#b0c94d", icone: "🤖",
    site: "https://www.obr.robocup.org.br", quando: "Em anos anteriores: modalidade teórica no 1º semestre.",
    assuntos: [
      { nome: "Mecânica", topicos: [
        "Alavancas", "Polias e roldanas", "Engrenagens e transmissão de movimento", "Força, massa e peso",
        "Velocidade e movimento", "Atrito"] },
      { nome: "Eletricidade e eletrônica", topicos: [
        "Circuitos em série e em paralelo", "Tensão, corrente e resistência (Lei de Ohm)", "Pilhas e baterias",
        "LED, resistor e protoboard", "Motores e servomotores"] },
      { nome: "Robótica", topicos: [
        "Sensores: luz, cor, ultrassom e toque", "Atuadores", "Robô seguidor de linha",
        "Controle e realimentação (noções)", "Arduino e LEGO: noções"] },
      { nome: "Programação", topicos: [
        "Algoritmos e fluxogramas", "Variáveis", "Condicionais (se / senão)", "Laços de repetição",
        "Lógica booleana (E, OU, NÃO)", "Sistema binário"] },
      { nome: "Energia e sustentabilidade", topicos: [
        "Fontes de energia", "Transformações de energia", "Robótica e meio ambiente"] },
    ] },

  { id: "obc", sigla: "OBC", nome: "Olimpíada Brasileira de Ciências",
    nivel: "9º ano", area: "Ciências", cor: "#5aa77a", icone: "🧪",
    site: "", quando: "",
    assuntos: [
      { nome: "Química", topicos: [
        "Matéria e estados físicos", "Modelos atômicos", "Tabela periódica", "Substâncias e misturas",
        "Separação de misturas", "Transformações e reações químicas", "Ligações químicas (noções)",
        "Ácidos e bases (noções)"] },
      { nome: "Física", topicos: [
        "Movimento e velocidade", "Leis de Newton", "Energia: tipos e conservação", "Calor e temperatura",
        "Ondas e som", "Luz: reflexão, refração e cores", "Eletricidade e magnetismo", "Máquinas simples"] },
      { nome: "Biologia", topicos: [
        "Célula e organelas", "Hereditariedade e genética (Mendel)", "Evolução e seleção natural",
        "Ecologia: cadeias e teias alimentares", "Corpo humano: sistemas", "Microrganismos, vírus e vacinas",
        "Biodiversidade e classificação dos seres vivos", "Sustentabilidade e impactos ambientais"] },
      { nome: "Terra e Universo", topicos: [
        "Camadas da Terra e placas tectônicas", "Ciclo da água e clima", "Origem da vida e do Universo (noções)"] },
    ] },
];

// Níveis do jogo (XP). O nível N começa em 75 × N × (N − 1) XP.
const TITULOS = ["Recruta", "Explorador", "Aprendiz", "Calculista", "Cientista", "Inventor", "Astronauta",
  "Competidor", "Desafiante", "Estrategista", "Medalhista de Bronze", "Medalhista de Prata",
  "Medalhista de Ouro", "Mestre Olímpico", "Lenda"];
const ICONES_NIVEL = ["🐣", "🧭", "📘", "🧮", "🔬", "🛠", "🛰", "🏃", "⚔", "♟", "🥉", "🥈", "🥇", "🧠", "🏆"];
