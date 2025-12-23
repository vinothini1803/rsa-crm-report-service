import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("aspPortalSyncCallsReportDetails", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      createdDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      caseId: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      caseStatus: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      activityId: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      request: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      response: {
        type: DataTypes.TEXT,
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
    await queryInterface.dropTable("aspPortalSyncCallsReportDetails");
  },
};
