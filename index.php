<?php
declare(strict_types=1);

require __DIR__ . '/config.php';

$questionOptions = iq_question_options();
$publicConfig = iq_public_config();
?>
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= iq_h(IQ_APP_NAME) ?></title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main class="shell">
    <nav class="top-nav" aria-label="Navegacao principal">
      <strong><?= iq_h(IQ_APP_NAME) ?></strong>
      <a href="resultados.php">Resultados salvos</a>
    </nav>

    <section id="start-screen" class="screen is-active">
      <div class="intro">
        <p class="eyebrow">Avalia&ccedil;&atilde;o informal</p>
        <h1><?= iq_h(IQ_APP_NAME) ?></h1>
        <p class="lead">Racioc&iacute;nio l&oacute;gico, padr&otilde;es visuais, s&eacute;ries num&eacute;ricas e analogias verbais em uma prova cronometrada.</p>
      </div>

      <form id="start-form" class="start-form">
        <label>
          Nome da pessoa
          <input id="person-name" name="personName" type="text" autocomplete="name" required maxlength="80" placeholder="Digite o nome">
        </label>

        <fieldset>
          <legend>Quantidade de perguntas</legend>
          <div class="choice-grid">
            <?php foreach ($questionOptions as $count => $minutes): ?>
              <label class="choice">
                <input type="radio" name="questionCount" value="<?= (int) $count ?>" <?= $count === 10 ? 'checked' : '' ?>>
                <span><?= (int) $count ?></span>
                <small><?= (int) $minutes ?> min</small>
              </label>
            <?php endforeach; ?>
          </div>
        </fieldset>

        <button type="submit" class="primary">Iniciar teste</button>
      </form>
    </section>

    <section id="test-screen" class="screen">
      <header class="test-header">
        <div>
          <p id="participant-label" class="muted"></p>
          <h2 id="question-progress"></h2>
        </div>
        <div class="timer" aria-live="polite">
          <span>Tempo</span>
          <strong id="timer">00:00</strong>
        </div>
      </header>

      <div class="progress-bar" aria-hidden="true">
        <span id="progress-fill"></span>
      </div>

      <article class="question-panel">
        <div>
          <p id="question-type" class="tag"></p>
          <h3 id="question-title"></h3>
          <p id="question-prompt" class="prompt"></p>
        </div>
        <div id="visual-stage" class="visual-stage"></div>
        <div id="options" class="options"></div>
      </article>

      <footer class="test-actions">
        <button id="prev-btn" type="button" class="secondary">Anterior</button>
        <button id="next-btn" type="button" class="primary">Pr&oacute;xima</button>
      </footer>
    </section>

    <section id="result-screen" class="screen">
      <div class="result-layout">
        <div class="score-circle">
          <span id="score-percent">0%</span>
          <small>acertos</small>
        </div>
        <div>
          <p class="eyebrow">Resultado final</p>
          <h2 id="result-title"></h2>
          <p id="result-summary" class="lead"></p>
          <dl class="stats">
            <div><dt>QI estimado</dt><dd id="iq-score"></dd></div>
            <div><dt>Classifica&ccedil;&atilde;o</dt><dd id="iq-category"></dd></div>
            <div><dt>Acertos</dt><dd id="correct-count"></dd></div>
            <div><dt>Tempo usado</dt><dd id="time-used"></dd></div>
          </dl>
          <p id="save-status" class="muted"></p>
          <div class="button-row">
            <button id="restart-btn" type="button" class="primary">Fazer novo teste</button>
            <a class="secondary link-button" href="resultados.php">Ver resultados salvos</a>
          </div>
        </div>
      </div>
    </section>
  </main>

  <script>
    window.IQ_APP_CONFIG = <?= json_encode($publicConfig, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) ?>;
  </script>
  <script src="questions.js"></script>
  <script src="app.js"></script>
</body>
</html>
