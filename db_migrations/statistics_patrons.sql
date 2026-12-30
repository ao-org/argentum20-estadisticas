-- History of active Patreon subscriptions per tier.
--
-- account.is_active_patron only holds the current state, so past values are not
-- available: the history starts the day this script is applied.
--
-- Run it once on the game database, with a user allowed to create tables and events.
-- The daily event only runs with the scheduler on:
--   SHOW VARIABLES LIKE 'event_scheduler';
-- The user of the statistics site needs SELECT on the new table.
-- Keep the tier ids in sync with PATRON_TIERS in _statistics.php.

CREATE TABLE IF NOT EXISTS `statistics_patrons` (
  `date` date NOT NULL,
  `tier_id` int NOT NULL,
  `active_count` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`date`, `tier_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- First point, today
REPLACE INTO `statistics_patrons` (`date`, `tier_id`, `active_count`)
SELECT CURDATE(), `t`.`tier_id`, COUNT(`a`.`id`)
FROM (
  SELECT 6057393 AS `tier_id` UNION ALL SELECT 6057394 UNION ALL SELECT 6057395
  UNION ALL SELECT 28929328 UNION ALL SELECT 28929365
) `t`
LEFT JOIN `account` `a`
  ON `a`.`is_active_patron` = `t`.`tier_id`
  AND (`a`.`is_banned` IS NULL OR `a`.`is_banned` <> 1)
GROUP BY `t`.`tier_id`;

-- One point per day from now on
CREATE EVENT IF NOT EXISTS `statistics_patrons_daily`
ON SCHEDULE EVERY 1 DAY STARTS (CURRENT_DATE + INTERVAL 1 DAY + INTERVAL 5 MINUTE)
DO
REPLACE INTO `statistics_patrons` (`date`, `tier_id`, `active_count`)
SELECT CURDATE(), `t`.`tier_id`, COUNT(`a`.`id`)
FROM (
  SELECT 6057393 AS `tier_id` UNION ALL SELECT 6057394 UNION ALL SELECT 6057395
  UNION ALL SELECT 28929328 UNION ALL SELECT 28929365
) `t`
LEFT JOIN `account` `a`
  ON `a`.`is_active_patron` = `t`.`tier_id`
  AND (`a`.`is_banned` IS NULL OR `a`.`is_banned` <> 1)
GROUP BY `t`.`tier_id`;
