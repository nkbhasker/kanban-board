-- CreateIndex
CREATE INDEX "boards_createdAt_idx" ON "boards"("createdAt");

-- CreateIndex
CREATE INDEX "boards_name_idx" ON "boards"("name");

-- CreateIndex
CREATE INDEX "tasks_boardId_idx" ON "tasks"("boardId");

-- CreateIndex
CREATE INDEX "tasks_status_idx" ON "tasks"("status");

-- CreateIndex
CREATE INDEX "tasks_priority_idx" ON "tasks"("priority");

-- CreateIndex
CREATE INDEX "tasks_dueDate_idx" ON "tasks"("dueDate");

-- CreateIndex
CREATE INDEX "tasks_position_idx" ON "tasks"("position");

-- CreateIndex
CREATE INDEX "tasks_createdAt_idx" ON "tasks"("createdAt");

-- CreateIndex
CREATE INDEX "tasks_boardId_status_idx" ON "tasks"("boardId", "status");

-- CreateIndex
CREATE INDEX "tasks_boardId_priority_idx" ON "tasks"("boardId", "priority");

-- CreateIndex
CREATE INDEX "tasks_boardId_position_idx" ON "tasks"("boardId", "position");

-- CreateIndex
CREATE INDEX "tasks_status_priority_idx" ON "tasks"("status", "priority");

-- CreateIndex
CREATE INDEX "tasks_dueDate_status_idx" ON "tasks"("dueDate", "status");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_createdAt_idx" ON "users"("createdAt");
