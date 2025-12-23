import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
    up: async (queryInterface: QueryInterface) => {
        await queryInterface.sequelize.query(
            "ALTER TABLE `agentProductivityReportDetails` ADD `callCenterId` INT UNSIGNED NULL DEFAULT NULL AFTER `agentName`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `agentProductivityReportDetails` ADD `callCenterName` VARCHAR(255) NULL DEFAULT NULL AFTER `callCenterId`;"
        );
    },
    down: async (queryInterface: QueryInterface) => {
        await queryInterface.sequelize.query(
            "ALTER TABLE `agentProductivityReportDetails` DROP `callCenterId`;"
        );
        await queryInterface.sequelize.query(
            "ALTER TABLE `agentProductivityReportDetails` DROP `callCenterName`;"
        );
    },
};

