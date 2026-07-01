<?php
declare(strict_types=1);

require __DIR__ . '/config.php';

function iq_classify_score(int $iq): string
{
    if ($iq >= 115) {
        return 'Inteligente';
    }

    if ($iq >= 90) {
        return 'Mediano';
    }

    return 'Pouco inteligente';
}

$files = iq_result_files();
$results = [];

foreach ($files as $file) {
    $data = iq_read_result($file);
    if ($data === null) {
        continue;
    }

    $results[] = [
        'file' => basename($file),
        'participant' => (string) ($data['participant'] ?? 'Participante'),
        'finishedAt' => (string) ($data['finishedAt'] ?? ''),
        'questionCount' => (int) ($data['questionCount'] ?? 0),
        'correct' => (int) ($data['correct'] ?? 0),
        'percent' => (int) ($data['percent'] ?? 0),
        'estimatedIq' => (int) ($data['estimatedIq'] ?? 0),
        'intelligenceCategory' => (string) ($data['intelligenceCategory'] ?? iq_classify_score((int) ($data['estimatedIq'] ?? 0))),
        'finishReason' => (string) ($data['finishReason'] ?? 'completed'),
    ];
}
?>
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Resultados salvos - <?= iq_h(IQ_APP_NAME) ?></title>
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main class="shell">
    <nav class="top-nav" aria-label="Navegacao principal">
      <strong>Resultados salvos</strong>
      <a href="index.php">Novo teste</a>
    </nav>

    <section class="page-panel">
      <p class="eyebrow">Historico em JSON</p>
      <h1>Resultados salvos</h1>
      <p class="lead">Cada teste finalizado pelo navegador grava um arquivo JSON em <code>data/results</code>.</p>
      <div class="legend-row" aria-label="Legenda de classificacao">
        <span class="legend-badge legend-inteligente">Inteligente</span>
        <span class="legend-badge legend-mediano">Mediano</span>
        <span class="legend-badge legend-pouco">Pouco inteligente</span>
      </div>

      <?php if ($results === []): ?>
        <p class="empty-state">Ainda nao existe nenhum resultado salvo.</p>
      <?php else: ?>
        <div class="table-wrap">
          <table class="results-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Data</th>
                <th>Perguntas</th>
                <th>Acertos</th>
                <th>QI</th>
                <th>Classificacao</th>
                <th>Status</th>
                <th>JSON</th>
              </tr>
            </thead>
            <tbody>
              <?php foreach ($results as $result): ?>
                <tr>
                  <td><?= iq_h($result['participant']) ?></td>
                  <td><?= iq_h($result['finishedAt']) ?></td>
                  <td><?= $result['questionCount'] ?></td>
                  <td><?= $result['correct'] ?> / <?= $result['questionCount'] ?> (<?= $result['percent'] ?>%)</td>
                  <td><?= $result['estimatedIq'] ?></td>
                  <td><span class="legend-badge <?= $result['intelligenceCategory'] === 'Inteligente' ? 'legend-inteligente' : ($result['intelligenceCategory'] === 'Mediano' ? 'legend-mediano' : 'legend-pouco') ?>"><?= iq_h($result['intelligenceCategory']) ?></span></td>
                  <td><?= $result['finishReason'] === 'timeout' ? 'Tempo esgotado' : 'Concluido' ?></td>
                  <td><a href="data/results/<?= rawurlencode($result['file']) ?>" target="_blank" rel="noopener">Abrir</a></td>
                </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </div>
      <?php endif; ?>
    </section>
  </main>
</body>
</html>
