import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `autoAllocatedAspReportDetails` ADD `rmBasedOnAspCity` VARCHAR(255) NULL DEFAULT NULL AFTER `aspState`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `autoAllocatedAspReportDetails` ADD `acceptedDateTime` DATETIME NULL DEFAULT NULL AFTER `caseStatus`;"
    );
  },
  down: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `autoAllocatedAspReportDetails` DROP rmBasedOnAspCity;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `autoAllocatedAspReportDetails` DROP acceptedDateTime;"
    );
  },
};
