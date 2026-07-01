<?php
declare(strict_types=1);

const IQ_APP_NAME = 'Teste de QI Interativo';
const IQ_RESULT_DIR = __DIR__ . DIRECTORY_SEPARATOR . 'data' . DIRECTORY_SEPARATOR . 'results';

function iq_question_options(): array
{
    return [
        10 => 10,
        20 => 20,
        30 => 30,
    ];
}

function iq_public_config(): array
{
    return [
        'appName' => IQ_APP_NAME,
        'saveEndpoint' => 'save_result.php',
        'resultListUrl' => 'resultados.php',
        'questionOptions' => iq_question_options(),
    ];
}

function iq_result_files(): array
{
    if (!is_dir(IQ_RESULT_DIR)) {
        return [];
    }

    $files = glob(IQ_RESULT_DIR . DIRECTORY_SEPARATOR . '*.json') ?: [];
    usort($files, static fn (string $a, string $b): int => filemtime($b) <=> filemtime($a));

    return $files;
}

function iq_read_result(string $filePath): ?array
{
    $json = file_get_contents($filePath);
    if ($json === false) {
        return null;
    }

    $data = json_decode($json, true);
    return is_array($data) ? $data : null;
}

function iq_h(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}
