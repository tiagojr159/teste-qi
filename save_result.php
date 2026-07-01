<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'error' => 'Metodo nao permitido.']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);

if (!is_array($data)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'JSON invalido.']);
    exit;
}

$required = ['participant', 'startedAt', 'finishedAt', 'questionCount', 'correct', 'percent', 'estimatedIq', 'answers'];
foreach ($required as $field) {
    if (!array_key_exists($field, $data)) {
        http_response_code(422);
        echo json_encode(['ok' => false, 'error' => "Campo obrigatorio ausente: {$field}."]);
        exit;
    }
}

$participant = preg_replace('/[^a-zA-Z0-9_-]+/', '_', (string) $data['participant']);
$participant = trim($participant, '_') ?: 'participante';
$dir = __DIR__ . DIRECTORY_SEPARATOR . 'data' . DIRECTORY_SEPARATOR . 'results';

if (!is_dir($dir) && !mkdir($dir, 0775, true)) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Nao foi possivel criar a pasta de resultados.']);
    exit;
}

$fileName = date('Ymd_His') . '_' . $participant . '_' . bin2hex(random_bytes(3)) . '.json';
$filePath = $dir . DIRECTORY_SEPARATOR . $fileName;
$publicPath = 'data/results/' . $fileName;
$json = json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

if ($json === false || file_put_contents($filePath, $json . PHP_EOL, LOCK_EX) === false) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Nao foi possivel salvar o resultado.']);
    exit;
}

echo json_encode(['ok' => true, 'file' => $publicPath], JSON_UNESCAPED_SLASHES);
