import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` ADD `serviceRejectedAt` DATETIME NULL DEFAULT NULL AFTER `serviceAcceptedAt`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` ADD `serviceCanceledAt` DATETIME NULL DEFAULT NULL AFTER `serviceRejectedAt`;"
    );
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "serviceRejectedAt",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "serviceCanceledAt",
    ]);
  },
  down: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP INDEX `mobile_app_usage_report_details_service_rejected_at`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP INDEX `mobile_app_usage_report_details_service_canceled_at`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP serviceRejectedAt;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP serviceCanceledAt;"
    );
  },
};
