import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
    up: async (queryInterface: QueryInterface) => {
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspRejectionReportDetails` ADD `rmId` INT UNSIGNED NULL DEFAULT NULL AFTER `nearestCity`;"
        );

        await queryInterface.addIndex("aspRejectionReportDetails", ["rmId"]);
    },
    down: async (queryInterface: QueryInterface) => {
        await queryInterface.sequelize.query(
            "ALTER TABLE `aspRejectionReportDetails` DROP INDEX `asp_rejection_report_details_rm_id`;"
        );

        await queryInterface.sequelize.query(
            "ALTER TABLE `aspRejectionReportDetails` DROP `rmId`;"
        );
    },
};

