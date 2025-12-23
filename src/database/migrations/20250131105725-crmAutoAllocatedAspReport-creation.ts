import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("autoAllocatedAspReportDetails", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      activityId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
      },
      caseId: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      vehicleRegistrationNumber: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      clientName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      callCenterName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      service: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      subService: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      breakdownLocation: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      breakdownArea: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      breakdownNearestCity: {
        type: DataTypes.STRING(199),
        allowNull: true,
      },
      rmNameBasedOnBreakdownLocation: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      aspName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      aspCode: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      aspCity: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      aspState: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      serviceStatus: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      caseStatus: {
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
    await queryInterface.dropTable("autoAllocatedAspReportDetails");
  },
};
