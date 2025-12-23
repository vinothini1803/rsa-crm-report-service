import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
    up: async (queryInterface: QueryInterface) => {
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` ADD `clientId` INT UNSIGNED NULL DEFAULT NULL AFTER `caseId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` ADD `clientName` VARCHAR(255) NULL DEFAULT NULL AFTER `clientId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` ADD `agentId` INT UNSIGNED NULL DEFAULT NULL AFTER `clientName`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` ADD `agentName` VARCHAR(255) NULL DEFAULT NULL AFTER `agentId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` ADD `callCenterId` INT UNSIGNED NULL DEFAULT NULL AFTER `agentName`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` ADD `callCenterName` VARCHAR(255) NULL DEFAULT NULL AFTER `callCenterId`;"
        );

        await queryInterface.addIndex("aspPortalSyncCallsReportDetails", ["clientId"]);
        await queryInterface.addIndex("aspPortalSyncCallsReportDetails", ["clientName"]);
        await queryInterface.addIndex("aspPortalSyncCallsReportDetails", ["agentId"]);
        await queryInterface.addIndex("aspPortalSyncCallsReportDetails", ["agentName"]);
        await queryInterface.addIndex("aspPortalSyncCallsReportDetails", ["callCenterId"]);
        await queryInterface.addIndex("aspPortalSyncCallsReportDetails", ["callCenterName"]);
    },
    down: async (queryInterface: QueryInterface) => {
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` DROP INDEX `asp_portal_sync_calls_report_details_client_id`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` DROP INDEX `asp_portal_sync_calls_report_details_client_name`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` DROP INDEX `asp_portal_sync_calls_report_details_agent_id`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` DROP INDEX `asp_portal_sync_calls_report_details_agent_name`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` DROP INDEX `asp_portal_sync_calls_report_details_call_center_id`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` DROP INDEX `asp_portal_sync_calls_report_details_call_center_name`;"
        );

        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` DROP `clientId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` DROP `clientName`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` DROP `agentId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` DROP `agentName`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` DROP `callCenterId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspPortalSyncCallsReportDetails` DROP `callCenterName`;"
        );
    },
};

