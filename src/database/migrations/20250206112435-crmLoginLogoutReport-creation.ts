import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("loginLogoutReportDetails", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      userLogId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
      },
      fullName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      loginDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      logoutDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      callCenterName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      deletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("loginLogoutReportDetails");
  },
};
