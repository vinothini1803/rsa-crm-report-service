import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("agentProductivityReportDetails", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      agentProductivityLogId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        unique: true,
      },
      agentId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
      },
      agentName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      date: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      loginDatetime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      activeTime: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Total active time in seconds",
      },
      idleTime: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: "Total idle time in seconds",
      },
      currentWorkingStatus: {
        type: DataTypes.STRING(20),
        allowNull: true,
        defaultValue: "Idle",
      },
      totalTicketCount: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },
      pendingTicketCount: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },
      inProgressTicketCount: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },
      completedTicketCount: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
        defaultValue: 0,
      },
      lastCaseAllocatedDateTime: {
        type: DataTypes.DATE,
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
    await queryInterface.dropTable("agentProductivityReportDetails");
  },
};

