<?php
/* Installerar JEGames familjesynk: väljer familjekoden och skapar config.php och mappen data.
   Fungerar bara så länge config.php saknas. Radera gärna den här filen när installationen är klar. */
declare(strict_types=1);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');

$cfg = __DIR__ . '/config.php';
$klar = is_file($cfg);
$fel = '';
$nyss = false;

if (!$klar && ($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
  $a = (string) ($_POST['kod'] ?? '');
  $b = (string) ($_POST['kod2'] ?? '');
  if (mb_strlen($a) < 8) $fel = 'Familjekoden ska vara minst 8 tecken.';
  elseif ($a !== $b) $fel = 'Koderna är inte lika. Skriv samma kod två gånger.';
  else {
    $data = __DIR__ . '/data';
    if (!is_dir($data)) @mkdir($data, 0700);
    @file_put_contents($data . '/.htaccess', "<IfModule mod_authz_core.c>\nRequire all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\nDeny from all\n</IfModule>\n");
    @file_put_contents($data . '/index.html', '');
    $innehall = "<?php\n// Skapad av installera.php " . date('Y-m-d') . ". Radera filen om du vill välja en ny familjekod.\n"
      . 'const KOD_HASH = ' . var_export(password_hash($a, PASSWORD_DEFAULT), true) . ";\n"
      . "// adresser som får använda synken\nconst URSPRUNG = ['https://jegames.bikupan.it'];\n";
    if (@file_put_contents($cfg, $innehall, LOCK_EX) === false || !is_dir($data)) $fel = 'Kunde inte skriva filer på servern. Kontrollera att mappen får ändras.';
    else { $klar = true; $nyss = true; }
  }
}
$h = function (string $s): string { return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); };
$adress = 'https://' . ($_SERVER['HTTP_HOST'] ?? 'din-adress') . str_replace('installera.php', 'synk.php', (string) ($_SERVER['SCRIPT_NAME'] ?? '/jegames-synk/installera.php'));
?><!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>JEGames familjesynk</title>
<style>
body{margin:0;background:#20303f;color:#20303f;font:18px/1.45 system-ui,sans-serif;display:grid;place-items:center;min-height:100vh;padding:16px;box-sizing:border-box}
main{background:#fff;border-radius:22px;padding:24px;max-width:480px;width:100%;box-sizing:border-box}
h1{font-size:30px;line-height:1.1;margin:0 0 10px}
label{display:block;margin-top:14px}
input{display:block;width:100%;box-sizing:border-box;min-height:50px;margin-top:4px;padding:6px 14px;border:2px solid #7b8b99;border-radius:14px;font-size:20px}
button{display:block;width:100%;min-height:52px;margin-top:18px;border:0;border-radius:14px;background:#ffd23f;font-size:19px;font-weight:700;cursor:pointer}
.fel{color:#b3261e;font-weight:700}
code{background:#eef2f5;padding:2px 6px;border-radius:6px;word-break:break-all}
small{color:#4a5a68}
</style>
</head>
<body><main>
<?php if ($nyss): ?>
  <h1>Klart!</h1>
  <p>Synken är installerad. Skriv upp familjekoden, du behöver den på varje enhet.</p>
  <p>Nästa steg: öppna <code>https://jegames.bikupan.it/#synk</code> på en enhet, tryck på <b>För föräldrar</b> och välj <b>Koppla den här enheten</b>. Serverns adress är <code><?= $h($adress) ?></code></p>
  <p><small>Radera gärna filen installera.php nu. Den gör ingenting mer.</small></p>
<?php elseif ($klar): ?>
  <h1>Redan installerad</h1>
  <p>Synken är redan installerad. Vill du byta familjekod raderar du filen <code>config.php</code> i samma mapp och laddar om den här sidan. De sparade spelen finns kvar.</p>
<?php else: ?>
  <h1>JEGames familjesynk</h1>
  <p>Välj en familjekod. Den skrivs in en gång på varje enhet som ska synka. Använd minst 8 tecken och inte barnens namn.</p>
  <form method="post" autocomplete="off">
    <label>Familjekod<input name="kod" type="password" minlength="8" required></label>
    <label>Samma familjekod en gång till<input name="kod2" type="password" minlength="8" required></label>
    <?php if ($fel): ?><p class="fel" role="alert"><?= $h($fel) ?></p><?php endif; ?>
    <button>Installera</button>
  </form>
  <p><small>Skillnad på stora och små bokstäver. Koden sparas bara som ett kontrollvärde på servern.</small></p>
<?php endif; ?>
</main></body>
</html>
