import { QueryInterface } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    // Modify existing column string lengths
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` MODIFY COLUMN `locationCategory` VARCHAR(100) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` MODIFY COLUMN `dropLocationType` VARCHAR(100) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` MODIFY COLUMN `locationCaptureMode` VARCHAR(100) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` MODIFY COLUMN `locType` VARCHAR(100) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` MODIFY COLUMN `vehicleAcknowledgedBy` VARCHAR(100) NULL;"
    );

    // Modify natureOfComplaintCustomerVerbatim from VARCHAR(255) to TEXT
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` MODIFY COLUMN `natureOfComplaintCustomerVerbatim` TEXT NULL;"
    );

    // Add new columns after caseCreatedDate
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `dayNight` VARCHAR(10) NULL AFTER `caseCreatedDate`;"
    );

    // Add new columns after mechAspDelayedReason
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `mechAspReachTimeDelayedReason` TEXT NULL AFTER `mechAspDelayedReason`;"
    );

    // Add new columns after mechAspStatus
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `successfullMechAspActivityEndTime` DATETIME NULL AFTER `mechAspStatus`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `mechResolutionDelayReason` VARCHAR(255) NULL AFTER `successfullMechAspActivityEndTime`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `mechResolutionTimeDuration` VARCHAR(100) NULL AFTER `mechResolutionDelayReason`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `mechGoogleKm` VARCHAR(100) NULL AFTER `mechResolutionTimeDuration`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `mechMobileKm` VARCHAR(100) NULL AFTER `mechGoogleKm`;"
    );

    // Add new columns after towServiceStatus
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `towServiceEndDateTime` DATETIME NULL AFTER `towServiceStatus`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `towAspReachedDealerLocationDateTime` DATETIME NULL AFTER `towServiceEndDateTime`;"
    );

    // Add new columns after towAspDelayedReason
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `towAspReachTimeDelayedReason` TEXT NULL AFTER `towAspDelayedReason`;"
    );

    // Add new columns after towAspStatus
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `towGoogleKm` VARCHAR(100) NULL AFTER `towAspStatus`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `towMobileKm` VARCHAR(100) NULL AFTER `towGoogleKm`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `towDropDelayReason` VARCHAR(255) NULL AFTER `towMobileKm`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `towDuration` VARCHAR(100) NULL AFTER `towDropDelayReason`;"
    );

    // Add new columns after locType
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `closeCancelBy` VARCHAR(255) NULL AFTER `locType`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `firstAspAssignedBy` VARCHAR(255) NULL AFTER `closeCancelBy`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `commandCenterAgent` VARCHAR(255) NULL AFTER `firstAspAssignedBy`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `caseIdGuid` INT UNSIGNED NULL AFTER `commandCenterAgent`;"
    );

    // Add new columns after womenAssistIndicator
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `csr` VARCHAR(255) NULL AFTER `womenAssistIndicator`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `relatedBoId` VARCHAR(255) NULL AFTER `csr`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `reminderTask` VARCHAR(20) NULL AFTER `relatedBoId`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `assignmentDelayReason` TEXT NULL AFTER `reminderTask`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `subStatus` TEXT NULL AFTER `assignmentDelayReason`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `chargerName` TEXT NULL AFTER `subStatus`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `tmsrNumber` TEXT NULL AFTER `chargerName`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `region` TEXT NULL AFTER `tmsrNumber`;"
    );
  },

  down: async (queryInterface: QueryInterface) => {
    // Drop new columns
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `region`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `tmsrNumber`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `chargerName`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `subStatus`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `assignmentDelayReason`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `reminderTask`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `relatedBoId`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `csr`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `caseIdGuid`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `commandCenterAgent`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `firstAspAssignedBy`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `closeCancelBy`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `towDuration`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `towDropDelayReason`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `towMobileKm`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `towGoogleKm`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `towAspReachTimeDelayedReason`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `towAspReachedDealerLocationDateTime`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `towServiceEndDateTime`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `mechMobileKm`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `mechGoogleKm`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `mechResolutionTimeDuration`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `mechResolutionDelayReason`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `successfullMechAspActivityEndTime`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `mechAspReachTimeDelayedReason`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `dayNight`;"
    );

    // Restore original string lengths
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` MODIFY COLUMN `vehicleAcknowledgedBy` VARCHAR(255) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` MODIFY COLUMN `locType` VARCHAR(255) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` MODIFY COLUMN `locationCaptureMode` VARCHAR(255) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` MODIFY COLUMN `dropLocationType` VARCHAR(255) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` MODIFY COLUMN `locationCategory` VARCHAR(255) NULL;"
    );

    // Restore natureOfComplaintCustomerVerbatim to VARCHAR(255)
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` MODIFY COLUMN `natureOfComplaintCustomerVerbatim` VARCHAR(255) NULL;"
    );
  },
};
