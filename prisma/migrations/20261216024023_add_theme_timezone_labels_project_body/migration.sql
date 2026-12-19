-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "body" TEXT,
ADD COLUMN     "gallery" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "site_config" ADD COLUMN     "default_theme" TEXT NOT NULL DEFAULT 'light',
ADD COLUMN     "time_zone" TEXT NOT NULL DEFAULT 'Africa/Cairo',
ADD COLUMN     "ui_text" JSONB NOT NULL DEFAULT '{}';
