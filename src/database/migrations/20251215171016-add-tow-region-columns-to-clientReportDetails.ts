import { QueryInterface } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD `dayNight` VARCHAR(10) NULL AFTER `caseCreatedDate`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD `towServiceEndDateTime` DATETIME NULL AFTER `towServiceStatus`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD `towAspReachedDealerLocationDateTime` DATETIME NULL AFTER `towServiceEndDateTime`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD `towAspReachTimeDelayedReason` TEXT NULL AFTER `towAspDelayedReason`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` ADD `region` TEXT NULL AFTER `assignmentDelayReason`;"
    );
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP dayNight;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP towServiceEndDateTime;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP towAspReachedDealerLocationDateTime;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP towAspReachTimeDelayedReason;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `clientReportDetails` DROP region;"
    );
  },
};
