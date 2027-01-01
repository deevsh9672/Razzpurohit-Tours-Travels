-- CreateTable
CREATE TABLE `User` (
    `id` VARCHAR(36) NOT NULL,
    `role` ENUM('OWNER', 'STAFF', 'CUSTOMER', 'DRIVER') NOT NULL DEFAULT 'CUSTOMER',
    `name` VARCHAR(120) NOT NULL,
    `email` VARCHAR(191) NULL,
    `phone` VARCHAR(20) NULL,
    `passwordHash` VARCHAR(255) NULL,
    `avatarUrl` VARCHAR(255) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `emailVerified` BOOLEAN NOT NULL DEFAULT false,
    `otpCodeHash` VARCHAR(255) NULL,
    `otpExpiresAt` DATETIME(3) NULL,
    `referralCode` VARCHAR(32) NULL,
    `referredById` VARCHAR(36) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    UNIQUE INDEX `User_phone_key`(`phone`),
    UNIQUE INDEX `User_referralCode_key`(`referralCode`),
    INDEX `User_role_idx`(`role`),
    INDEX `User_phone_idx`(`phone`),
    INDEX `User_email_idx`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Session` (
    `id` VARCHAR(36) NOT NULL,
    `tokenHash` VARCHAR(191) NOT NULL,
    `csrfToken` VARCHAR(128) NOT NULL,
    `userId` VARCHAR(36) NOT NULL,
    `userAgent` VARCHAR(255) NULL,
    `ipAddress` VARCHAR(64) NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `revokedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Session_tokenHash_key`(`tokenHash`),
    INDEX `Session_userId_idx`(`userId`),
    INDEX `Session_expiresAt_idx`(`expiresAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SiteSetting` (
    `id` VARCHAR(36) NOT NULL,
    `key` VARCHAR(120) NOT NULL,
    `value` TEXT NOT NULL,
    `group` VARCHAR(60) NOT NULL DEFAULT 'general',
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `SiteSetting_key_key`(`key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `VehicleCategory` (
    `id` VARCHAR(36) NOT NULL,
    `slug` VARCHAR(80) NOT NULL,
    `nameEn` VARCHAR(120) NOT NULL,
    `nameHi` VARCHAR(120) NOT NULL,
    `subtitleEn` VARCHAR(191) NULL,
    `subtitleHi` VARCHAR(191) NULL,
    `descriptionEn` TEXT NULL,
    `descriptionHi` TEXT NULL,
    `seatingLabel` VARCHAR(60) NOT NULL,
    `luggageLabel` VARCHAR(60) NOT NULL,
    `hasAc` BOOLEAN NOT NULL DEFAULT true,
    `imageUrl` VARCHAR(255) NULL,
    `featuresJson` TEXT NULL,
    `ratePerKm` DECIMAL(10, 2) NULL,
    `minKmPerDay` INTEGER NULL,
    `driverAllowancePerDay` DECIMAL(10, 2) NULL,
    `nightCharge` DECIMAL(10, 2) NULL,
    `nightStartHour` INTEGER NOT NULL DEFAULT 22,
    `nightEndHour` INTEGER NOT NULL DEFAULT 6,
    `airportBaseFare` DECIMAL(10, 2) NULL,
    `localPackage8h80km` DECIMAL(10, 2) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `VehicleCategory_slug_key`(`slug`),
    INDEX `VehicleCategory_isActive_sortOrder_idx`(`isActive`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Vehicle` (
    `id` VARCHAR(36) NOT NULL,
    `registrationNo` VARCHAR(40) NOT NULL,
    `model` VARCHAR(120) NOT NULL,
    `brand` VARCHAR(80) NULL,
    `year` INTEGER NULL,
    `color` VARCHAR(40) NULL,
    `fuelType` VARCHAR(40) NULL,
    `seatingCapacity` INTEGER NOT NULL DEFAULT 4,
    `hasAc` BOOLEAN NOT NULL DEFAULT true,
    `categoryId` VARCHAR(36) NOT NULL,
    `status` ENUM('AVAILABLE', 'ON_TRIP', 'MAINTENANCE', 'INACTIVE') NOT NULL DEFAULT 'AVAILABLE',
    `rcNumber` VARCHAR(80) NULL,
    `rcExpiry` DATETIME(3) NULL,
    `insuranceNumber` VARCHAR(80) NULL,
    `insuranceExpiry` DATETIME(3) NULL,
    `permitNumber` VARCHAR(80) NULL,
    `permitExpiry` DATETIME(3) NULL,
    `fitnessExpiry` DATETIME(3) NULL,
    `imageUrl` VARCHAR(255) NULL,
    `notes` TEXT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Vehicle_registrationNo_key`(`registrationNo`),
    INDEX `Vehicle_categoryId_idx`(`categoryId`),
    INDEX `Vehicle_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Driver` (
    `id` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NOT NULL,
    `licenseNumber` VARCHAR(80) NOT NULL,
    `licenseExpiry` DATETIME(3) NULL,
    `badgeNumber` VARCHAR(80) NULL,
    `address` TEXT NULL,
    `emergencyContact` VARCHAR(30) NULL,
    `languages` VARCHAR(120) NULL,
    `status` ENUM('AVAILABLE', 'ON_TRIP', 'OFF_DUTY', 'INACTIVE') NOT NULL DEFAULT 'AVAILABLE',
    `sharingConsent` BOOLEAN NOT NULL DEFAULT false,
    `lastLat` DECIMAL(10, 7) NULL,
    `lastLng` DECIMAL(10, 7) NULL,
    `lastLocationAt` DATETIME(3) NULL,
    `notes` TEXT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Driver_userId_key`(`userId`),
    UNIQUE INDEX `Driver_licenseNumber_key`(`licenseNumber`),
    INDEX `Driver_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Package` (
    `id` VARCHAR(36) NOT NULL,
    `slug` VARCHAR(160) NOT NULL,
    `titleEn` VARCHAR(191) NOT NULL,
    `titleHi` VARCHAR(191) NOT NULL,
    `category` ENUM('DHARMIK_YATRA', 'RAJASTHAN', 'ALL_INDIA') NOT NULL,
    `durationDays` INTEGER NOT NULL,
    `durationNights` INTEGER NOT NULL,
    `startingCity` VARCHAR(120) NOT NULL DEFAULT 'Jaipur',
    `destinations` VARCHAR(255) NOT NULL,
    `summaryEn` TEXT NOT NULL,
    `summaryHi` TEXT NOT NULL,
    `highlightsJson` TEXT NULL,
    `inclusionsJson` TEXT NULL,
    `exclusionsJson` TEXT NULL,
    `itineraryJson` LONGTEXT NULL,
    `priceFrom` DECIMAL(10, 2) NULL,
    `imageUrl` VARCHAR(255) NULL,
    `galleryJson` TEXT NULL,
    `isFeatured` BOOLEAN NOT NULL DEFAULT false,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `metaTitle` VARCHAR(191) NULL,
    `metaDesc` VARCHAR(320) NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Package_slug_key`(`slug`),
    INDEX `Package_category_isActive_idx`(`category`, `isActive`),
    INDEX `Package_isFeatured_sortOrder_idx`(`isFeatured`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Coupon` (
    `id` VARCHAR(36) NOT NULL,
    `code` VARCHAR(40) NOT NULL,
    `description` VARCHAR(191) NULL,
    `discountType` ENUM('PERCENT', 'FLAT') NOT NULL,
    `discountValue` DECIMAL(10, 2) NOT NULL,
    `minBookingAmount` DECIMAL(10, 2) NULL,
    `maxDiscount` DECIMAL(10, 2) NULL,
    `validFrom` DATETIME(3) NULL,
    `validUntil` DATETIME(3) NULL,
    `usageLimit` INTEGER NULL,
    `usedCount` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Coupon_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Booking` (
    `id` VARCHAR(36) NOT NULL,
    `referenceId` VARCHAR(32) NOT NULL,
    `serviceType` ENUM('CAB', 'FLIGHT', 'TRAIN', 'BUS', 'HOTEL', 'TOUR', 'CUSTOM_TRIP') NOT NULL,
    `cabTripType` ENUM('AIRPORT', 'LOCAL', 'ONE_WAY', 'ROUND_TRIP', 'ALL_INDIA') NULL,
    `status` ENUM('NEW', 'CONTACTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'NEW',
    `paymentStatus` ENUM('QUOTE_PENDING', 'UNPAID', 'PARTIAL', 'PAID', 'REFUNDED') NOT NULL DEFAULT 'QUOTE_PENDING',
    `userId` VARCHAR(36) NULL,
    `vehicleCategoryId` VARCHAR(36) NULL,
    `packageId` VARCHAR(36) NULL,
    `driverId` VARCHAR(36) NULL,
    `vehicleId` VARCHAR(36) NULL,
    `couponId` VARCHAR(36) NULL,
    `customerName` VARCHAR(120) NOT NULL,
    `customerPhone` VARCHAR(20) NOT NULL,
    `customerEmail` VARCHAR(191) NULL,
    `pickupLocation` VARCHAR(255) NULL,
    `dropLocation` VARCHAR(255) NULL,
    `pickupDate` DATETIME(3) NULL,
    `pickupTime` VARCHAR(20) NULL,
    `returnDate` DATETIME(3) NULL,
    `passengers` INTEGER NOT NULL DEFAULT 1,
    `luggage` INTEGER NULL,
    `estimatedKm` DECIMAL(10, 2) NULL,
    `fareEstimateJson` TEXT NULL,
    `subtotalAmount` DECIMAL(10, 2) NULL,
    `discountAmount` DECIMAL(10, 2) NULL,
    `gstRate` DECIMAL(5, 2) NULL,
    `gstAmount` DECIMAL(10, 2) NULL,
    `totalAmount` DECIMAL(10, 2) NULL,
    `advanceAmount` DECIMAL(10, 2) NULL,
    `paidAmount` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `specialRequests` TEXT NULL,
    `metadataJson` LONGTEXT NULL,
    `source` VARCHAR(40) NOT NULL DEFAULT 'website',
    `cancellationRequested` BOOLEAN NOT NULL DEFAULT false,
    `cancellationReason` TEXT NULL,
    `cancelledAt` DATETIME(3) NULL,
    `startOdometer` INTEGER NULL,
    `endOdometer` INTEGER NULL,
    `startedAt` DATETIME(3) NULL,
    `completedAt` DATETIME(3) NULL,
    `locationConsentAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Booking_referenceId_key`(`referenceId`),
    INDEX `Booking_status_createdAt_idx`(`status`, `createdAt`),
    INDEX `Booking_serviceType_idx`(`serviceType`),
    INDEX `Booking_customerPhone_idx`(`customerPhone`),
    INDEX `Booking_userId_idx`(`userId`),
    INDEX `Booking_driverId_status_idx`(`driverId`, `status`),
    INDEX `Booking_pickupDate_idx`(`pickupDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BookingNote` (
    `id` VARCHAR(36) NOT NULL,
    `bookingId` VARCHAR(36) NOT NULL,
    `authorId` VARCHAR(36) NULL,
    `content` TEXT NOT NULL,
    `isSystem` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `BookingNote_bookingId_createdAt_idx`(`bookingId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BookingDocument` (
    `id` VARCHAR(36) NOT NULL,
    `bookingId` VARCHAR(36) NOT NULL,
    `docType` ENUM('QUOTATION', 'INVOICE', 'RECEIPT') NOT NULL,
    `docNumber` VARCHAR(60) NOT NULL,
    `gstRate` DECIMAL(5, 2) NULL,
    `snapshotJson` LONGTEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `BookingDocument_docNumber_key`(`docNumber`),
    INDEX `BookingDocument_bookingId_idx`(`bookingId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `TripLocationLog` (
    `id` VARCHAR(36) NOT NULL,
    `bookingId` VARCHAR(36) NOT NULL,
    `driverId` VARCHAR(36) NOT NULL,
    `lat` DECIMAL(10, 7) NOT NULL,
    `lng` DECIMAL(10, 7) NOT NULL,
    `accuracy` DECIMAL(8, 2) NULL,
    `recordedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `TripLocationLog_bookingId_recordedAt_idx`(`bookingId`, `recordedAt`),
    INDEX `TripLocationLog_driverId_idx`(`driverId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `SavedTraveller` (
    `id` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `age` INTEGER NULL,
    `gender` VARCHAR(20) NULL,
    `relation` VARCHAR(40) NULL,
    `phone` VARCHAR(20) NULL,
    `idProofType` VARCHAR(40) NULL,
    `idProofLast4` VARCHAR(8) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `SavedTraveller_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `WishlistItem` (
    `id` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NOT NULL,
    `packageId` VARCHAR(36) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `WishlistItem_userId_packageId_key`(`userId`, `packageId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Referral` (
    `id` VARCHAR(36) NOT NULL,
    `referrerId` VARCHAR(36) NOT NULL,
    `refereeId` VARCHAR(36) NOT NULL,
    `bookingId` VARCHAR(36) NULL,
    `status` VARCHAR(40) NOT NULL DEFAULT 'REGISTERED',
    `rewardNote` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Referral_referrerId_idx`(`referrerId`),
    INDEX `Referral_refereeId_idx`(`refereeId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Payment` (
    `id` VARCHAR(36) NOT NULL,
    `bookingId` VARCHAR(36) NOT NULL,
    `razorpayOrderId` VARCHAR(120) NULL,
    `razorpayPaymentId` VARCHAR(120) NULL,
    `razorpaySignature` VARCHAR(255) NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `currency` VARCHAR(8) NOT NULL DEFAULT 'INR',
    `type` ENUM('ADVANCE', 'FULL', 'BALANCE', 'REFUND') NOT NULL DEFAULT 'ADVANCE',
    `status` ENUM('CREATED', 'VERIFIED', 'FAILED', 'REFUNDED') NOT NULL DEFAULT 'CREATED',
    `method` VARCHAR(60) NULL,
    `refundId` VARCHAR(120) NULL,
    `refundAmount` DECIMAL(10, 2) NULL,
    `notes` TEXT NULL,
    `webhookPayloadJson` LONGTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Payment_razorpayOrderId_key`(`razorpayOrderId`),
    UNIQUE INDEX `Payment_razorpayPaymentId_key`(`razorpayPaymentId`),
    INDEX `Payment_bookingId_idx`(`bookingId`),
    INDEX `Payment_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Expense` (
    `id` VARCHAR(36) NOT NULL,
    `category` VARCHAR(80) NOT NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `expenseDate` DATETIME(3) NOT NULL,
    `vehicleId` VARCHAR(36) NULL,
    `bookingId` VARCHAR(36) NULL,
    `description` TEXT NULL,
    `receiptUrl` VARCHAR(255) NULL,
    `createdById` VARCHAR(36) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Expense_expenseDate_idx`(`expenseDate`),
    INDEX `Expense_category_idx`(`category`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CustomerFollowUp` (
    `id` VARCHAR(36) NOT NULL,
    `customerId` VARCHAR(36) NULL,
    `bookingId` VARCHAR(36) NULL,
    `assignedToId` VARCHAR(36) NULL,
    `contactName` VARCHAR(120) NOT NULL,
    `contactPhone` VARCHAR(20) NOT NULL,
    `dueDate` DATETIME(3) NOT NULL,
    `note` TEXT NOT NULL,
    `status` ENUM('PENDING', 'DONE') NOT NULL DEFAULT 'PENDING',
    `completedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `CustomerFollowUp_status_dueDate_idx`(`status`, `dueDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Review` (
    `id` VARCHAR(36) NOT NULL,
    `bookingId` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NOT NULL,
    `packageId` VARCHAR(36) NULL,
    `rating` INTEGER NOT NULL,
    `comment` TEXT NOT NULL,
    `isApproved` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Review_isApproved_createdAt_idx`(`isApproved`, `createdAt`),
    UNIQUE INDEX `Review_bookingId_userId_key`(`bookingId`, `userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BlogPost` (
    `id` VARCHAR(36) NOT NULL,
    `slug` VARCHAR(160) NOT NULL,
    `titleEn` VARCHAR(191) NOT NULL,
    `titleHi` VARCHAR(191) NULL,
    `excerptEn` TEXT NOT NULL,
    `excerptHi` TEXT NULL,
    `contentEn` LONGTEXT NOT NULL,
    `contentHi` LONGTEXT NULL,
    `coverImage` VARCHAR(255) NULL,
    `authorName` VARCHAR(120) NOT NULL DEFAULT 'Razzpurohit Editorial',
    `tags` VARCHAR(255) NULL,
    `isPublished` BOOLEAN NOT NULL DEFAULT false,
    `publishedAt` DATETIME(3) NULL,
    `metaTitle` VARCHAR(191) NULL,
    `metaDesc` VARCHAR(320) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `BlogPost_slug_key`(`slug`),
    INDEX `BlogPost_isPublished_publishedAt_idx`(`isPublished`, `publishedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `GalleryItem` (
    `id` VARCHAR(36) NOT NULL,
    `titleEn` VARCHAR(160) NOT NULL,
    `titleHi` VARCHAR(160) NULL,
    `category` VARCHAR(60) NOT NULL DEFAULT 'destinations',
    `imageUrl` VARCHAR(255) NOT NULL,
    `caption` VARCHAR(255) NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `GalleryItem_isActive_sortOrder_idx`(`isActive`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `HeroBanner` (
    `id` VARCHAR(36) NOT NULL,
    `titleEn` VARCHAR(191) NOT NULL,
    `titleHi` VARCHAR(191) NOT NULL,
    `subtitleEn` TEXT NOT NULL,
    `subtitleHi` TEXT NOT NULL,
    `imageUrl` VARCHAR(255) NOT NULL,
    `ctaLabelEn` VARCHAR(80) NOT NULL,
    `ctaLabelHi` VARCHAR(80) NOT NULL,
    `ctaHref` VARCHAR(191) NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Faq` (
    `id` VARCHAR(36) NOT NULL,
    `category` VARCHAR(60) NOT NULL DEFAULT 'general',
    `questionEn` TEXT NOT NULL,
    `questionHi` TEXT NOT NULL,
    `answerEn` TEXT NOT NULL,
    `answerHi` TEXT NOT NULL,
    `sortOrder` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Faq_isActive_sortOrder_idx`(`isActive`, `sortOrder`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `NewsletterSubscriber` (
    `id` VARCHAR(36) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `subscribedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `NewsletterSubscriber_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ChatLead` (
    `id` VARCHAR(36) NOT NULL,
    `sessionId` VARCHAR(120) NOT NULL,
    `visitorName` VARCHAR(120) NULL,
    `visitorPhone` VARCHAR(20) NULL,
    `question` TEXT NOT NULL,
    `transcriptJson` LONGTEXT NULL,
    `status` VARCHAR(40) NOT NULL DEFAULT 'NEW',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `NotificationLog` (
    `id` VARCHAR(36) NOT NULL,
    `channel` ENUM('WHATSAPP', 'EMAIL', 'SYSTEM') NOT NULL,
    `recipient` VARCHAR(191) NOT NULL,
    `template` VARCHAR(120) NOT NULL,
    `status` VARCHAR(40) NOT NULL,
    `error` TEXT NULL,
    `payloadJson` LONGTEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `NotificationLog_channel_createdAt_idx`(`channel`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ActivityLog` (
    `id` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NULL,
    `role` VARCHAR(30) NULL,
    `action` VARCHAR(120) NOT NULL,
    `entityType` VARCHAR(80) NOT NULL,
    `entityId` VARCHAR(64) NULL,
    `detailsJson` TEXT NULL,
    `ipAddress` VARCHAR(64) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `ActivityLog_entityType_createdAt_idx`(`entityType`, `createdAt`),
    INDEX `ActivityLog_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `User` ADD CONSTRAINT `User_referredById_fkey` FOREIGN KEY (`referredById`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Session` ADD CONSTRAINT `Session_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Vehicle` ADD CONSTRAINT `Vehicle_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `VehicleCategory`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Driver` ADD CONSTRAINT `Driver_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Booking` ADD CONSTRAINT `Booking_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Booking` ADD CONSTRAINT `Booking_vehicleCategoryId_fkey` FOREIGN KEY (`vehicleCategoryId`) REFERENCES `VehicleCategory`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Booking` ADD CONSTRAINT `Booking_packageId_fkey` FOREIGN KEY (`packageId`) REFERENCES `Package`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Booking` ADD CONSTRAINT `Booking_driverId_fkey` FOREIGN KEY (`driverId`) REFERENCES `Driver`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Booking` ADD CONSTRAINT `Booking_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `Vehicle`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Booking` ADD CONSTRAINT `Booking_couponId_fkey` FOREIGN KEY (`couponId`) REFERENCES `Coupon`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BookingNote` ADD CONSTRAINT `BookingNote_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `Booking`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BookingNote` ADD CONSTRAINT `BookingNote_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BookingDocument` ADD CONSTRAINT `BookingDocument_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `Booking`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TripLocationLog` ADD CONSTRAINT `TripLocationLog_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `Booking`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `TripLocationLog` ADD CONSTRAINT `TripLocationLog_driverId_fkey` FOREIGN KEY (`driverId`) REFERENCES `Driver`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SavedTraveller` ADD CONSTRAINT `SavedTraveller_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WishlistItem` ADD CONSTRAINT `WishlistItem_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WishlistItem` ADD CONSTRAINT `WishlistItem_packageId_fkey` FOREIGN KEY (`packageId`) REFERENCES `Package`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Referral` ADD CONSTRAINT `Referral_referrerId_fkey` FOREIGN KEY (`referrerId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Referral` ADD CONSTRAINT `Referral_refereeId_fkey` FOREIGN KEY (`refereeId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Referral` ADD CONSTRAINT `Referral_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `Booking`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `Booking`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Expense` ADD CONSTRAINT `Expense_vehicleId_fkey` FOREIGN KEY (`vehicleId`) REFERENCES `Vehicle`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Expense` ADD CONSTRAINT `Expense_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `Booking`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Expense` ADD CONSTRAINT `Expense_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomerFollowUp` ADD CONSTRAINT `CustomerFollowUp_customerId_fkey` FOREIGN KEY (`customerId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomerFollowUp` ADD CONSTRAINT `CustomerFollowUp_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `Booking`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomerFollowUp` ADD CONSTRAINT `CustomerFollowUp_assignedToId_fkey` FOREIGN KEY (`assignedToId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `Booking`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_packageId_fkey` FOREIGN KEY (`packageId`) REFERENCES `Package`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ActivityLog` ADD CONSTRAINT `ActivityLog_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

