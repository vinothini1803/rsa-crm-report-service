import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `autoAllocatedAspReportDetails` ADD `clientId` INT UNSIGNED NULL DEFAULT NULL AFTER `caseId`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `autoAllocatedAspReportDetails` ADD `agentId` INT UNSIGNED NULL DEFAULT NULL AFTER `clientName`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `autoAllocatedAspReportDetails` ADD `agentName` VARCHAR(255) NULL DEFAULT NULL AFTER `agentId`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `autoAllocatedAspReportDetails` ADD `callCenterId` INT UNSIGNED NULL DEFAULT NULL AFTER `callCenterName`;"
    );

    await queryInterface.addIndex("autoAllocatedAspReportDetails", ["clientId"]);
    await queryInterface.addIndex("autoAllocatedAspReportDetails", ["agentId"]);
    await queryInterface.addIndex("autoAllocatedAspReportDetails", ["agentName"]);
    await queryInterface.addIndex("autoAllocatedAspReportDetails", ["callCenterId"]);
  },
  down: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `autoAllocatedAspReportDetails` DROP INDEX `auto_allocated_asp_report_details_client_id`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `autoAllocatedAspReportDetails` DROP INDEX `auto_allocated_asp_report_details_agent_id`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `autoAllocatedAspReportDetails` DROP INDEX `auto_allocated_asp_report_details_agent_name`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `autoAllocatedAspReportDetails` DROP INDEX `auto_allocated_asp_report_details_call_center_id`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `autoAllocatedAspReportDetails` DROP `clientId`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `autoAllocatedAspReportDetails` DROP `agentId`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `autoAllocatedAspReportDetails` DROP `agentName`;"
    );
    await queryInterface.sequelize.query(
      "ALTER TABLE `autoAllocatedAspReportDetails` DROP `callCenterId`;"
    );
  },
};

