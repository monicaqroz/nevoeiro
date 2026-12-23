// Planner de Olimpíadas de Matemática — Ensino Médio (1ª, 2ª e 3ª série).
// Cada tópico é ["nome", série], onde série (1, 2 ou 3) indica quando o conteúdo costuma aparecer na escola.
// Para incluir um tópico novo, acrescente no FIM da lista "topicos" do assunto
// (não mude a ordem dos que já existem: o código de cada tópico depende da posição).
// "quando" é só uma referência de anos anteriores: a data oficial é cadastrada na aba "Olimpíadas & datas".

const OLIMPIADAS = [
  { id: "obmep", sigla: "OBMEP", nome: "Olimpíada Brasileira de Matemática das Escolas Públicas e Privadas",
    nivel: "Nível 3 • Ensino Médio", area: "Matemática", cor: "#ebc94e", icone: "➗",
    site: "https://www.obmep.org.br",
    quando: "Em anos anteriores: inscrição pela escola até março, 1ª fase (objetiva) por volta de junho e 2ª fase (discursiva) por volta de outubro.",
    links: [["Provas e soluções", "https://www.obmep.org.br/provas.htm"], ["Banco de questões", "https://www.obmep.org.br/banco.htm"],
      ["Portal da Matemática (videoaulas)", "https://portaldaobmep.impa.br"]],
    assuntos: [
      { nome: "Números e aritmética", topicos: [
        ["Divisibilidade, números primos e fatoração", 1], ["MDC, MMC e algoritmo de Euclides", 1],
        ["Restos e congruências (aritmética modular)", 1], ["Paridade e problemas com restos", 1],
        ["Sistemas de numeração e problemas com algarismos", 1], ["Equações diofantinas lineares", 2],
        ["Pequeno Teorema de Fermat (noções)", 2]] },
      { nome: "Álgebra e funções", topicos: [
        ["Produtos notáveis e fatoração", 1], ["Equações, sistemas e problemas", 1], ["Função afim", 1],
        ["Função quadrática: raízes, vértice e máximo/mínimo", 1], ["Função exponencial e logaritmo", 1],
        ["Progressões aritméticas e geométricas", 1], ["Desigualdades: MA ≥ MG", 2], ["Sequências e recorrências", 2],
        ["Polinômios e relações de Girard", 3], ["Números complexos (noções)", 3]] },
      { nome: "Geometria plana", topicos: [
        ["Semelhança de triângulos e Teorema de Tales", 1], ["Pitágoras e relações métricas no triângulo retângulo", 1],
        ["Trigonometria no triângulo retângulo", 1], ["Áreas e razão entre áreas", 1],
        ["Circunferência: ângulos inscritos e arcos", 1], ["Lei dos senos e lei dos cossenos", 2],
        ["Pontos notáveis do triângulo", 2], ["Polígonos inscritos e circunscritos", 2], ["Potência de ponto", 2]] },
      { nome: "Geometria espacial e analítica", topicos: [
        ["Visão espacial, vistas e planificações", 1], ["Prismas e pirâmides", 2], ["Cilindro, cone e esfera", 2],
        ["Geometria analítica: ponto, reta e distâncias", 3], ["Circunferência no plano cartesiano", 3]] },
      { nome: "Contagem e probabilidade", topicos: [
        ["Princípio da casa dos pombos", 1], ["Princípios multiplicativo e aditivo", 2], ["Permutações (inclusive com repetição)", 2],
        ["Combinações e triângulo de Pascal", 2], ["Binômio de Newton", 2], ["Contagem pelo complemento e por bijeção", 2],
        ["Probabilidade e probabilidade condicional", 2]] },
      { nome: "Lógica e resolução de problemas", topicos: [
        ["Problemas de lógica e raciocínio", 1], ["Invariantes e colorações", 1], ["Jogos e estratégias vencedoras", 1],
        ["Indução finita", 2], ["2ª fase: escrever a solução completa e justificada", 1]] },
    ] },

  { id: "obm", sigla: "OBM", nome: "Olimpíada Brasileira de Matemática",
    nivel: "Nível 3 • Ensino Médio • por convite", area: "Matemática", cor: "#5fb3d9", icone: "🏛",
    site: "https://www.obm.org.br",
    quando: "Participação por convite: em anos anteriores, foram convidados os ~300 melhores do nível na OBMEP do ano anterior, medalhistas da OBM e premiados de olimpíadas regionais. Prova discursiva em 2 dias (3 questões por dia, 4h30 cada), por volta de setembro/outubro.",
    links: [],
    assuntos: [
      { nome: "Teoria dos números", topicos: [
        ["Congruências e inversos módulo n", 1], ["Teoremas de Fermat e Euler", 2], ["Equações diofantinas (não lineares)", 2],
        ["Ordem de um número módulo n", 3], ["Função maior inteiro e fórmula de Legendre", 2], ["Quadrados perfeitos e restos quadráticos", 2]] },
      { nome: "Álgebra", topicos: [
        ["Desigualdades: MA-MG, Cauchy-Schwarz e rearranjo", 2], ["Polinômios: raízes, divisibilidade e Girard", 3],
        ["Equações funcionais", 3], ["Sequências, recorrências e somas telescópicas", 2], ["Indução em problemas de álgebra", 2]] },
      { nome: "Geometria", topicos: [
        ["Arco capaz e quadriláteros cíclicos", 1], ["Potência de ponto e eixo radical", 2], ["Teoremas de Ceva e Menelaus", 2],
        ["Homotetia e semelhança", 2], ["Trigonometria aplicada à geometria", 2], ["Geometria analítica e vetores em problemas", 3],
        ["Inversão (noções)", 3]] },
      { nome: "Combinatória", topicos: [
        ["Casa dos pombos (versões avançadas)", 1], ["Invariantes e semi-invariantes", 1], ["Princípio do extremo", 2],
        ["Contagem dupla e bijeções", 2], ["Grafos: noções e problemas", 2], ["Jogos combinatórios", 2], ["Recursão em contagem", 3]] },
      { nome: "Escrita de soluções", topicos: [
        ["Como escrever uma demonstração", 1], ["Demonstração por absurdo e contraexemplo", 1],
        ["Gestão do tempo numa prova de 4h30", 1]] },
    ] },

  { id: "canguru", sigla: "Canguru", de: "do", nome: "Canguru de Matemática Brasil",
    niveis: ["Nível J • 1ª e 2ª série", "Nível J • 1ª e 2ª série", "Nível S • 3ª série"], area: "Matemática", cor: "#df6d35", icone: "🦘",
    site: "https://www.cangurudematematicabrasil.com.br",
    quando: "Inscrição feita pela escola. Em anos anteriores: prova objetiva por volta de março (30 questões de 3, 4 e 5 pontos, até 1h40).",
    links: [],
    assuntos: [
      { nome: "Raciocínio lógico", topicos: [
        ["Quebra-cabeças lógicos", 1], ["Padrões e sequências", 1], ["Problemas de ordem e posição", 1], ["Verdade e mentira", 1]] },
      { nome: "Geometria visual e espacial", topicos: [
        ["Áreas por decomposição de figuras", 1], ["Visão espacial: cubos, dados e vistas", 1], ["Dobraduras e planificações", 1],
        ["Ângulos, polígonos e circunferência", 1], ["Sólidos geométricos e volumes", 2], ["Trigonometria em problemas rápidos", 2]] },
      { nome: "Números, álgebra e funções", topicos: [
        ["Divisibilidade e algarismos", 1], ["Frações, porcentagem e médias", 1], ["Equações e sistemas em problemas", 1],
        ["Funções e gráficos", 1], ["Potências, exponenciais e logaritmos", 1], ["Progressões", 1], ["Polinômios", 3]] },
      { nome: "Contagem e probabilidade", topicos: [
        ["Contagem de caminhos e figuras", 1], ["Combinações e arranjos", 2], ["Probabilidade", 2]] },
      { nome: "Estratégia de prova", topicos: [
        ["Eliminar alternativas e testar valores", 1], ["Gestão do tempo (questões de 3, 4 e 5 pontos)", 1],
        ["Quando vale a pena chutar (pontuação)", 1]] },
    ] },
];

// Níveis do jogo (XP). O nível N começa em 75 × N × (N − 1) XP.
const TITULOS = ["Recruta", "Explorador", "Aprendiz", "Calculista", "Algebrista", "Geômetra", "Analista",
  "Competidor", "Desafiante", "Estrategista", "Medalhista de Bronze", "Medalhista de Prata",
  "Medalhista de Ouro", "Mestre Olímpico", "Lenda"];
const ICONES_NIVEL = ["🐣", "🧭", "📘", "🧮", "✖", "📐", "📈", "🏃", "⚔", "♟", "🥉", "🥈", "🥇", "🧠", "🏆"];
