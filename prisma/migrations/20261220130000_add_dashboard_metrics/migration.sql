-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('DEPLOYED', 'COMPLETED', 'IN_PROGRESS');

-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "status" "ProjectStatus" NOT NULL DEFAULT 'IN_PROGRESS';

-- Projects that exist today are already shown as finished work: deployed when
-- they have a live address, completed when not. New ones start as in progress.
UPDATE "projects"
SET "status" = (CASE WHEN "demo_url" IS NULL THEN 'COMPLETED' ELSE 'DEPLOYED' END)::"ProjectStatus";

-- CreateTable
CREATE TABLE "dashboard_metrics" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "test_coverage" DOUBLE PRECISION,
    "test_coverage_date" DATE,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dashboard_metrics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "response_metrics" (
    "hour" TIMESTAMP(3) NOT NULL,
    "requests" INTEGER NOT NULL DEFAULT 0,
    "total_ms" DOUBLE PRECISION NOT NULL DEFAULT 0,

    CONSTRAINT "response_metrics_pkey" PRIMARY KEY ("hour")
);

-- CreateTable
CREATE TABLE "uptime_checks" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "ok" BOOLEAN NOT NULL,
    "status_code" INTEGER,
    "checked_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "uptime_checks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "uptime_checks_checked_at_idx" ON "uptime_checks"("checked_at");
