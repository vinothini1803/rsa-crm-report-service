import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `loginLogoutReportDetails` ADD `role` VARCHAR(255) NULL DEFAULT NULL AFTER `userLogId`;"
    );
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `loginLogoutReportDetails` DROP `role`;"
    );
  },
};

