-- CreateTable
CREATE TABLE "resume_profile" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "name" TEXT,
    "headline" TEXT,
    "summary" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "location" TEXT,
    "website" TEXT,
    "github" TEXT,
    "linkedin" TEXT,
    "show_email" BOOLEAN NOT NULL DEFAULT true,
    "show_phone" BOOLEAN NOT NULL DEFAULT false,
    "show_location" BOOLEAN NOT NULL DEFAULT false,
    "show_website" BOOLEAN NOT NULL DEFAULT true,
    "show_github" BOOLEAN NOT NULL DEFAULT true,
    "show_linkedin" BOOLEAN NOT NULL DEFAULT true,
    "sections" JSONB NOT NULL DEFAULT '{}',
    "pdf_url" TEXT,
    "use_pdf" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "resume_profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resume_items" (
    "id" TEXT NOT NULL,
    "section" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "location" TEXT,
    "period" TEXT,
    "detail" TEXT,
    "link" TEXT,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "bullets" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "resume_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "resume_items_section_order_idx" ON "resume_items"("section", "order");

