import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUserPageReportDetails` ADD `service` VARCHAR(255) NULL DEFAULT NULL AFTER `caseId`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUserPageReportDetails` ADD `subService` VARCHAR(255) NULL DEFAULT NULL AFTER `service`;"
    );
  },
  down: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUserPageReportDetails` DROP service;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `mobileAppUserPageReportDetails` DROP subService;"
    );
  },
};
