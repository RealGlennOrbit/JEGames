<?php
/* JEGames familjesynk: tar emot och lämnar ut familjens sparade spel, spelare och speltid.
   Bara den som har familjekoden kommer in. Allt sparas i mappen data, som ingen kan öppna direkt.
   Installeras med installera.php, som skapar config.php med ett kontrollvärde av koden. */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

const JSON_FLAGGOR = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE;
const HUVUD = "<?php exit; ?>\n";   // gör att datafilerna inte kan läsas även om mappens spärr skulle saknas

function svar(int $status, array $data): void {
  http_response_code($status);
  echo json_encode($data, JSON_FLAGGOR);
  exit;
}
function lasJson(string $text): array {
  $p = strpos($text, "\n");
  $d = json_decode($p === false ? '' : substr($text, $p + 1), true, 512, JSON_INVALID_UTF8_SUBSTITUTE);
  return is_array($d) ? $d : [];
}
function lasFil(string $fil): array {
  return is_file($fil) ? lasJson((string) file_get_contents($fil)) : [];
}
function skrivFil(string $fil, array $d): void {
  $j = json_encode($d, JSON_FLAGGOR);
  if ($j !== false) file_put_contents($fil, HUVUD . $j, LOCK_EX);
}
$arr = function ($v): array { return is_array($v) ? $v : []; };

if (!is_file(__DIR__ . '/config.php')) svar(503, ['ok' => false, 'fel' => 'Synken är inte installerad än. Öppna installera.php först.']);
require __DIR__ . '/config.php';

$ursprung = $_SERVER['HTTP_ORIGIN'] ?? '';
$tillaten = $ursprung !== '' && in_array($ursprung, URSPRUNG, true);
if ($tillaten) { header('Access-Control-Allow-Origin: ' . $ursprung); header('Vary: Origin'); }
$metod = $_SERVER['REQUEST_METHOD'] ?? '';
if ($metod === 'OPTIONS') {
  header('Access-Control-Allow-Methods: POST');
  header('Access-Control-Allow-Headers: Content-Type');
  header('Access-Control-Max-Age: 86400');
  http_response_code(204);
  exit;
}
if ($metod !== 'POST') svar(405, ['ok' => false, 'fel' => 'Den här adressen används av JEGames-portalen.']);
if ($ursprung !== '' && !$tillaten) svar(403, ['ok' => false, 'fel' => 'Den här sidan får inte använda synken.']);

$mapp = __DIR__ . '/data';
if (!is_dir($mapp) && !mkdir($mapp, 0700)) svar(500, ['ok' => false, 'fel' => 'Kunde inte skapa mappen data på servern.']);

/* ---------- spärr mot gissningar: tio fel på en kvart från samma adress ---------- */
$sparrFil = $mapp . '/sparr.json.php';
$ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . '|jegames');
$tid = time();
$sparr = lasFil($sparrFil);
foreach ($sparr as $k => $v) if (!is_array($v) || ($v['t'] ?? 0) < $tid - 900) unset($sparr[$k]);
if ((int) ($sparr[$ip]['n'] ?? 0) >= 10) svar(429, ['ok' => false, 'fel' => 'För många fel familjekoder. Vänta en kvart och försök igen.']);

$raw = file_get_contents('php://input');
if ($raw === false || $raw === '') svar(400, ['ok' => false, 'fel' => 'Tomt anrop.']);
if (strlen($raw) > 60 * 1024 * 1024) svar(413, ['ok' => false, 'fel' => 'För mycket data på en gång.']);
$in = json_decode($raw, true, 512, JSON_INVALID_UTF8_SUBSTITUTE);
if (!is_array($in)) svar(400, ['ok' => false, 'fel' => 'Anropet gick inte att läsa.']);

$kod = $in['kod'] ?? null;
if (!is_string($kod) || !password_verify($kod, KOD_HASH)) {
  $sparr[$ip] = ['n' => (int) ($sparr[$ip]['n'] ?? 0) + 1, 't' => $tid];
  skrivFil($sparrFil, $sparr);
  sleep(1);
  svar(403, ['ok' => false, 'fel' => 'Fel familjekod.']);
}
if (isset($sparr[$ip])) { unset($sparr[$ip]); skrivFil($sparrFil, $sparr); }

/* ---------- familjens data, låst medan den ändras ---------- */
$fil = $mapp . '/familj.json.php';
$fp = fopen($fil, 'c+');
if (!$fp) svar(500, ['ok' => false, 'fel' => 'Kunde inte öppna datafilen på servern.']);
flock($fp, LOCK_EX);
$text = (string) stream_get_contents($fp);
$doc = lasJson($text) + ['v' => 1, 'instT' => 0, 'inst' => null, 'tid' => [], 'spel' => []];
$doc['tid'] = $arr($doc['tid']);
$doc['spel'] = $arr($doc['spel']);
$ms = (int) floor(microtime(true) * 1000);

