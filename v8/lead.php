<?php
// Приймає заявку з калькулятора й передає її Telegram-боту в групу менеджерів.
// Токен бота й номер групи лежать у lead-config.php (зразок — lead-config.example.php), у git він не потрапляє.
declare(strict_types=1);

function respond(int $status, bool $ok): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => $ok]);
    exit;
}

function field(string $name): string
{
    $value = $_POST[$name] ?? '';
    return is_string($value) ? trim($value) : '';
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') respond(405, false);
if (field('website') !== '') respond(200, true);      // приховане поле заповнюють лише спам-роботи

$phone = field('phone');
$name = mb_substr(preg_replace('/\s+/u', ' ', field('name')) ?? '', 0, 60);
if ($name === '' || !preg_match('/^\+\d{10,15}$/', $phone)) respond(422, false);

$configFile = __DIR__ . '/lead-config.php';
if (!is_file($configFile)) { error_log('lead: немає lead-config.php'); respond(503, false); }
$config = require $configFile;

$text = "🏠 Нова заявка з сайту\nІм’я: {$name}\nТелефон: {$phone}\n\n" . mb_substr(field('summary'), 0, 2500);

$request = curl_init(($config['api'] ?? 'https://api.telegram.org') . "/bot{$config['token']}/sendMessage");
curl_setopt_array($request, [
    CURLOPT_POSTFIELDS => ['chat_id' => $config['chat_id'], 'text' => $text],
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 10,
]);
$answer = curl_exec($request);
$delivered = is_string($answer) && (json_decode($answer, true)['ok'] ?? false) === true;
if (!$delivered) error_log('lead: Telegram не прийняв заявку: ' . (is_string($answer) ? $answer : curl_error($request)));

respond($delivered ? 200 : 502, $delivered);
