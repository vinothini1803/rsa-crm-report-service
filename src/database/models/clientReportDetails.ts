import { DataTypes } from "sequelize";
import { sequelize } from "../connection";

const clientReportDetails = sequelize.define(
  "clientReportDetails",
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    caseId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
      unique: true,
    },
    caseNumber: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    caseCreatedDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    dayNight: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    caseClientName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    caseClosedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    firstAgentPickTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    firstAspAssignTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    firstAspAssignMode: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    firstAspAcceptedChannel: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    timeTakenToFirstAccept: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    locationUpdatedDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    slaEstimatedTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    firstAspReachTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    timeTakenForFirstServiceInMinutes: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    firstAspDelayTime: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    ticketStatus: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    serviceDesc: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    cancelDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    reasonForCancellation: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    cancelRemarks: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    slaSubcat: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    slaMetOrNot: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    caseDelayReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    requestBy: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    ownerName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    natureOfComplaintCustomerVerbatim: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    slaCat: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    customerName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    currentUserName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    currentMobileNumber: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    maskedCurrentMobileNumber: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    customerCallerTelephoneNumber: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    maskedCustomerCallerTelephoneNumber: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    vehicleRegistrationNumber: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    vehicleMake: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    vehicleModel: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    runningKm: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    vin: {
      type: DataTypes.STRING(60),
      allowNull: true,
    },
    dateOfPurchase: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    policyNumber: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    typeOfEligibility: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    policyType: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    voc: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    customerRating: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    customerComment: {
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
    locationCategory: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    nearestCity: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    rmName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    mechServiceStatus: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    mechServiceEndDateTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    mechAspName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    mechAspCity: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    mechAspDelayedReason: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    mechAspReachTimeDelayedReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    mechAspTotalKm: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    mechDisposition: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    mechDispositionCategory: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    mechDispositionSubCategory: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    mechAspStatus: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    successfullMechAspActivityEndTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    mechResolutionDelayReason: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    mechResolutionTimeDuration: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    mechGoogleKm: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    mechMobileKm: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    towServiceStatus: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    towServiceEndDateTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    towAspReachedDealerLocationDateTime: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    towAspName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    towAspCity: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    towAspDelayedReason: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    towAspReachTimeDelayedReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    towAspTotalKm: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    towDisposition: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    towDispositionCategory: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    towDispositionSubCategory: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    towAspStatus: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    towGoogleKm: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    towMobileKm: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    towDropDelayReason: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    towDuration: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    cabAspName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    cabAspCity: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    cabAspTotalKm: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    cabAspStatus: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    custodyAspName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    custodyAspCity: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    custodyAspDelayedReason: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    custodyAspTotalKm: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    custodyAspStatus: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    dropLocationType: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    dealerCode: {
      type: DataTypes.STRING(60),
      allowNull: true,
    },
    directedDealership: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    directedLocation: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    asmName: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    asmNumber: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    locationCaptureMode: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    serviceOrg: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    locType: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    closeCancelBy: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    firstAspAssignedBy: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    commandCenterAgent: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    caseIdGuid: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: true,
    },
    policyStartDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    policyEndDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    vehicleAcknowledgedBy: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    number: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    premiumOrPrivilege: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    customerEscalationFlag: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    womenAssistIndicator: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    csr: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    relatedBoId: {
      type: DataTypes.STRING(255),
      allowNull: true,
    },
    reminderTask: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    assignmentDelayReason: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    subStatus: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    chargerName: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    tmsrNumber: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    region: {
      type: DataTypes.TEXT,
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
    tableName: "clientReportDetails",
  }
);

export default clientReportDetails;

