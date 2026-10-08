-- CreateTable
CREATE TABLE "OrderDesign" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderId" TEXT NOT NULL,
    "garmentType" TEXT NOT NULL,
    "garmentLabel" TEXT,
    "config" TEXT NOT NULL,
    "measurements" TEXT,
    "measurementUnit" TEXT NOT NULL DEFAULT 'cm',
    "handwork" TEXT,
    "embroidery" TEXT,
    "sketchData" TEXT,
    "referenceImages" TEXT,
    "specialNotes" TEXT,
    "versionNumber" INTEGER NOT NULL DEFAULT 1,
    "isFinal" BOOLEAN NOT NULL DEFAULT false,
    "customerApproved" BOOLEAN NOT NULL DEFAULT false,
    "approvedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "OrderDesign_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MeasurementProfile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "customerId" TEXT NOT NULL,
    "garmentType" TEXT NOT NULL,
    "label" TEXT NOT NULL DEFAULT 'Measurements',
    "values" TEXT NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'cm',
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MeasurementProfile_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ProductionLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderId" TEXT NOT NULL,
    "stage" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "notes" TEXT,
    "updatedBy" TEXT,
    "stageDate" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ProductionLog_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Trial" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "orderId" TEXT NOT NULL,
    "trialNumber" INTEGER NOT NULL DEFAULT 1,
    "scheduledDate" DATETIME,
    "conductedDate" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'SCHEDULED',
    "fitNotes" TEXT,
    "alterationNotes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Trial_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Alteration" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "trialId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "measurement" TEXT,
    "change" TEXT,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "completedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Alteration_trialId_fkey" FOREIGN KEY ("trialId") REFERENCES "Trial" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "OrderDesign_orderId_key" ON "OrderDesign"("orderId");

-- CreateIndex
CREATE INDEX "MeasurementProfile_customerId_idx" ON "MeasurementProfile"("customerId");

-- CreateIndex
CREATE INDEX "MeasurementProfile_garmentType_idx" ON "MeasurementProfile"("garmentType");

-- CreateIndex
CREATE INDEX "ProductionLog_orderId_idx" ON "ProductionLog"("orderId");

-- CreateIndex
CREATE UNIQUE INDEX "ProductionLog_orderId_stage_key" ON "ProductionLog"("orderId", "stage");

-- CreateIndex
CREATE INDEX "Trial_orderId_idx" ON "Trial"("orderId");

-- CreateIndex
CREATE INDEX "Alteration_trialId_idx" ON "Alteration"("trialId");
