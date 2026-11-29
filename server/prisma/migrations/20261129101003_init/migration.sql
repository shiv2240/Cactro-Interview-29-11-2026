-- CreateTable
CREATE TABLE "releases" (
    "id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "due_date" TIMESTAMPTZ(6) NOT NULL,
    "additional_info" TEXT,
    "completed_steps" JSONB NOT NULL DEFAULT '[]',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "releases_pkey" PRIMARY KEY ("id")
);
