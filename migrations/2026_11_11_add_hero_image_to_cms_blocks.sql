-- ========================================================
-- Migration: Add hero_image and hero_overlay_opacity to mdx_cms_blocks
-- Backward compatible: both columns are nullable with safe defaults
-- ========================================================

ALTER TABLE `mdx_cms_blocks`
  ADD COLUMN IF NOT EXISTS `hero_image` VARCHAR(500) NULL DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `hero_overlay_opacity` TINYINT UNSIGNED NULL DEFAULT 50;

