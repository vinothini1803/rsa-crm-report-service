import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("aspRejectionReportDetails", {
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
      createdDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      accountName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      currentContactName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      currentContactNumber: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      voiceOfCustomer: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      breakdownLocation: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      area: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      state: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      zipCode: {
        type: DataTypes.STRING(10),
        allowNull: true,
      },
      locationType: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      nearestCity: {
        type: DataTypes.STRING(199),
        allowNull: true,
      },
      rmName: {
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
      aspCode: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      aspContactName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      rejectedReason: {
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
    await queryInterface.dropTable("aspRejectionReportDetails");
  },
};
