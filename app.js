(function () {
  const startScreen = document.querySelector("#start-screen");
  const testScreen = document.querySelector("#test-screen");
  const resultScreen = document.querySelector("#result-screen");
  const startForm = document.querySelector("#start-form");
  const nameInput = document.querySelector("#person-name");
  const participantLabel = document.querySelector("#participant-label");
  const progressTitle = document.querySelector("#question-progress");
  const timerEl = document.querySelector("#timer");
  const progressFill = document.querySelector("#progress-fill");
  const typeEl = document.querySelector("#question-type");
  const titleEl = document.querySelector("#question-title");
  const promptEl = document.querySelector("#question-prompt");
  const visualStage = document.querySelector("#visual-stage");
  const optionsEl = document.querySelector("#options");
  const prevBtn = document.querySelector("#prev-btn");
  const nextBtn = document.querySelector("#next-btn");
  const restartBtn = document.querySelector("#restart-btn");
  const saveStatus = document.querySelector("#save-status");

  const state = {
    name: "",
    questions: [],
    answers: [],
    startedAt: null,
    current: 0,
    durationSeconds: 0,
    timerId: null,
    finished: false
  };

  startForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const count = Number(new FormData(startForm).get("questionCount"));
    startTest(nameInput.value.trim(), count);
  });

  prevBtn.addEventListener("click", () => {
    if (state.current > 0) {
      state.current -= 1;
      renderQuestion();
    }
  });

  nextBtn.addEventListener("click", () => {
    if (state.current === state.questions.length - 1) {
      finishTest("completed");
      return;
    }
    state.current += 1;
    renderQuestion();
  });

  restartBtn.addEventListener("click", () => {
    clearInterval(state.timerId);
    startForm.reset();
    nameInput.focus();
    showScreen(startScreen);
  });

  function startTest(name, count) {
    state.name = name;
    state.questions = pickQuestions(count);
    state.answers = Array(count).fill(null);
    state.startedAt = new Date();
    state.current = 0;
    state.durationSeconds = count * 60;
    state.finished = false;
    participantLabel.textContent = `Participante: ${state.name}`;
    showScreen(testScreen);
    renderQuestion();
    startTimer();
  }

  function pickQuestions(count) {
    const shuffled = [...window.IQ_QUESTION_BANK];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, count);
  }

  function startTimer() {
    clearInterval(state.timerId);
    tick();
    state.timerId = setInterval(() => {
      if (remainingSeconds() <= 0) {
        finishTest("timeout");
        return;
      }
      tick();
    }, 1000);
  }

  function remainingSeconds() {
    const elapsed = Math.floor((Date.now() - state.startedAt.getTime()) / 1000);
    return Math.max(0, state.durationSeconds - elapsed);
  }

  function tick() {
    const remaining = remainingSeconds();
    timerEl.textContent = formatTime(remaining);
    timerEl.parentElement.classList.toggle("is-low", remaining <= 60);
  }

  function renderQuestion() {
    const question = state.questions[state.current];
    progressTitle.textContent = `Pergunta ${state.current + 1} de ${state.questions.length}`;
    progressFill.style.width = `${((state.current + 1) / state.questions.length) * 100}%`;
    typeEl.textContent = question.typeLabel;
    titleEl.textContent = question.title;
    promptEl.textContent = question.prompt;
    visualStage.replaceChildren(renderVisual(question.visual));
    renderOptions(question);
    prevBtn.disabled = state.current === 0;
    nextBtn.textContent = state.current === state.questions.length - 1 ? "Finalizar" : "Próxima";
  }

  function renderOptions(question) {
    optionsEl.replaceChildren();
    question.options.forEach((option, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "option";
      if (state.answers[state.current] === index) button.classList.add("is-selected");
      button.appendChild(el("span", "letter", String.fromCharCode(65 + index)));
      if (option.visual) {
        const wrap = el("span", "option-visual", "");
        wrap.appendChild(renderShape(option.visual));
        button.appendChild(wrap);
      }
      const optionText = typeof option === "string" ? option : option.text;
      button.appendChild(el("span", "", optionText || "Figura apresentada"));
      button.addEventListener("click", () => {
        state.answers[state.current] = index;
        renderOptions(question);
      });
      optionsEl.appendChild(button);
    });
  }

  function renderVisual(visual) {
    if (visual.kind === "sequence") {
      const grid = el("div", "sequence", "");
      visual.items.forEach((item) => grid.appendChild(tile(item)));
      if (visual.missing) grid.appendChild(el("div", "tile missing", "?"));
      return grid;
    }
    if (visual.kind === "matrix") {
      const grid = el("div", "matrix", "");
      visual.items.forEach((item) => grid.appendChild(tile(item)));
      if (visual.missing) grid.appendChild(el("div", "tile missing", "?"));
      return grid;
    }
    if (visual.kind === "odd") {
      const grid = el("div", "odd-grid", "");
      visual.items.forEach((item, index) => {
        const cell = tile(item);
        cell.title = `Posição ${index + 1}`;
        grid.appendChild(cell);
      });
      return grid;
    }
    if (visual.kind === "numberLine") {
      const grid = el("div", "sequence", "");
      visual.items.forEach((number) => grid.appendChild(el("div", "tile", number)));
      grid.appendChild(el("div", "tile missing", "?"));
      return grid;
    }
    if (visual.kind === "logicCards") {
      const grid = el("div", "balance", "");
      const cards = el("div", "logic-card-stack", "");
      for (let i = 0; i < 3; i += 1) {
        cards.appendChild(el("span", `logic-card ${visual.colorClass}`, visual.name[0]));
      }
      grid.appendChild(cards);
      grid.appendChild(el("strong", "", `cartões ${visual.color}`));
      return grid;
    }
    if (visual.kind === "analogy") {
      const grid = el("div", "analogy", "");
      visual.words.forEach((word) => grid.appendChild(el("div", "tile", word)));
      return grid;
    }
    return el("div", "", "");
  }

  function tile(item) {
    const cell = el("div", "tile", "");
    cell.appendChild(renderShape(item));
    return cell;
  }

  function renderShape(item) {
    const node = el("span", `shape ${item.shape} ${item.color}`, "");
    node.style.setProperty("--rot", `${item.rotation || 0}deg`);
    return node;
  }

  function finishTest(reason) {
    if (state.finished) return;
    state.finished = true;
    clearInterval(state.timerId);
    const finishedAt = new Date();
    const correct = state.questions.reduce((sum, question, index) => {
      return sum + (state.answers[index] === question.answer ? 1 : 0);
    }, 0);
    const percent = Math.round((correct / state.questions.length) * 100);
    const iq = estimateIq(percent, state.questions.length, reason);
    const category = classifyIq(iq);
    const payload = {
      participant: state.name,
      startedAt: state.startedAt.toISOString(),
      finishedAt: finishedAt.toISOString(),
      finishReason: reason,
      questionCount: state.questions.length,
      durationLimitSeconds: state.durationSeconds,
      elapsedSeconds: Math.min(state.durationSeconds, Math.floor((finishedAt - state.startedAt) / 1000)),
      correct,
      percent,
      estimatedIq: iq,
      intelligenceCategory: category,
      answers: state.questions.map((question, index) => ({
        questionId: question.id,
        type: question.type,
        prompt: question.prompt,
        selectedOption: state.answers[index],
        correctOption: question.answer,
        isCorrect: state.answers[index] === question.answer
      }))
    };
    renderResult(payload);
    saveResult(payload);
  }

  function estimateIq(percent, count, reason) {
    const base = 70 + Math.round(percent * 0.6);
    const lengthBonus = count === 30 ? 5 : count === 20 ? 2 : 0;
    const timeoutPenalty = reason === "timeout" ? 4 : 0;
    return Math.max(70, Math.min(145, base + lengthBonus - timeoutPenalty));
  }

  function classifyIq(iq) {
    if (iq >= 115) return "Inteligente";
    if (iq >= 90) return "Mediano";
    return "Pouco inteligente";
  }

  function renderResult(payload) {
    document.querySelector("#score-percent").textContent = `${payload.percent}%`;
    document.querySelector("#result-title").textContent = `${payload.participant}, seu resultado está pronto`;
    document.querySelector("#result-summary").textContent =
      payload.finishReason === "timeout"
        ? "O tempo terminou e o teste foi encerrado automaticamente. Este resultado é uma estimativa informal, não um laudo psicológico."
        : "Teste concluído. Este resultado é uma estimativa informal baseada no desempenho neste conjunto de perguntas.";
    document.querySelector("#iq-score").textContent = payload.estimatedIq;
    document.querySelector("#iq-category").textContent = payload.intelligenceCategory;
    document.querySelector("#correct-count").textContent = `${payload.correct}/${payload.questionCount}`;
    document.querySelector("#time-used").textContent = formatTime(payload.elapsedSeconds);
    saveStatus.textContent = "Salvando resultado em JSON...";
    showScreen(resultScreen);
  }

  async function saveResult(payload) {
    try {
      const endpoint = window.IQ_APP_CONFIG?.saveEndpoint || "save_result.php";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error || "Falha ao salvar.");
      saveStatus.textContent = `Resultado salvo em ${result.file}.`;
    } catch (error) {
      localStorage.setItem(`iq-result-${Date.now()}`, JSON.stringify(payload));
      saveStatus.textContent = "Não consegui gravar no servidor; salvei uma cópia no navegador.";
    }
  }

  function showScreen(screen) {
    [startScreen, testScreen, resultScreen].forEach((item) => item.classList.remove("is-active"));
    screen.classList.add("is-active");
  }

  function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
    const rest = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${rest}`;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = text;
    return node;
  }
}());
