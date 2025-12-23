import { DataTypes } from "sequelize";
import { sequelize } from "../connection";

const mobileAppUsageReportDetails = sequelize.define(
  "mobileAppUsageReportDetails",
  {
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
    serviceRejectedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    serviceCanceledAt: {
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

export default mobileAppUsageReportDetails;
