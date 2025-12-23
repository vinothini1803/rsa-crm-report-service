import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` ADD `clientId` INT UNSIGNED NULL DEFAULT NULL AFTER `caseId`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` ADD `clientName` VARCHAR(255) NULL DEFAULT NULL AFTER `clientId`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` ADD `agentId` INT UNSIGNED NULL DEFAULT NULL AFTER `clientName`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` ADD `agentName` VARCHAR(255) NULL DEFAULT NULL AFTER `agentId`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` ADD `callCenterId` INT UNSIGNED NULL DEFAULT NULL AFTER `agentName`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` ADD `callCenterName` VARCHAR(255) NULL DEFAULT NULL AFTER `callCenterId`;"
    );

    await queryInterface.addIndex("aspRejectionReportDetails", ["clientId"]);
    await queryInterface.addIndex("aspRejectionReportDetails", ["clientName"]);
    await queryInterface.addIndex("aspRejectionReportDetails", ["agentId"]);
    await queryInterface.addIndex("aspRejectionReportDetails", ["agentName"]);
    await queryInterface.addIndex("aspRejectionReportDetails", ["callCenterId"]);
    await queryInterface.addIndex("aspRejectionReportDetails", ["callCenterName"]);
  },
  down: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` DROP INDEX `asp_rejection_report_details_client_id`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` DROP INDEX `asp_rejection_report_details_client_name`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` DROP INDEX `asp_rejection_report_details_agent_id`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` DROP INDEX `asp_rejection_report_details_agent_name`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` DROP INDEX `asp_rejection_report_details_call_center_id`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` DROP INDEX `asp_rejection_report_details_call_center_name`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` DROP `clientId`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` DROP `clientName`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` DROP `agentId`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` DROP `agentName`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` DROP `callCenterId`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspRejectionReportDetails` DROP `callCenterName`;"
    );
  },
};

