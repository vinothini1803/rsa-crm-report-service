import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
    up: async (queryInterface: QueryInterface) => {
        await queryInterface.sequelize.query(
            "ALTER TABLE `remindersReportDetails` ADD `clientId` INT UNSIGNED NULL DEFAULT NULL AFTER `relatedId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `remindersReportDetails` ADD `clientName` VARCHAR(255) NULL DEFAULT NULL AFTER `clientId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `remindersReportDetails` ADD `agentId` INT UNSIGNED NULL DEFAULT NULL AFTER `clientName`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `remindersReportDetails` ADD `agentName` VARCHAR(255) NULL DEFAULT NULL AFTER `agentId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `remindersReportDetails` ADD `callCenterId` INT UNSIGNED NULL DEFAULT NULL AFTER `agentName`;"
        );

        await queryInterface.addIndex("remindersReportDetails", ["clientId"]);
        await queryInterface.addIndex("remindersReportDetails", ["clientName"]);
        await queryInterface.addIndex("remindersReportDetails", ["agentId"]);
        await queryInterface.addIndex("remindersReportDetails", ["agentName"]);
        await queryInterface.addIndex("remindersReportDetails", ["callCenterId"]);
    },
    down: async (queryInterface: QueryInterface) => {
        await queryInterface.sequelize.query(
            "ALTER TABLE `remindersReportDetails` DROP INDEX `reminders_report_details_client_id`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `remindersReportDetails` DROP INDEX `reminders_report_details_client_name`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `remindersReportDetails` DROP INDEX `reminders_report_details_agent_id`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `remindersReportDetails` DROP INDEX `reminders_report_details_agent_name`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `remindersReportDetails` DROP INDEX `reminders_report_details_call_center_id`;"
        );

        await queryInterface.sequelize.query(
            "ALTER TABLE `remindersReportDetails` DROP `clientId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `remindersReportDetails` DROP `clientName`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `remindersReportDetails` DROP `agentId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `remindersReportDetails` DROP `agentName`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `remindersReportDetails` DROP `callCenterId`;"
        );
    },
};

