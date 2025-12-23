import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("mechanicStatusReportDetails", {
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
      userLogId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
      },
      aspCode: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      mechanicName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      mechanicCode: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      type: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      loginTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      activeTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      awayTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      rmName: {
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
    await queryInterface.dropTable("mechanicStatusReportDetails");
  },
};
