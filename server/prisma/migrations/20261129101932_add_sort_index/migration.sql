-- CreateIndex
CREATE INDEX "idx_releases_due_created" ON "releases"("due_date", "created_at" DESC);
