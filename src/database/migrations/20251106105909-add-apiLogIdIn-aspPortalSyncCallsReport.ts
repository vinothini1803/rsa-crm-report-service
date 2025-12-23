import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspPortalSyncCallsReportDetails` ADD `apiLogId` INT(10) UNSIGNED NULL AFTER `id`"
    );
  },
  down: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `aspPortalSyncCallsReportDetails` DROP apiLogId;"
    );
  },
};
