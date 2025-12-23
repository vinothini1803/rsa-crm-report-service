import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` ADD COLUMN `feedbackCreatedDate` DATETIME NULL DEFAULT NULL AFTER `caseCreatedDate`;"
    );
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `customerFeedbackReportDetails` DROP COLUMN `feedbackCreatedDate`;"
    );
  },
};

