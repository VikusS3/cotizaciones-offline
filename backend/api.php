<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, PUT, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

include "db.php";

$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'OPTIONS') {
    exit;
}

if ($method === 'GET') {
    $since = $_GET['updated_since'] ?? '1970-01-01T00:00:00Z';
    $stmt = $db->prepare("SELECT * FROM quotes WHERE last_modified > ? ORDER BY last_modified ASC");
    $stmt->execute([$since]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode([
        "data" => $rows,
        "serverTime" => date(DATE_ATOM)
    ]);
    exit;
}

if ($method === 'PUT') {
    $input = json_decode(file_get_contents("php://input"), true);
    $id = $input['id'];
    $clientVersion = $input['version'];
    $stmt = $db->prepare("SELECT * FROM quotes WHERE id=?");
    $stmt->execute([$id]);
    $existing = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($existing) {
        if ($clientVersion < $existing['version']) {
            http_response_code(409);
            echo json_encode($existing);
            exit;
        }
        $serverVersion = $existing['version'] + 1;
        $now = date(DATE_ATOM);
        $stmt = $db->prepare("UPDATE quotes SET customer_name=?, total=?, deleted=?, version=?, last_modified=?, updated_at=? WHERE id=?");
        $stmt->execute([
            $input['customer_name'],
            $input['total'],
            $input['deleted'],
            $serverVersion,
            $now,
            $now,
            $id
        ]);
        $stmt = $db->prepare("SELECT * FROM quotes WHERE id=?");
        $stmt->execute([$id]);
        echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
        exit;
    } else {
        $now = date(DATE_ATOM);
        $stmt = $db->prepare("INSERT INTO quotes (id, customer_name, total, deleted, version, last_modified, created_at, updated_at)
                              VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->execute([
            $id,
            $input['customer_name'],
            $input['total'],
            $input['deleted'],
            $clientVersion,
            $now,
            $now,
            $now
        ]);
        $stmt = $db->prepare("SELECT * FROM quotes WHERE id=?");
        $stmt->execute([$id]);
        echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
        exit;
    }
}
