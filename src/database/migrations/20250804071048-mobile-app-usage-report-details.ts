import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("mobileAppUsageReportDetails", {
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
      workshopName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      aspState: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      aspCity: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      aspLocation: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      caseId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
      },
      caseNumber: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      caseCreatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      mode: {
        type: DataTypes.STRING(10),
        allowNull: true,
      },
      activityId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        unique: true,
      },
      activityNumber: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      service: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      subService: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      activityCreatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      serviceAcceptedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      startedToPickupOrBdAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      reachedToPickupOrBdAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      startedToDropAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      reachedToDropAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      endServiceAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      startedToGarageAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      reachedToGarageAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      aspVehicleRegistrationNumber: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      rmName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      mechanicCode: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      mechanicName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      mechanicContactNumber: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      mobileUsage: {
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

    await queryInterface.addIndex("mobileAppUsageReportDetails", ["aspCode"]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", ["aspState"]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", ["aspCity"]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "aspLocation",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", ["caseId"]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "caseNumber",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "caseCreatedAt",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", ["mode"]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "activityId",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "activityNumber",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", ["service"]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "subService",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "activityCreatedAt",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "serviceAcceptedAt",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "startedToPickupOrBdAt",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "reachedToPickupOrBdAt",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "startedToDropAt",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "reachedToDropAt",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "endServiceAt",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "startedToGarageAt",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "reachedToGarageAt",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "aspVehicleRegistrationNumber",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", ["rmName"]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "mechanicCode",
    ]);
    await queryInterface.addIndex("mobileAppUsageReportDetails", [
      "mobileUsage",
    ]);
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("mobileAppUsageReportDetails");
  },
};
