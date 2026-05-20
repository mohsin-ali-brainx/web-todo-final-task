-- CreateIndex
CREATE INDEX "users_verify_token_idx" ON "users"("verify_token");

-- CreateIndex
CREATE INDEX "users_reset_token_idx" ON "users"("reset_token");
