import { DataTypes } from "sequelize";
import { sequelize } from "../connection";

const autoAllocatedAspReportDetails = sequelize.define(
  "autoAllocatedAspReportDetails",
  {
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
    clientId: {
      type: DataTypes.INTEGER.UNSIGNED,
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
    rmBasedOnAspCity: {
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
    acceptedDateTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    deletedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    collate: "utf8mb4_general_ci",
    timestamps: true,
  }
);

export default autoAllocatedAspReportDetails;
