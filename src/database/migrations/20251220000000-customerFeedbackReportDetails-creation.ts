import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("customerFeedbackReportDetails", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      caseFeedbackId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
      },
      caseDetailId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
      },
      caseNumber: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      caseCreatedDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      clientId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
      },
      clientName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      agentId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
      },
      agentName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      callCenterId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
      },
      callCenterName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      rmName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      customerName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      mobileNumber: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      vehicleNumber: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      state: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      city: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      customerVoice: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      languageId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
      },
      languageName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      callStatusId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
      },
      callStatusName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      customerFeedback: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      notConnectedReason: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      comments: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      question1: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      question2: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      question3: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      question4: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      question5: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      question6: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      question7: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      question8: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      question9: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      question10: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      createdByName: {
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
    await queryInterface.dropTable("customerFeedbackReportDetails");
  },
};

