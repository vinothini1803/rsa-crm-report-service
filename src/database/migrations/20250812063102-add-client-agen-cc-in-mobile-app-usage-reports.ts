import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` ADD `clientId` INT UNSIGNED NULL DEFAULT NULL AFTER `caseNumber`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` ADD `clientName` VARCHAR(255) NULL DEFAULT NULL AFTER `clientId`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` ADD `agentId` INT UNSIGNED NULL DEFAULT NULL AFTER `clientName`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` ADD `agentName` VARCHAR(255) NULL DEFAULT NULL AFTER `agentId`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` ADD `callCenterId` INT UNSIGNED NULL DEFAULT NULL AFTER `agentName`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` ADD `callCenterName` VARCHAR(255) NULL DEFAULT NULL AFTER `callCenterId`;"
    );

    await queryInterface.addIndex("mobileAppUsageReportDetails", ["clientId"]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "clientName",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", ["agentId"]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", ["agentName"]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "callCenterId",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "callCenterName",
    ]);

    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "workshopName",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "mechanicName",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "mechanicContactNumber",
    ]);
  },
  down: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP INDEX `mobile_app_usage_report_details_client_id`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP INDEX `mobile_app_usage_report_details_client_name`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP INDEX `mobile_app_usage_report_details_agent_id`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP INDEX `mobile_app_usage_report_details_agent_name`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP INDEX `mobile_app_usage_report_details_call_center_id`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP INDEX `mobile_app_usage_report_details_call_center_name`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP `clientId`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP `clientName`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP `agentId`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP `agentName`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP `callCenterId`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP `callCenterName`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP INDEX `mobile_app_usage_report_details_workshop_name`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP INDEX `mobile_app_usage_report_details_mechanic_name`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUsageReportDetails` DROP INDEX `mobile_app_usage_report_details_mechanic_contact_number`;"
    );
  },
};
