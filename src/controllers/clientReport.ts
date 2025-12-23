import { Request, Response } from "express";
import {
  ClientReportDetails,
  ReportSyncTables,
} from "../database/models";
import { Op, QueryTypes } from "sequelize";
import { sequelize } from "../database/connection";
import moment from "moment-timezone";
import Utils from "../lib/utils";

export namespace clientReportController {
  export async function sync(req: Request, res: Response) {
    try {
      const reportSyncTableDetail: any = await Utils.getIdsToSync(
        "clientReportDetails"
      );
      if (!reportSyncTableDetail.success) {
        return res.status(200).json({
          success: false,
          error: reportSyncTableDetail.error,
        });
      }

      if (!reportSyncTableDetail.entityIds || reportSyncTableDetail.entityIds.length === 0) {
        return res.status(200).json({
          success: false,
          error: "No case IDs found to sync",
        });
      }

      await ReportSyncTables.update(
        {
          isSynced: 1, // SYNC RUNNING
        },
        {
          where: {
            id: {
              [Op.in]: reportSyncTableDetail.reportSyncTableIds,
            },
          },
        }
      );

      const commaSeparatedCaseIds = reportSyncTableDetail.entityIds.join(",");

      const caseReportData: any = await sequelize.query(
        `SELECT 
            caseDetails.id as caseId,
            caseDetails.caseNumber,
            caseDetails.createdAt as caseCreatedDate,
            CASE 
              WHEN HOUR(caseDetails.createdAt) >= 6 AND HOUR(caseDetails.createdAt) < 22 THEN 'Day'
              ELSE 'Night'
            END as dayNight,
            caseDetails.agentId,
            caseDetails.closedAt as caseClosedAt,
            caseDetails.closureRating,
            caseDetails.statusId,
            caseDetails.registrationNumber,
            caseDetails.vin,
            caseDetails.vehicleMakeId,
            caseDetails.vehicleModelId,
            caseDetails.subjectID,
            caseDetails.clientId,
            caseDetails.cancelReasonId,
            caseDetails.cancelDate,
            caseDetails.cancelRemarks,
            caseDetails.closureRemarks,
            caseInformations.customerContactName as caseInfoCustomerContactName,
            caseInformations.customerCurrentContactName as caseInfoCustomerCurrentContactName,
            caseInformations.customerCurrentMobileNumber as caseInfoCustomerCurrentMobileNumber,
            caseInformations.customerAlternateMobileNumber as caseInfoCustomerAlternateMobileNumber,
            caseInformations.runningKm as caseInfoRunningKm,
            caseInformations.saleDate as caseInfoSaleDate,
            caseInformations.policyNumber as caseInfoPolicyNumber,
            caseInformations.serviceEligibility as caseInfoServiceEligibility,
            caseInformations.voiceOfCustomer as caseInfoVOC,
            caseInformations.breakdownLocation as caseInfoBDLocation,
            caseInformations.breakdownAreaId,
            caseInformations.breakdownLocationStateId,
            caseInformations.breakdownLocationUpdatedAt,
            caseInformations.dropLocationTypeId,
            caseInformations.dropDealerId,
            caseInformations.vehicleLocationId,
            caseInformations.policyPremiumId,
            caseInformations.serviceId,
            caseInformations.subServiceId,
            caseInformations.womenAssist as caseInfoWomenAssist,
            serviceDescriptions.name as caseServiceDescription,
            caseInformations.getLocationViaId as locationCaptureModeId,
            caseInformations.policyStartDate as caseInfoPolicyStartDate,
            caseInformations.policyEndDate as caseInfoPolicyEndDate,
            caseInformations.irateCustomer,
            clients.name as caseClientName,
            caseStatuses.name as caseStatusName,
            caseSubjects.name as caseSubjectName,
            agentUser.name as caseAgentName,
            agentUser.callCenterId as agentCallCenterId,
            createdByUser.name as caseCreatedByName,
            vehicleMakes.name as caseVehicleMakeName,
            vehicleModels.name as caseVehicleModelName,
            breakdownArea.name as breakdownAreaName,
            breakdownArea.pincode as breakdownAreaPinCode,
            breakdownArea.locationCategoryId,
            breakdownArea.locationTypeId as breakdownAreaLocationTypeId,
            breakdownArea.nearestCityId,
            breakdownArea.rmId,
            breakdownState.name as breakdownStateName,
            breakdownAreaLocationCategory.name as breakdownAreaLocationCategoryName,
            nearestCities.name as breakdownAreaNearestCity,
            breakdownAreaRmUser.name as breakdownAreaRmName,
            breakdownAreaLocationType.name as breakdownAreaLocationTypeName,
            breakdownArea.serviceOrganisationId as breakdownAreaServiceOrganisationId,
            breakdownArea.regionId as breakdownAreaRegionId,
            breakdownAreaRegion.name as breakdownAreaRegionName,
            breakdownAreaServiceOrganisation.name as breakdownAreaServiceOrganisationName,
            dropLocationType.name as caseInfoDropLocationTypeName,
            dropDealer.code as caseInfoDropDealerCode,
            dropDealer.name as caseInfoDropDealerName,
            dropDealer.oemAsmName as caseInfoDropDealerOemAsmName,
            dropDealer.oemAsmNumber as caseInfoDropDealerOemAsmNumber,
            caseInformations.customerPreferredLocationId,
            caseInformations.dropLocation,
            vehicleLocation.name as locType,
            policyPremiums.name as caseInfoPolicyPremium,
            getLocationVia.name as locationCaptureMode,
            caseCancelReasons.name as caseCancelReasonName,
            policyTypes.name as policyTypeName,
            callCenters.isCommandCenter as callCenterIsCommandCenter,
            (SELECT activities.agentPickedAt 
             FROM \`rsa-crm-case-management\`.activities 
             WHERE activities.caseDetailId = caseDetails.id 
               AND activities.agentPickedAt IS NOT NULL 
             ORDER BY activities.agentPickedAt ASC 
             LIMIT 1) as firstAgentPickTime,
            (SELECT activities.aspServiceAcceptedAt 
             FROM \`rsa-crm-case-management\`.activities 
             WHERE activities.caseDetailId = caseDetails.id 
               AND activities.aspServiceAcceptedAt IS NOT NULL 
             ORDER BY activities.aspServiceAcceptedAt ASC 
             LIMIT 1) as firstAspAssignTime,
            (SELECT activities.isAspAutoAllocated 
             FROM \`rsa-crm-case-management\`.activities 
             WHERE activities.caseDetailId = caseDetails.id 
               AND activities.aspServiceAcceptedAt IS NOT NULL 
             ORDER BY activities.aspServiceAcceptedAt ASC 
             LIMIT 1) as firstAspAssignMode,
            (SELECT activities.serviceAcceptedInApp 
             FROM \`rsa-crm-case-management\`.activities 
             WHERE activities.caseDetailId = caseDetails.id 
               AND activities.aspServiceAcceptedAt IS NOT NULL 
             ORDER BY activities.aspServiceAcceptedAt ASC 
             LIMIT 1) as firstAspAcceptedChannel,
            (SELECT activities.aspReachedToBreakdownAt 
             FROM \`rsa-crm-case-management\`.activities 
             WHERE activities.caseDetailId = caseDetails.id 
               AND activities.aspReachedToBreakdownAt IS NOT NULL 
             ORDER BY activities.aspReachedToBreakdownAt ASC 
             LIMIT 1) as firstAspReachTime,
            (SELECT activities.proposedDelayReasonId 
             FROM \`rsa-crm-case-management\`.activities 
             WHERE activities.caseDetailId = caseDetails.id 
               AND activities.aspReachedToBreakdownAt IS NOT NULL 
             ORDER BY activities.aspReachedToBreakdownAt ASC 
             LIMIT 1) as firstAspReachProposedDelayReasonId,

            (SELECT activities.id 
             FROM \`rsa-crm-case-management\`.activities 
             WHERE activities.caseDetailId = caseDetails.id 
               AND activities.aspReachedToBreakdownAt IS NOT NULL 
             ORDER BY activities.aspReachedToBreakdownAt ASC 
             LIMIT 1) as slaCheckActivityId,

            (SELECT users.name 
             FROM \`rsa-crm-user\`.users as users
             WHERE users.id = (
               SELECT activities.aspAssignedById 
               FROM \`rsa-crm-case-management\`.activities 
               WHERE activities.caseDetailId = caseDetails.id 
                 AND activities.aspServiceAcceptedAt IS NOT NULL 
               ORDER BY activities.aspServiceAcceptedAt ASC 
               LIMIT 1
             )
            ) as firstAspAssignedByName,

            (SELECT IF(EXISTS(
              SELECT 1 
              FROM \`rsa-crm-case-management\`.reminders 
              WHERE (reminders.caseDetailId = caseDetails.id 
                OR reminders.activityId IN (
                  SELECT id 
                  FROM \`rsa-crm-case-management\`.activities 
                  WHERE activities.caseDetailId = caseDetails.id
                )
              ) 
              AND reminders.deletedAt IS NULL
              AND reminders.createdById = caseDetails.agentId
            ), 'Active', 'InActive')) as reminderTask

          FROM \`rsa-crm-case-management\`.caseDetails
          LEFT JOIN \`rsa-crm-case-management\`.caseInformations on caseInformations.caseDetailId = caseDetails.id
          LEFT JOIN \`rsa-crm-master\`.clients on clients.id = caseDetails.clientId
          LEFT JOIN \`rsa-crm-master\`.caseStatuses on caseStatuses.id = caseDetails.statusId
          LEFT JOIN \`rsa-crm-master\`.caseSubjects on caseSubjects.id = caseDetails.subjectID
          LEFT JOIN \`rsa-crm-user\`.users as agentUser on agentUser.id = caseDetails.agentId
          LEFT JOIN \`rsa-crm-user\`.users as createdByUser on createdByUser.id = caseDetails.createdById
          LEFT JOIN \`rsa-crm-master\`.vehicleMakes on vehicleMakes.id = caseDetails.vehicleMakeId
          LEFT JOIN \`rsa-crm-master\`.vehicleModels on vehicleModels.id = caseDetails.vehicleModelId
          LEFT JOIN \`rsa-crm-master\`.cities as breakdownArea on breakdownArea.id = caseInformations.breakdownAreaId
          LEFT JOIN \`rsa-crm-master\`.states as breakdownState on breakdownState.id = caseInformations.breakdownLocationStateId
          LEFT JOIN \`rsa-crm-master\`.configs as breakdownAreaLocationCategory on breakdownAreaLocationCategory.id = breakdownArea.locationCategoryId
          LEFT JOIN \`rsa-crm-master\`.configs as breakdownAreaLocationType on breakdownAreaLocationType.id = breakdownArea.locationTypeId
          LEFT JOIN \`rsa-crm-master\`.regions as breakdownAreaRegion on breakdownAreaRegion.id = breakdownArea.regionId
          LEFT JOIN \`rsa-crm-master\`.serviceOrganisations as breakdownAreaServiceOrganisation on breakdownAreaServiceOrganisation.id = breakdownArea.serviceOrganisationId
          LEFT JOIN \`rsa-crm-master\`.nearestCities on nearestCities.id = breakdownArea.nearestCityId
          LEFT JOIN \`rsa-crm-user\`.users as breakdownAreaRmUser on breakdownAreaRmUser.id = breakdownArea.rmId
          LEFT JOIN \`rsa-crm-master\`.configs as dropLocationType on dropLocationType.id = caseInformations.dropLocationTypeId
          LEFT JOIN \`rsa-crm-master\`.dealers as dropDealer on dropDealer.id = caseInformations.dropDealerId
          LEFT JOIN \`rsa-crm-master\`.configs as vehicleLocation on vehicleLocation.id = caseInformations.vehicleLocationId
          LEFT JOIN \`rsa-crm-master\`.policyPremiums on policyPremiums.id = caseInformations.policyPremiumId
          LEFT JOIN \`rsa-crm-master\`.serviceDescriptions on serviceDescriptions.id = caseDetails.serviceDescriptionId
          LEFT JOIN \`rsa-crm-master\`.configs as getLocationVia on getLocationVia.id = caseInformations.getLocationViaId
          LEFT JOIN \`rsa-crm-master\`.configs as policyTypes on policyTypes.id = caseInformations.policyTypeId
          LEFT JOIN \`rsa-crm-master\`.caseCancelReasons on caseCancelReasons.id = caseDetails.cancelReasonId
          LEFT JOIN \`rsa-crm-master\`.callCenters as callCenters on callCenters.id = agentUser.callCenterId
          WHERE caseDetails.id in (${commaSeparatedCaseIds}) 
          ORDER BY FIELD(caseDetails.id, ${commaSeparatedCaseIds})`,
        { type: QueryTypes.SELECT }
      );

      if (caseReportData.length == 0) {
        return res.status(200).json({
          success: false,
          error: "No records found",
        });
      }

      // Pre-fetch all reason names to avoid individual queries
      const allReasons: any = await Promise.all([
        sequelize.query(
          `SELECT id, name FROM \`rsa-crm-master\`.proposedDelayReasons`,
          { type: QueryTypes.SELECT }
        ),
        sequelize.query(
          `SELECT id, name FROM \`rsa-crm-master\`.rosSuccessReasons`,
          { type: QueryTypes.SELECT }
        ),
        sequelize.query(
          `SELECT id, name FROM \`rsa-crm-master\`.rosFailureReasons`,
          { type: QueryTypes.SELECT }
        ),
        sequelize.query(
          `SELECT id, name FROM \`rsa-crm-master\`.towSuccessReasons`,
          { type: QueryTypes.SELECT }
        ),
        sequelize.query(
          `SELECT id, name FROM \`rsa-crm-master\`.towFailureReasons`,
          { type: QueryTypes.SELECT }
        ),
      ]);

      const proposedDelayReasonsMap: any = {};
      allReasons[0].forEach((r: any) => { proposedDelayReasonsMap[r.id] = r.name; });

      const rosSuccessReasonsMap: any = {};
      allReasons[1].forEach((r: any) => { rosSuccessReasonsMap[r.id] = r.name; });

      const rosFailureReasonsMap: any = {};
      allReasons[2].forEach((r: any) => { rosFailureReasonsMap[r.id] = r.name; });

      const towSuccessReasonsMap: any = {};
      allReasons[3].forEach((r: any) => { towSuccessReasonsMap[r.id] = r.name; });

      const towFailureReasonsMap: any = {};
      allReasons[4].forEach((r: any) => { towFailureReasonsMap[r.id] = r.name; });

      // Pre-fetch all SLA settings for all location types
      const allSlaSettings: any = await sequelize.query(
        `SELECT time, locationTypeId 
         FROM \`rsa-crm-master\`.slaSettings 
         WHERE caseTypeId = 31 AND typeId = 870`,
        { type: QueryTypes.SELECT }
      );
      const slaSettingsMap: any = {};
      allSlaSettings.forEach((sla: any) => {
        slaSettingsMap[sla.locationTypeId] = sla.time;
      });

      // Pre-fetch all activity details needed for SLA checks
      const caseIds = caseReportData.map((item: any) => item.caseId);
      const allSlaCheckActivities: any = await sequelize.query(
        `SELECT 
          activities.id as activityId,
          activities.caseDetailId,
          activities.isInitiallyCreated,
          activities.isImmediateService,
          activities.serviceInitiatingAt,
          activities.aspReachedToBreakdownAt
        FROM \`rsa-crm-case-management\`.activities
        WHERE activities.caseDetailId IN (${caseIds.join(",")})
          AND activities.aspReachedToBreakdownAt IS NOT NULL`,
        { type: QueryTypes.SELECT }
      );
      const slaCheckActivitiesMap: any = {};
      allSlaCheckActivities.forEach((act: any) => {
        if (!slaCheckActivitiesMap[act.caseDetailId]) {
          slaCheckActivitiesMap[act.caseDetailId] = [];
        }
        slaCheckActivitiesMap[act.caseDetailId].push(act);
      });
      // Sort by aspReachedToBreakdownAt ASC and take first for each case
      Object.keys(slaCheckActivitiesMap).forEach((caseId: any) => {
        slaCheckActivitiesMap[caseId].sort((a: any, b: any) => {
          return new Date(a.aspReachedToBreakdownAt).getTime() - new Date(b.aspReachedToBreakdownAt).getTime();
        });
        slaCheckActivitiesMap[caseId] = slaCheckActivitiesMap[caseId][0];
      });

      await Promise.all(
        caseReportData.map(async (data: any) => {
          const transaction = await sequelize.transaction();
          try {
            const mechStatus = await Utils.getServiceStatus(data.caseId, 2, null); // Mechanic serviceId = 2
            const towStatus = await Utils.getServiceStatus(data.caseId, 1, null); // Towing serviceId = 1
            const cabStatus = await Utils.getServiceStatus(data.caseId, 3, 25);
            const custodyStatus = await Utils.getServiceStatus(data.caseId, 3, 24);

            // Get commandCenterAgent if isCommandCenter
            let commandCenterAgent: any = null;
            if (data.callCenterIsCommandCenter) {
              commandCenterAgent = data.caseAgentName;
            }

            // Mask phone numbers
            const maskedCurrentMobile = data.caseInfoCustomerCurrentMobileNumber
              ? Utils.maskPhoneNumber(data.caseInfoCustomerCurrentMobileNumber)
              : null;
            const maskedCustomerCallerTelephone = data.caseInfoCustomerAlternateMobileNumber
              ? Utils.maskPhoneNumber(data.caseInfoCustomerAlternateMobileNumber)
              : null;

            // First ASP Assign Time, Mode, Channel
            const firstAspAssignTime = data.firstAspAssignTime || null;
            const firstAspAssignMode = data.firstAspAssignMode == 1 ? "Auto" : "Manual";
            const firstAspAcceptedChannel = data.firstAspAcceptedChannel == 1 ? "Mobile" : "Web";

            // Time Taken To First Accept (in minutes)
            let timeTakenToFirstAccept = null;
            if (firstAspAssignTime && data.caseCreatedDate) {
              const startTime = moment.tz(data.caseCreatedDate, "Asia/Kolkata");
              const endTime = moment.tz(firstAspAssignTime, "Asia/Kolkata");
              timeTakenToFirstAccept = String(endTime.diff(startTime, 'minutes'));
            }

            // Location Updated Date
            const locationUpdatedDate = data.breakdownLocationUpdatedAt || null;

            // Get SLA Estimated Time and reuse for delay calculation (using pre-fetched data)
            let slaEstimatedTime: Date | null = null;
            let slaTimeSeconds: number | null = null;
            if (locationUpdatedDate && data.breakdownAreaLocationTypeId) {
              const slaTime = slaSettingsMap[data.breakdownAreaLocationTypeId];
              if (slaTime) {
                // Time is stored as TEXT in seconds
                slaTimeSeconds = parseInt(slaTime) || 0;
                if (slaTimeSeconds > 0) {
                  const locationUpdated = moment.tz(locationUpdatedDate, "Asia/Kolkata");
                  slaEstimatedTime = locationUpdated.add(slaTimeSeconds, 'seconds').toDate();
                }
              }
            }

            // First ASP Reach Time
            const firstAspReachTime = data.firstAspReachTime || null;

            // Time Taken For First Service In Minutes
            let timeTakenForFirstServiceInMinutes = null;
            if (firstAspReachTime && locationUpdatedDate) {
              const startTime = moment.tz(locationUpdatedDate, "Asia/Kolkata");
              const endTime = moment.tz(firstAspReachTime, "Asia/Kolkata");
              timeTakenForFirstServiceInMinutes = String(endTime.diff(startTime, 'minutes'));
            }

            // First ASP Delay Time (Time Taken For First Service - Breakdown Location Type time)
            let firstAspDelayTime = null;
            if (timeTakenForFirstServiceInMinutes && slaTimeSeconds && slaTimeSeconds > 0) {
              const slaTimeMinutes = slaTimeSeconds / 60; // Convert seconds to minutes
              const timeTakenMinutes = parseFloat(timeTakenForFirstServiceInMinutes);
              const delayMinutes = timeTakenMinutes - slaTimeMinutes;
              firstAspDelayTime = String(Math.round(delayMinutes));
            }

            // SLA Met Or Not Logic (using pre-fetched data)
            let slaMetOrNot = null;
            if (data.slaCheckActivityId) {
              const slaCheckActivityDetail = slaCheckActivitiesMap[data.caseId];
              if (slaCheckActivityDetail) {
                const caseDetailForSLA = {
                  caseInformation: {
                    breakdownAreaId: data.breakdownAreaId
                  },
                  createdAt: data.caseCreatedDate
                };

                const activityForSLA = {
                  isInitiallyCreated: slaCheckActivityDetail.isInitiallyCreated,
                  isImmediateService: slaCheckActivityDetail.isImmediateService,
                  serviceInitiatingAt: slaCheckActivityDetail.serviceInitiatingAt,
                  createdAt: data.caseCreatedDate,
                  aspReachedToBreakdownAt: slaCheckActivityDetail.aspReachedToBreakdownAt,
                };

                const slaResult = await Utils.calculateBreakdownReachTimeSLA(
                  caseDetailForSLA,
                  activityForSLA,
                  slaTimeSeconds,
                );

                if (slaResult.slaStatus) {
                  if (slaResult.slaStatus === "SLA Achieved") {
                    slaMetOrNot = "SLA Met";
                  } else if (slaResult.slaStatus === "SLA Violated") {
                    slaMetOrNot = "SLA Not Met";
                  } else {
                    slaMetOrNot = "In Progress";
                  }
                }
              }
            }

            // Case Delay Reason (using pre-fetched data)
            let caseDelayReason = null;
            if (data.firstAspReachProposedDelayReasonId) {
              caseDelayReason = proposedDelayReasonsMap[data.firstAspReachProposedDelayReasonId] || null;
            }

            // Mech Disposition (using pre-fetched data)
            let mechDisposition = null;
            if (mechStatus.serviceStatus == 1) {
              // Success - get from rosSuccessReasons
              if (mechStatus.serviceSuccessReasonId) {
                mechDisposition = rosSuccessReasonsMap[mechStatus.serviceSuccessReasonId] || null;
              }
            } else {
              // Failure - get from rosFailureReasons
              if (mechStatus.serviceFailureReasonId) {
                mechDisposition = rosFailureReasonsMap[mechStatus.serviceFailureReasonId] || null;
              }
            }

            // Directed Dealership, Directed Location, ASM Name, ASM Number
            const isDealerDrop = (data.dropLocationTypeId == 452 || (data.dropLocationTypeId == 451 && data.customerPreferredLocationId == 461)) ? true : false;

            // Assignment Delay Reason
            const assignmentDelayReason = caseDelayReason || null;

            // Tow Disposition (using pre-fetched data)
            let towDisposition: string | null = null;
            if (towStatus.serviceStatus == 1) {
              if (towStatus.serviceSuccessReasonId) {
                towDisposition = towSuccessReasonsMap[towStatus.serviceSuccessReasonId] || null;
              }
            } else {
              if (towStatus.serviceFailureReasonId) {
                towDisposition = towFailureReasonsMap[towStatus.serviceFailureReasonId] || null;
              }
            }

            const clientReportDetailsData = {
              caseId: data.caseId,
              caseNumber: data.caseNumber,
              caseCreatedDate: data.caseCreatedDate,
              dayNight: data.dayNight,
              caseClientName: data.caseClientName,
              caseClosedAt: data.caseClosedAt,
              firstAgentPickTime: data.firstAgentPickTime,
              firstAspAssignTime: data.firstAspAssignTime,
              firstAspAssignMode: firstAspAssignMode,
              firstAspAcceptedChannel: firstAspAcceptedChannel,
              timeTakenToFirstAccept: timeTakenToFirstAccept,
              locationUpdatedDate: locationUpdatedDate,
              slaEstimatedTime: slaEstimatedTime,
              firstAspReachTime: firstAspReachTime,
              timeTakenForFirstServiceInMinutes: timeTakenForFirstServiceInMinutes,
              firstAspDelayTime: firstAspDelayTime,
              ticketStatus: data.caseStatusName,
              serviceDesc: data.caseServiceDescription,
              cancelDate: data.cancelDate,
              reasonForCancellation: data.caseCancelReasonName,
              cancelRemarks: data.cancelRemarks,
              slaSubcat: data.breakdownAreaLocationTypeName,
              slaMetOrNot: slaMetOrNot,
              caseDelayReason: caseDelayReason,
              requestBy: data.caseCreatedByName,
              ownerName: data.caseAgentName,
              natureOfComplaintCustomerVerbatim: data.caseSubjectName,
              slaCat: null,//Need to work
              customerName: data.caseInfoCustomerContactName,
              currentUserName: data.caseInfoCustomerCurrentContactName,
              currentMobileNumber: data.caseInfoCustomerCurrentMobileNumber,
              maskedCurrentMobileNumber: maskedCurrentMobile,
              customerCallerTelephoneNumber: data.caseInfoCustomerAlternateMobileNumber,
              maskedCustomerCallerTelephoneNumber: maskedCustomerCallerTelephone,
              vehicleRegistrationNumber: data.registrationNumber,
              vehicleMake: data.caseVehicleMakeName,
              vehicleModel: data.caseVehicleModelName,
              runningKm: data.caseInfoRunningKm ? String(data.caseInfoRunningKm) : null,
              vin: data.vin,
              dateOfPurchase: data.caseInfoSaleDate,
              policyNumber: data.caseInfoPolicyNumber,
              typeOfEligibility: data.caseInfoServiceEligibility,
              policyType: data.policyTypeName,
              voc: data.caseInfoVOC,
              customerRating: data.closureRating,
              customerComment: data.closureRemarks,
              breakdownLocation: data.caseInfoBDLocation,
              area: data.breakdownAreaName,
              state: data.breakdownStateName,
              zipCode: data.breakdownAreaPinCode,
              locationCategory: data.breakdownAreaLocationCategoryName,
              nearestCity: data.breakdownAreaNearestCity,
              rmName: data.breakdownAreaRmName,
              mechServiceStatus: mechStatus.activityStatusName,
              mechServiceEndDateTime: mechStatus.aspEndServiceAt,
              mechAspName: mechStatus.aspName,
              mechAspCity: mechStatus.aspDistrictName,
              mechAspDelayedReason: mechStatus.proposedDelayReasonName,
              mechAspReachTimeDelayedReason: mechStatus.slaViolateReasonName,
              mechAspTotalKm: mechStatus.actualTotalKm,
              mechDisposition: mechDisposition,
              mechDispositionCategory: null,//Need to work
              mechDispositionSubCategory: null,//Need to work
              mechAspStatus: mechStatus.aspActivityStatusName,
              successfullMechAspActivityEndTime: null, //Need to work
              mechResolutionDelayReason: null,//Need to work
              mechResolutionTimeDuration: null,//Need to work
              mechGoogleKm: null,//Need to work
              mechMobileKm: null,//Need to work
              towServiceStatus: towStatus.activityStatusName,
              towAspName: towStatus.aspName,
              towAspCity: towStatus.aspDistrictName,
              towAspDelayedReason: towStatus.proposedDelayReasonName,
              towAspTotalKm: towStatus.actualTotalKm,
              towServiceEndDateTime: towStatus.aspEndServiceAt,
              towAspReachedDealerLocationDateTime: towStatus.aspReachedToDropAt,
              towAspReachTimeDelayedReason: towStatus.slaViolateReasonName,
              towDisposition: towDisposition,
              towDispositionCategory: null,//Need to work
              towDispositionSubCategory: null,//Need to work
              towAspStatus: towStatus.aspActivityStatusName,
              towGoogleKm: null,//Need to work
              towMobileKm: null,//Need to work
              towDropDelayReason: null, //Need to work
              towDuration: null, //Need to work
              cabAspName: cabStatus.aspName,
              cabAspCity: cabStatus.aspDistrictName,
              cabAspTotalKm: cabStatus.actualTotalKm,
              cabAspStatus: cabStatus.aspActivityStatusName,
              custodyAspName: custodyStatus.aspName,
              custodyAspCity: custodyStatus.aspDistrictName,
              custodyAspDelayedReason: custodyStatus.proposedDelayReasonName,
              custodyAspTotalKm: custodyStatus.actualTotalKm,
              custodyAspStatus: custodyStatus.aspActivityStatusName,
              dropLocationType: data.caseInfoDropLocationTypeName,
              dealerCode: data.caseInfoDropDealerCode,
              directedDealership: isDealerDrop ? data.caseInfoDropDealerName : null,
              directedLocation: isDealerDrop ? data.dropLocation : null,
              asmName: isDealerDrop ? data.caseInfoDropDealerOemAsmName : null,
              asmNumber: isDealerDrop ? data.caseInfoDropDealerOemAsmNumber : null,
              locationCaptureMode: data.locationCaptureMode,
              serviceOrg: data.breakdownAreaServiceOrganisationName,
              locType: data.locType,
              policyStartDate: data.caseInfoPolicyStartDate,
              policyEndDate: data.caseInfoPolicyEndDate,
              vehicleAcknowledgedBy: isDealerDrop ? "Dealership" : null,
              name: null, //Need to work
              number: null,//Need to work
              premiumOrPrivilege: data.caseInfoPolicyPremium,
              customerEscalationFlag: data.irateCustomer ? "Yes" : "No",
              womenAssistIndicator: data.caseInfoWomenAssist ? "Women Assist" : null,
              closeCancelBy: data.caseAgentName,
              firstAspAssignedBy: data.firstAspAssignedByName,
              commandCenterAgent: commandCenterAgent,
              caseIdGuid: data.caseId,
              csr: null,//Need to work
              relatedBoId: null,//Need to work
              reminderTask: data.reminderTask,
              assignmentDelayReason: assignmentDelayReason,
              subStatus: null, //Need to work
              chargerName: null, //Need to work
              tmsrNumber: null, //Need to work
              region: data.breakdownAreaRegionName
            };

            const recordExists: any = await ClientReportDetails.findOne({
              attributes: ["id"],
              where: {
                caseId: data.caseId,
              },
              transaction,
            });

            if (recordExists) {
              await ClientReportDetails.update(
                clientReportDetailsData,
                {
                  where: {
                    id: recordExists.id,
                  },
                  transaction,
                }
              );
            } else {
              await ClientReportDetails.create(
                clientReportDetailsData,
                {
                  transaction,
                }
              );
            }

            await ReportSyncTables.destroy({
              where: {
                id: reportSyncTableDetail.reportSyncTableDetailsMap[data.caseId],
              },
              transaction,
            });
            await transaction.commit();
          } catch (error: any) {
            // Rollback the failed transaction first
            await transaction.rollback();

            // Create a new transaction for error logging
            const errorTransaction = await sequelize.transaction();
            try {
              await ReportSyncTables.update(
                {
                  error: error.message,
                },
                {
                  where: {
                    id: reportSyncTableDetail.reportSyncTableDetailsMap[data.caseId],
                  },
                  transaction: errorTransaction,
                }
              );
              await errorTransaction.commit();
            } catch (updateError: any) {
              // If error update fails, rollback and log
              await errorTransaction.rollback();
              console.error(`Failed to update error for caseId ${data.caseId}:`, updateError.message);
            }
          }
        })
      );

      return res.status(200).json({
        success: true,
        message: "Sync processed successfully",
      });
    } catch (error: any) {
      console.error("Error in clientReportController.sync:", error.message);
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }
}

export default clientReportController;

