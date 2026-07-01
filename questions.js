(function () {
  const shapes = ["circle", "square", "triangle", "diamond", "ring", "bar"];
  const colors = ["c-red", "c-blue", "c-green", "c-gold", "c-violet"];
  const typeLabels = {
    visual_sequence: "Padrões visuais",
    visual_matrix: "Matriz abstrata",
    odd_one: "Atenção visual",
    numeric: "Raciocínio numérico",
    logic: "Raciocínio lógico",
    verbal: "Raciocínio verbal"
  };

  function shape(index) {
    return {
      shape: shapes[index % shapes.length],
      color: colors[Math.floor(index / shapes.length) % colors.length],
      rotation: (index * 45) % 180
    };
  }

  function makeVisualSequence(id, seed) {
    const step = (seed % 4) + 1;
    const start = seed % shapes.length;
    const items = Array.from({ length: 5 }, (_, i) => shape(start + i * step + seed));
    const answer = items[4];
    const shown = items.slice(0, 4);
    const options = [answer, shape(seed + 11), shape(seed + 17), shape(seed + 23)];
    return {
      id: `VS-${id}`,
      type: "visual_sequence",
      title: "Complete a sequência visual",
      prompt: "Observe a regra de mudança das figuras e escolha a peça que vem a seguir.",
      visual: { kind: "sequence", items: shown, missing: true },
      options: shuffleOptions(options, 0, seed),
      answer: null
    };
  }

  function makeMatrix(id, seed) {
    const base = seed % shapes.length;
    const cells = [];
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 3; c += 1) {
        cells.push(shape(base + r + c + seed));
      }
    }
    const answer = cells[8];
    const visible = cells.slice(0, 8);
    const options = [answer, shape(seed + 5), shape(seed + 13), shape(seed + 21)];
    return {
      id: `MX-${id}`,
      type: "visual_matrix",
      title: "Resolva a matriz 3 x 3",
      prompt: "Cada linha e coluna segue uma progressão. Escolha a figura que completa o último espaço.",
      visual: { kind: "matrix", items: visible, missing: true },
      options: shuffleOptions(options, 0, seed + 3),
      answer: null
    };
  }

  function makeOddOne(id, seed) {
    const common = shape(seed);
    const odd = { ...common, shape: shapes[(shapes.indexOf(common.shape) + 2) % shapes.length] };
    const position = seed % 6;
    const items = Array.from({ length: 6 }, (_, i) => i === position ? odd : { ...common, rotation: (common.rotation + i * 30) % 180 });
    return {
      id: `OD-${id}`,
      type: "odd_one",
      title: "Encontre o elemento diferente",
      prompt: "Cinco peças pertencem ao mesmo grupo. Qual posição contém a peça que quebra o padrão?",
      visual: { kind: "odd", items },
      options: ["Posição 1", "Posição 2", "Posição 3", "Posição 4", "Posição 5", "Posição 6"].map((text, index) => ({ text, value: index })),
      answer: position
    };
  }

  function makeNumeric(id, seed) {
    const families = [
      () => {
        const a = seed % 7 + 2;
        const d = seed % 5 + 2;
        const seq = [a, a + d, a + d * 2, a + d * 3, a + d * 4];
        return [seq.slice(0, 4), seq[4], `A diferença entre os termos é constante.`];
      },
      () => {
        const a = seed % 4 + 2;
        const seq = [a, a * 2, a * 4, a * 8, a * 16];
        return [seq.slice(0, 4), seq[4], `Cada termo dobra o anterior.`];
      },
      () => {
        const a = seed % 5 + 1;
        const seq = [a + 1, a + 3, a + 6, a + 10, a + 15];
        return [seq.slice(0, 4), seq[4], `As diferenças crescem de 1 em 1.`];
      },
      () => {
        const a = seed % 6 + 2;
        const seq = [a, a + 1, (a + 1) * 2, (a + 1) * 2 + 3, ((a + 1) * 2 + 3) * 2];
        return [seq.slice(0, 4), seq[4], `Alterna somar número ímpar e multiplicar por 2.`];
      }
    ];
    const [shown, answer, hint] = families[seed % families.length]();
    const options = [answer, answer + seed % 9 + 2, Math.max(1, answer - (seed % 7 + 2)), answer + 11];
    return {
      id: `NM-${id}`,
      type: "numeric",
      title: `Qual número continua a série?`,
      prompt: `${shown.join(", ")}, ?`,
      visual: { kind: "numberLine", items: shown },
      options: shuffleOptions(options.map(String), 0, seed + 7),
      answer: null,
      explanation: hint
    };
  }

  function makeLogic(id, seed) {
    const names = ["Ana", "Beto", "Caio", "Dina", "Elisa", "Fábio"];
    const colorsText = [
      { singular: "azul", plural: "azuis", className: "logic-blue" },
      { singular: "verde", plural: "verdes", className: "logic-green" },
      { singular: "vermelho", plural: "vermelhos", className: "logic-red" },
      { singular: "amarelo", plural: "amarelos", className: "logic-gold" },
      { singular: "roxo", plural: "roxos", className: "logic-violet" },
      { singular: "branco", plural: "brancos", className: "logic-white" }
    ];
    const a = names[seed % names.length];
    const b = names[(seed + 2) % names.length];
    const color = colorsText[seed % colorsText.length];
    return {
      id: `LG-${id}`,
      type: "logic",
      title: "Dedução lógica",
      prompt: `Todos os cartões de ${a} são ${color.plural}. ${b} recebeu um cartão de ${a}. O que podemos concluir?`,
      visual: { kind: "logicCards", name: a, color: color.plural, colorClass: color.className },
      options: shuffleOptions([
        `O cartão de ${b} é ${color.singular}.`,
        `${b} possui todos os cartões de ${a}.`,
        `Nenhum cartão de ${a} é ${color.singular}.`,
        `Não é possível saber a cor do cartão.`
      ], 0, seed + 17),
      answer: null
    };
  }

  function makeVerbal(id, seed) {
    const pairs = [
      ["Médico", "hospital", "professor", "escola"],
      ["Livro", "leitura", "garfo", "alimentação"],
      ["Semente", "árvore", "ovo", "ave"],
      ["Relógio", "tempo", "termômetro", "temperatura"],
      ["Pincel", "pintura", "teclado", "digitação"],
      ["Mapa", "orientação", "bússola", "direção"],
      ["Martelo", "prego", "chave", "parafuso"],
      ["Sol", "dia", "lua", "noite"]
    ];
    const p = pairs[seed % pairs.length];
    const options = shuffleOptions([p[3], p[1], p[0], p[2]], 0, seed + 11);
    return {
      id: `VB-${id}`,
      type: "verbal",
      title: "Analogia verbal",
      prompt: `${p[0]} está para ${p[1]} assim como ${p[2]} está para:`,
      visual: { kind: "analogy", words: [p[0], p[1], p[2], "?"] },
      options,
      answer: null
    };
  }

  function shuffleOptions(options, answerIndex, seed) {
    const normalized = options.map((option, index) => ({
      text: typeof option === "string" ? option : option.text || "",
      visual: typeof option === "object" && !("text" in option) ? option : null,
      value: "value" in Object(option) ? option.value : index,
      isCorrect: index === answerIndex
    }));
    for (let i = normalized.length - 1; i > 0; i -= 1) {
      const j = (seed + i * 7) % (i + 1);
      [normalized[i], normalized[j]] = [normalized[j], normalized[i]];
    }
    return normalized;
  }

  function buildQuestionBank() {
    const bank = [];
    let id = 1;
    for (let i = 0; i < 40; i += 1) bank.push(makeVisualSequence(id++, i));
    for (let i = 0; i < 40; i += 1) bank.push(makeMatrix(id++, i + 40));
    for (let i = 0; i < 30; i += 1) bank.push(makeOddOne(id++, i + 80));
    for (let i = 0; i < 35; i += 1) bank.push(makeNumeric(id++, i + 110));
    for (let i = 0; i < 25; i += 1) bank.push(makeLogic(id++, i + 145));
    for (let i = 0; i < 30; i += 1) bank.push(makeVerbal(id++, i + 170));
    return bank.map((question) => {
      if (question.answer === null) {
        question.answer = question.options.findIndex((option) => option.isCorrect);
      }
      question.typeLabel = typeLabels[question.type];
      return question;
    });
  }

  window.IQ_QUESTION_BANK = buildQuestionBank();
}());
