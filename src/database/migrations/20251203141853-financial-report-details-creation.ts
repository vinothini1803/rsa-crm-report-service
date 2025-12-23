import { QueryInterface, DataTypes } from "sequelize";

module.exports = {
  up: async (queryInterface: QueryInterface) => {
    await queryInterface.createTable("financialReportDetails", {
      id: {
        type: DataTypes.INTEGER.UNSIGNED,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      activityId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
      },
      caseId: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false,
      },
      caseNumber: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      subject: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      createdDate: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      agentPickTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      dataFilledOnDatetime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      accountName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      customerName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      customerNumber: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      maskedCustomerNumber: {
        type: DataTypes.STRING(20),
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
      maskedCurrentContactNumber: {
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
      runningKms: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      vinNumber: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      saleDate: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      policyNo: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      serviceEligibility: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      voc: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      bdLocation: {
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
      locationCategory: {
        type: DataTypes.STRING(255),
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
      service: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      subService: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      ticketStatus: {
        type: DataTypes.STRING(255),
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
      timeTakenToAssignAsp: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      aspReachedBdInMin: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      slaAchievedDelayed: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      delayedTime: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      delayedReason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      nearestAspCode: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      nearestAspName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      aspCode: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      workshopName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      aspContactName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      mechanicName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      mechanicContact: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      workshopCity: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      workshopState: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      aspEmail: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      rmName1: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      acceptedDateTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      bdReachedDateTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      reachedBdRemarks: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      waitingTime: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      totalTravelledKm: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      onwardGoogleKm: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      onwardAspKm: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      aspBdKmRemarks: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      dropDealerGoogleKm: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      dropDealerAspKm: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      returnGoogleKm: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      returnAspKm: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      excessKm: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      aspStatus: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      returnedEmpty: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      returnedEmptyDatetime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      aspCancelReason: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      nearestDealerCode: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      nearestDealerName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      nearestDealerLocation: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      dropDealerCode: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      dropDealerName: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      dropLocation: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      dealerReachedDateTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      serviceDesc: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      membershipCharges: {
        type: DataTypes.DECIMAL(12, 2).UNSIGNED,
        allowNull: true,
      },
      serviceCharges: {
        type: DataTypes.DECIMAL(12, 2).UNSIGNED,
        allowNull: true,
      },
      excessCharges: {
        type: DataTypes.DECIMAL(12, 2).UNSIGNED,
        allowNull: true,
      },
      tollCharges: {
        type: DataTypes.DECIMAL(12, 2).UNSIGNED,
        allowNull: true,
      },
      greenTaxCharges: {
        type: DataTypes.DECIMAL(12, 2).UNSIGNED,
        allowNull: true,
      },
      statePermitCharges: {
        type: DataTypes.DECIMAL(12, 2).UNSIGNED,
        allowNull: true,
      },
      chargesCollFromCust: {
        type: DataTypes.DECIMAL(12, 2).UNSIGNED,
        allowNull: true,
      },
      chargesNotPaidByCust: {
        type: DataTypes.DECIMAL(12, 2).UNSIGNED,
        allowNull: true,
      },
      financeUpdatedAgent: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      servicedAspStartLocation: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      servicedAspEndLocation: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      financeReportSerialNo: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      paidTo: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      paymentReceiptNo: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      serviceStatus: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      servicedBy: {
        type: DataTypes.STRING(20),
        allowNull: true,
      },
      closureDateTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      cancelDateTime: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      reasonForCancellation: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      breakdownSubCategory: {
        type: DataTypes.STRING(255),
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
      caseDelayReason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      assignmentDelayReason: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      bdLatitude: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      bdLongitude: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      servicedAspStartLatitude: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      servicedAspStartLongitude: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      servicedAspEndLatitude: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      servicedAspEndLongitude: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      dropDealerLatitude: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      dropDealerLongitude: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      returnCancelStatus: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      maturedStatus: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      callCenter: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      commandCenterAgent: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      serviceOrg: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      locType: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      derivedServiceStatus: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      caseIdGuid: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true,
      },
      googleLinks: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      aspNumber: {
        type: DataTypes.STRING(60),
        allowNull: true,
      },
      vehicleAcknowledgedBy: {
        type: DataTypes.STRING(255),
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
      serviceDisposition: {
        type: DataTypes.STRING(255),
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

    // Add unique constraint with name
    await queryInterface.addConstraint("financialReportDetails", {
      fields: ["activityId"],
      type: "unique",
      name: "financialReport_activityId_unique",
    });
  },

  down: async (queryInterface: QueryInterface) => {
    await queryInterface.dropTable("financialReportDetails");
  },
};

