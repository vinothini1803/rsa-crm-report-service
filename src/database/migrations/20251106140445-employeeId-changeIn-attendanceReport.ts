import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `attendanceReportDetails` CHANGE `employeeId` `employeeId` VARCHAR(60) NULL"
    );
  },
  down: async (queryInterface: QueryInterface) => {
    await queryInterface.sequelize.query(
      "ALTER TABLE `attendanceReportDetails` CHANGE `employeeId` `employeeId` INT NOT NULL"
    );
  },
};