if (!empty($in['titta'])) {
  flock($fp, LOCK_UN); fclose($fp);
  svar(200, ['ok' => true, 'tom' => $doc['inst'] === null, 'inst' => $doc['inst'], 'instT' => $doc['instT']]);
}

$andrat = false;
// nollställd speltid
foreach ($arr($in['ops'] ?? null) as $op) {
  if (is_array($op) && ($op['typ'] ?? '') === 'noll' && is_string($op['pid'] ?? null)) {
    $doc['tid'][$op['pid']] = ['a' => [], 'e' => []];
    $andrat = true;
  }
}
// spelad tid och extratid läggs till, så att flera enheter kan räkna samtidigt
$vant = $arr($in['vant'] ?? null);
foreach (['anv' => 'a', 'ext' => 'e'] as $inNyckel => $docNyckel) {
  foreach ($arr($vant[$inNyckel] ?? null) as $pid => $dagar) {
    foreach ($arr($dagar) as $dag => $sek) {
      $dag = (string) $dag; $sek = (float) $sek;
      if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $dag) || $sek <= 0 || $sek > 7 * 86400) continue;
      $pid = (string) $pid;
      if (!isset($doc['tid'][$pid]) || !is_array($doc['tid'][$pid])) $doc['tid'][$pid] = ['a' => [], 'e' => []];
      $lista = $arr($doc['tid'][$pid][$docNyckel] ?? null);
      $lista[$dag] = round((float) ($lista[$dag] ?? 0) + $sek, 1);
      $doc['tid'][$pid][$docNyckel] = $lista;
      $andrat = true;
    }
  }
}
$gammal = date('Y-m-d', $tid - 30 * 86400);
foreach ($doc['tid'] as $pid => $t) {
  foreach (['a', 'e'] as $n) {
    $lista = $arr($t[$n] ?? null);
    foreach (array_keys($lista) as $dag) if ((string) $dag < $gammal) unset($lista[$dag]);
    $doc['tid'][$pid][$n] = $lista;
  }
}
// inställningarna: PIN-kod, spelare, gränser och val. Den som sparar senast gäller.
if (isset($in['inst']) && is_string($in['inst']) && strlen($in['inst']) < 4 * 1024 * 1024) {
  $doc['inst'] = $in['inst'];
  $doc['instT'] = $ms;
  $andrat = true;
  if (isset($in['pids']) && is_array($in['pids'])) {
    $pids = array_map('strval', $in['pids']);
    foreach (array_keys($doc['spel']) as $p) if (!in_array((string) $p, $pids, true)) unset($doc['spel'][$p]);
    foreach (array_keys($doc['tid']) as $p) if (!in_array((string) $p, $pids, true)) unset($doc['tid'][$p]);
  }
}
// sparade spel, en spelare i taget
$uppladdat = [];
foreach ($arr($in['spel'] ?? null) as $pid => $data) {
  if (!is_string($data)) continue;
  $pid = (string) $pid;
  $doc['spel'][$pid] = ['t' => $ms, 'd' => $data];
  $uppladdat[$pid] = true;
  $andrat = true;
}

if ($andrat) {
  $json = json_encode($doc, JSON_FLAGGOR);
  if ($json === false) { flock($fp, LOCK_UN); fclose($fp); svar(500, ['ok' => false, 'fel' => 'Kunde inte spara på servern.']); }
  // en kopia per dag, de sju senaste sparas
  $kopia = $mapp . '/kopia-' . date('Y-m-d') . '.json.php';
  if ($text !== '' && !is_file($kopia)) file_put_contents($kopia, $text);
  $kopior = glob($mapp . '/kopia-*.json.php') ?: [];
  sort($kopior);
  foreach (array_slice($kopior, 0, max(0, count($kopior) - 7)) as $k) @unlink($k);
  ftruncate($fp, 0);
  rewind($fp);
  fwrite($fp, HUVUD . $json);
  fflush($fp);
}
flock($fp, LOCK_UN);
fclose($fp);

$har = $arr($in['have'] ?? null);
$harSpel = $arr($har['spel'] ?? null);
$ut = ['ok' => true, 'nu' => $ms, 'instT' => $doc['instT'], 'tid' => $doc['tid'], 'spelT' => [], 'spel' => []];
if ($doc['inst'] !== null && !isset($in['inst']) && $doc['instT'] > (int) ($har['instT'] ?? 0)) $ut['inst'] = $doc['inst'];
foreach ($doc['spel'] as $pid => $o) {
  $ut['spelT'][$pid] = $o['t'];
  if (!isset($uppladdat[$pid]) && $o['t'] > (int) ($harSpel[$pid] ?? 0)) $ut['spel'][$pid] = $o;
}
svar(200, $ut);
