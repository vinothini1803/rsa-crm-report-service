import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
    up: async (queryInterface: QueryInterface) => {
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` ADD `clientId` INT UNSIGNED NULL DEFAULT NULL AFTER `caseId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` ADD `clientName` VARCHAR(255) NULL DEFAULT NULL AFTER `clientId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` ADD `agentId` INT UNSIGNED NULL DEFAULT NULL AFTER `clientName`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` ADD `agentName` VARCHAR(255) NULL DEFAULT NULL AFTER `agentId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` ADD `callCenterId` INT UNSIGNED NULL DEFAULT NULL AFTER `agentName`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` ADD `callCenterName` VARCHAR(255) NULL DEFAULT NULL AFTER `callCenterId`;"
        );

        await queryInterface.addIndex("commentsDataReportDetails", ["clientId"]);
        await queryInterface.addIndex("commentsDataReportDetails", ["clientName"]);
        await queryInterface.addIndex("commentsDataReportDetails", ["agentId"]);
        await queryInterface.addIndex("commentsDataReportDetails", ["agentName"]);
        await queryInterface.addIndex("commentsDataReportDetails", ["callCenterId"]);
        await queryInterface.addIndex("commentsDataReportDetails", ["callCenterName"]);
    },
    down: async (queryInterface: QueryInterface) => {
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` DROP INDEX `comments_data_report_details_client_id`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` DROP INDEX `comments_data_report_details_client_name`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` DROP INDEX `comments_data_report_details_agent_id`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` DROP INDEX `comments_data_report_details_agent_name`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` DROP INDEX `comments_data_report_details_call_center_id`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` DROP INDEX `comments_data_report_details_call_center_name`;"
        );

        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` DROP `clientId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` DROP `clientName`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` DROP `agentId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` DROP `agentName`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` DROP `callCenterId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `commentsDataReportDetails` DROP `callCenterName`;"
        );
    },
};

