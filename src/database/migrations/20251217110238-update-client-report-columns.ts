import { QueryInterface } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    // Modify existing column string lengths
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` MODIFY COLUMN `locationCategory` VARCHAR(100) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` MODIFY COLUMN `dropLocationType` VARCHAR(100) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` MODIFY COLUMN `locationCaptureMode` VARCHAR(100) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` MODIFY COLUMN `locType` VARCHAR(100) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` MODIFY COLUMN `vehicleAcknowledgedBy` VARCHAR(100) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` MODIFY COLUMN `reminderTask` VARCHAR(20) NULL;"
    );

    // Add new columns after mechAspDelayedReason
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD COLUMN `mechAspReachTimeDelayedReason` TEXT NULL AFTER `mechAspDelayedReason`;"
    );

    // Add new columns after mechAspStatus
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD COLUMN `successfullMechAspActivityEndTime` DATETIME NULL AFTER `mechAspStatus`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD COLUMN `mechResolutionDelayReason` VARCHAR(255) NULL AFTER `successfullMechAspActivityEndTime`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD COLUMN `mechResolutionTimeDuration` VARCHAR(100) NULL AFTER `mechResolutionDelayReason`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD COLUMN `mechGoogleKm` VARCHAR(100) NULL AFTER `mechResolutionTimeDuration`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD COLUMN `mechMobileKm` VARCHAR(100) NULL AFTER `mechGoogleKm`;"
    );

    // Add new columns after towAspStatus
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD COLUMN `towGoogleKm` VARCHAR(100) NULL AFTER `towAspStatus`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD COLUMN `towMobileKm` VARCHAR(100) NULL AFTER `towGoogleKm`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD COLUMN `towDropDelayReason` VARCHAR(255) NULL AFTER `towMobileKm`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD COLUMN `towDuration` VARCHAR(100) NULL AFTER `towDropDelayReason`;"
    );

    // Add new columns after assignmentDelayReason
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD COLUMN `subStatus` TEXT NULL AFTER `assignmentDelayReason`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD COLUMN `chargerName` TEXT NULL AFTER `subStatus`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD COLUMN `tmsrNumber` TEXT NULL AFTER `chargerName`;"
    );
  },

  down: async (queryInterface: QueryInterface) => {
    // Drop new columns
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP COLUMN `tmsrNumber`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP COLUMN `chargerName`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP COLUMN `subStatus`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP COLUMN `towDuration`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP COLUMN `towDropDelayReason`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP COLUMN `towMobileKm`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP COLUMN `towGoogleKm`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP COLUMN `mechMobileKm`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP COLUMN `mechGoogleKm`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP COLUMN `mechResolutionTimeDuration`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP COLUMN `mechResolutionDelayReason`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP COLUMN `successfullMechAspActivityEndTime`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP COLUMN `mechAspReachTimeDelayedReason`;"
    );

    // Restore original string lengths
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` MODIFY COLUMN `reminderTask` VARCHAR(255) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` MODIFY COLUMN `vehicleAcknowledgedBy` VARCHAR(255) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` MODIFY COLUMN `locType` VARCHAR(255) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` MODIFY COLUMN `locationCaptureMode` VARCHAR(255) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` MODIFY COLUMN `dropLocationType` VARCHAR(255) NULL;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` MODIFY COLUMN `locationCategory` VARCHAR(255) NULL;"
    );
  },
};
