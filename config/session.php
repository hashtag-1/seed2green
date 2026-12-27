<?php
// Stores PHP sessions in the database so logins survive between Vercel requests.
require_once __DIR__ . '/database.php';

class DbSessionHandler implements SessionHandlerInterface {
    private $db;

    public function __construct(PDO $db) { $this->db = $db; }
    public function open($path, $name): bool { return true; }
    public function close(): bool { return true; }

    public function read($id): string|false {
        $stmt = $this->db->prepare("SELECT data FROM php_sessions WHERE id = ? AND last_activity > ?");
        $stmt->execute([$id, time() - 86400]);
        $data = $stmt->fetchColumn();
        return $data === false ? '' : base64_decode($data);
    }

    public function write($id, $data): bool {
        $stmt = $this->db->prepare(
            "INSERT INTO php_sessions (id, data, last_activity) VALUES (?, ?, ?)
             ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, last_activity = EXCLUDED.last_activity"
        );
        return $stmt->execute([$id, base64_encode($data), time()]);
    }

    public function destroy($id): bool {
        return $this->db->prepare("DELETE FROM php_sessions WHERE id = ?")->execute([$id]);
    }

    public function gc($max_lifetime): int|false {
        $stmt = $this->db->prepare("DELETE FROM php_sessions WHERE last_activity < ?");
        $stmt->execute([time() - 86400]);
        return $stmt->rowCount();
    }
}

ini_set('session.gc_probability', '1');
ini_set('session.gc_divisor', '100');
ini_set('session.use_strict_mode', '1');
session_set_cookie_params([
    'path' => '/',
    'secure' => !empty(getenv('VERCEL')),
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_set_save_handler(new DbSessionHandler(Database::getInstance()->getConnection()), true);
session_start();
