import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  async up(queryInterface: QueryInterface, Sequelize: typeof DataTypes) {
    await queryInterface.sequelize.query(
      "ALTER TABLE `reports` ADD `excelName` VARCHAR(255) NULL AFTER `description`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `reportColumns` ADD `columnQuery` TEXT NULL AFTER `columnName`;"
    );
  },

  async down(queryInterface: QueryInterface, Sequelize: typeof DataTypes) {
    await queryInterface.sequelize.query(
      "ALTER TABLE `reports` DROP `excelName`;"
    );

    await queryInterface.sequelize.query(
      "ALTER TABLE `reportColumns` DROP `columnQuery`;"
    );
  },
};
