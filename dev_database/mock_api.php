<?php
/**
 * Local stand-in for https://api.ao20.com.ar:2083/statistics/
 *
 *   dev_database/mock_api.php/getGoldStatistics
 *   dev_database/mock_api.php/getItemsStatistics
 *
 * Enabled by $statisticsApiUrl in environment.php. All values are invented and
 * deterministic: one point per day from the server launch until today.
 */

/** Growth curve with a weekly wave and some per-day noise. */
function mockValue(string $seed, int $day, float $start, float $perDay): int
{
    $noise = (crc32($seed . $day) % 1000) / 1000 - 0.5;
    $wave = sin($day / 7 + crc32($seed) % 10);
    return max(0, (int) round(($start + $perDay * $day) * (1 + 0.04 * $wave + 0.03 * $noise)));
}

/** Timestamps (UTC), one per day. Starts on AO20.config.MIN_DATE. */
function mockDays(): array
{
    return range(strtotime('2024-09-29T00:00:00Z'), time(), 86400);
}

function mockGold(): array
{
    $rows = [];
    foreach (mockDays() as $day => $timestamp) {
        $row = [
            'gold_inventory'         => mockValue('inventory', $day, 2000000, 9000),
            'gold_bank'              => mockValue('bank', $day, 5000000, 42000),
            'gold_inventory_as_item' => mockValue('inventory_item', $day, 300000, 1500),
            'gold_bank_as_item'      => mockValue('bank_item', $day, 800000, 6000),
        ];
        $row['gold_total'] = array_sum($row);
        $row['datetime'] = gmdate('Y-m-d\TH:i:s\Z', $timestamp);
        $rows[] = $row;
    }
    return $rows;
}

function mockItems(): array
{
    // name => [starting quantity, change per day]
    $items = [
        'Leña'              => [20000, 160],
        'Leña élfica'       => [1500, 25],
        'Mineral de hierro' => [15000, 120],
        'Mineral de plata'  => [6000, 45],
        'Mineral de oro'    => [2500, 18],
        'Lingote de hierro' => [4000, 35],
        'Lingote de plata'  => [1800, 14],
        'Lingote de oro'    => [700, 6],
        'Poción roja'       => [30000, 210],
        'Poción azul'       => [28000, 190],
        'Poción amarilla'   => [9000, 40],
        'Poción verde'      => [8000, 30],
        'Barca'             => [300, 1.2],
        'Galera'            => [60, 0.3],
        'Galeón'            => [15, 0.1],
        'Espada larga'      => [900, 2],
        'Hacha de guerra'   => [450, 1.1],
        'Arco compuesto'    => [380, 0.9],
        'Escudo de hierro'  => [1200, -1],
        'Casco de hierro'   => [1100, 1.5],
        'Túnica de prueba'  => [650, -0.4],
        'Item sin stock'    => [0, 0],
    ];

    $rows = [];
    foreach (mockDays() as $day => $timestamp) {
        $datetime = gmdate('Y-m-d\TH:i:s\Z', $timestamp);
        foreach ($items as $name => [$start, $perDay]) {
            $rows[] = [
                'NAME'           => $name,
                'total_quantity' => mockValue($name, $day, $start, $perDay),
                'datetime'       => $datetime,
            ];
        }
    }
    return $rows;
}

header('Content-Type: application/json; charset=utf-8');

switch (basename($_SERVER['PATH_INFO'] ?? '')) {
    case 'getGoldStatistics':
        echo json_encode(mockGold());
        break;
    case 'getItemsStatistics':
        echo json_encode(mockItems());
        break;
    default:
        http_response_code(404);
        echo json_encode(['error' => 'Unknown statistic']);
}
