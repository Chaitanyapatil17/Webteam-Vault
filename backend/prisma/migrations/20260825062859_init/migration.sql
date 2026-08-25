-- CreateTable
CREATE TABLE "_system_health" (
    "id" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ok',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "_system_health_pkey" PRIMARY KEY ("id")
);
