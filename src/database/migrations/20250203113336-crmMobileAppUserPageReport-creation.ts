import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("mobileAppUserPageReportDetails", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      aspCode: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      logType: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      field: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      userType: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      oldValue: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      newValue: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      createdBy: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      city: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      caseId: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      technicianName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      mobileNumber: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      empCode: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      rmUserName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      vehicleNumber: {
        type: DataTypes.STRING(20),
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
    await queryInterface.dropTable("mobileAppUserPageReportDetails");
  },
};
