-- Present Tappen as a regular project after the update spotlight.
-- Earlier migrations stay in place; this rewrite updates the stored copy.
UPDATE `Post`
SET
  `content` = 'Tappen is a fun social party game. Cards flip in 3D with glossy skins, and a Tappen Home QR code unlocks permanent premium.',
  `updatedAt` = CURRENT_TIMESTAMP(3)
WHERE `type` = 'PROJECT'
  AND (
    LOWER(TRIM(`name`)) IN ('tappen', 'tappen app')
    OR `url` LIKE '%://tappen.app%'
    OR `url` LIKE '%://%.tappen.app%'
  );
