import { QueryInterface } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD COLUMN `mechServiceEndDateTime` DATETIME NULL AFTER `mechServiceStatus`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` ADD COLUMN `mechServiceEndDateTime` DATETIME NULL AFTER `mechServiceStatus`;"
    );
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP COLUMN `mechServiceEndDateTime`;"
    );
    
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportWithMobileNumberDetails` DROP COLUMN `mechServiceEndDateTime`;"
    );
  },
};
