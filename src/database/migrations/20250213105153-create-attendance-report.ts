import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("attendanceReportDetails", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      attendanceId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      employeeId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      name: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      attendanceStatus: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      shiftStartTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      shiftEndTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      shiftHours: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      punchInTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      punchOutTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      punchInAddress: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      punchOutAddress: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      loginStatus: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      lastLoginDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      deviceName: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      mechContactNumber: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      ASPCode: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      workShopName: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      rmUserName: {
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
    await queryInterface.dropTable("attendanceReportDetails");
  },
};
