import { DataTypes } from "sequelize";
import { sequelize } from "../connection";

const customerFeedbackReportDetails = sequelize.define(
  "customerFeedbackReportDetails",
  {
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
    feedbackCreatedDate: {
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
    reasonsForNotConnecting: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    howWouldYouRateTheOverallServiceProvidedToYou: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    wasTheCallCenterAgentHelpfulInCoordinatingTheService: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    didTheTechnicianOrTowingDriverArriveOnTimeAtYourBdLocation: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    howWasTheBehaviorOfTheTechnicianOrTowingDriverTowardsYou: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    wouldYouRecommendOurRsaServiceToYourFriendsOrRelatives: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    areYouSatisfiedWithTheRsaService: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    wouldYouRecommendOurRsaServiceToYourFriendsAndFamily: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    issuesWith: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    bifurcationOfIssueSeverity: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    reasonForNotSatisfied: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    createdByName: {
      type: DataTypes.STRING(255),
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
    paranoid: true,
  }
);

export default customerFeedbackReportDetails;

