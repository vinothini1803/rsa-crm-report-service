import { Request, Response } from "express";
import {
  FinancialReportDetails,
  ReportSyncTables,
} from "../database/models";
import { Op, QueryTypes } from "sequelize";
import { sequelize } from "../database/connection";
import moment from "moment-timezone";
import Utils from "../lib/utils";


export namespace financialReportController {
  export async function sync(req: Request, res: Response) {
    try {
      const reportSyncTableDetail: any = await Utils.getIdsToSync(
        "financialReportDetails"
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
          error: "No activity IDs found to sync",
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

      const commaSeparatedActivityIds = reportSyncTableDetail.entityIds.join(",");

      const financialReportData: any = await sequelize.query(
        `SELECT 
            activities.id as activityId,
            activities.caseDetailId,
            activities.activityNumber,
            activities.agentPickedAt,
            activities.aspServiceAcceptedAt,
            activities.serviceAcceptedInApp,
            activities.aspReachedToBreakdownAt,
            activities.aspWaitingTime,
            activities.isAspAutoAllocated,
            activities.financeStatusId,
            activities.aspActivityStatusId,
            activities.activityStatusId,
            activities.aspRejectedCcDetailReasonId,
            activities.advancePaymentMethodId,
            activities.advancePaymentPaidToId,
            activities.createdAt as activityCreatedAt,
            activities.additionalChargeableKM,
            activities.aspServiceCanceledAt,
            activities.serviceStatus,
            activities.isInitiallyCreated,
            activities.isImmediateService,
            activities.serviceInitiatingAt,
            towSuccessReasons.name as towSuccessReasonName,
            towFailureReasons.name as towFailureReasonName,
            rosSuccessReasons.name as rosSuccessReasonName,
            rosFailureReasons.name as rosFailureReasonName,
            caseDetails.id as caseId,
            caseDetails.caseNumber,
            caseDetails.createdAt as caseCreatedDate,
            caseDetails.clientId,
            caseDetails.subjectID,
            caseDetails.statusId,
            caseDetails.registrationNumber,
            caseDetails.vin,
            caseDetails.vehicleMakeId,
            caseDetails.vehicleModelId,
            caseDetails.callCenterId,
            caseDetails.agentId,
            caseDetails.closedAt as caseClosedAt,
            caseDetails.closureRating,
            caseDetails.closureRemarks,
            caseDetails.typeId as caseTypeId,
            activities.advancePaymentPaidToId,
            caseInformations.customerContactName,
            caseInformations.caseTypeId,
            caseInformations.customerMobileNumber,
            caseInformations.customerCurrentContactName,
            caseInformations.customerCurrentMobileNumber,
            caseInformations.runningKm,
            caseInformations.saleDate,
            caseInformations.policyNumber,
            caseInformations.serviceEligibility,
            caseInformations.voiceOfCustomer,
            caseInformations.breakdownLocation,
            caseInformations.breakdownLat,
            caseInformations.breakdownLong,
            caseInformations.breakdownAreaId,
            caseInformations.breakdownLocationStateId,
            caseInformations.dropLocationTypeId,
            caseInformations.customerPreferredLocationId,
            caseInformations.dropDealerId,
            caseInformations.dropLocation,
            caseInformations.dropLocationLat,
            caseInformations.dropLocationLong,
            caseInformations.vehicleLocationId,
            caseInformations.policyPremiumId,
            caseInformations.womenAssist,
            caseInformations.dispositionId,
            caseInformations.irateCustomer,
            serviceDescriptions.name as caseServiceDescription,
            activityAspDetails.id as activityAspDetailId,
            activityAspDetails.aspId,
            activityAspDetails.subServiceId,
            activityAspDetails.serviceId,
            activityAspDetails.aspMechanicId,
            activityAspDetails.estimatedAspToBreakdownKm,
            activityAspDetails.estimatedBreakdownToDropKm,
            activityAspDetails.estimatedDropToAspKm,
            activityAspDetails.estimatedBreakdownToAspKm,
            activityAspDetails.actualTotalKm,
            activityAspDetails.actualTotalKmReason,
            activityAspDetails.actualChargeCollectedFromCustomer,
            activityAspDetails.aspVehicleRegistrationNumber,
            activityAspDetails.rejectReasonId,
            aspActivityCancelReasons.name as cancelReason,
            asps.code as aspCode,
            asps.name as aspName,
            asps.workshopName,
            asps.contactNumber as aspContactNumber,
            asps.email as aspEmail,
            asps.latitude as aspLatitude,
            asps.longitude as aspLongitude,
            asps.addressLineOne,
            asps.addressLineTwo,
            asps.isOwnPatrol,
            asps.rmId as aspRmId,
            aspStates.name as aspState,
            aspCities.name as aspCity,
            aspCities.stateId as aspCityStateId,
            aspMechanics.name as mechanicName,
            aspMechanics.contactNumber as mechanicContact,
            aspRmUser.name as aspRmName,
            services.name as serviceName,
            subServices.name as subServiceName,
            clients.name as accountName,
            caseSubjects.name as subjectName,
            caseStatuses.name as ticketStatusName,
            activityStatuses.name as activityStatusName,
            aspActivityStatuses.name as aspActivityStatusName,
            activityFinanceStatuses.name as financeStatusName,
            callCenters.name as callCenterName,
            callCenters.isCommandCenter,
            agentUser.name as agentName,
            agentUser.userTypeId as agentUserTypeId,
            breakdownArea.name as breakdownAreaName,
            breakdownArea.pincode as breakdownAreaPinCode,
            breakdownArea.locationTypeId as breakdownAreaLocationTypeId,
            breakdownArea.locationCategoryId as breakdownAreaLocationCategoryId,
            nearestCities.name as breakdownAreaNearestCity,
            breakdownArea.rmId as breakdownAreaRmId,
            breakdownAreaLocationType.name as breakdownAreaLocationTypeName,
            breakdownAreaLocationCategory.name as breakdownAreaLocationCategoryName,
            breakdownAreaRmUser.name as breakdownAreaRmName,
            breakdownState.name as breakdownStateName,
            breakdownAreaServiceOrganisation.name as breakdownAreaServiceOrganisationName,
            vehicleMakes.name as vehicleMakeName,
            vehicleModels.name as vehicleModelName,
            dropDealer.code as dropDealerCode,
            dropDealer.name as dropDealerName,
            dropDealer.lat as dropDealerLatitude,
            dropDealer.long as dropDealerLongitude,
            nearestDealer.code as nearestDealerCode,
            nearestDealer.name as nearestDealerName,
            nearestDealer.correspondenceAddress as nearestDealerLocation,
            paidToDetail.name as paidToValue,
            customerPreferredLocation.name as customerPreferredLocationName,
            vehicleLocation.name as vehicleLocationName,
            policyPremiums.name as policyPremiumName,
            proposedDelayReasons.name as proposedDelayReasonName,
            slaSettings.time as slaTimeSeconds,
            slaViolateReasons.name as slaViolateReasonName
          FROM \`rsa-crm-case-management\`.activities
            JOIN \`rsa-crm-case-management\`.caseDetails on caseDetails.id = activities.caseDetailId
            LEFT JOIN \`rsa-crm-case-management\`.caseInformations on caseInformations.caseDetailId = caseDetails.id
            LEFT JOIN \`rsa-crm-case-management\`.activityAspDetails on activityAspDetails.activityId = activities.id
            LEFT JOIN \`rsa-crm-master\`.asps on asps.id = activityAspDetails.aspId
            LEFT JOIN \`rsa-crm-master\`.aspActivityCancelReasons on aspActivityCancelReasons.id = activityAspDetails.cancelReasonId
            LEFT JOIN \`rsa-crm-master\`.states as aspStates on aspStates.id = asps.stateId
            LEFT JOIN \`rsa-crm-master\`.cities as aspCities on aspCities.id = asps.cityId
            LEFT JOIN \`rsa-crm-master\`.aspMechanics on aspMechanics.id = activityAspDetails.aspMechanicId
            LEFT JOIN \`rsa-crm-user\`.users as aspRmUser on aspRmUser.id = asps.rmId
            LEFT JOIN \`rsa-crm-master\`.ownPatrolVehicles on ownPatrolVehicles.aspId = asps.id
            LEFT JOIN \`rsa-crm-master\`.subServices on subServices.id = activityAspDetails.subServiceId
            LEFT JOIN \`rsa-crm-master\`.services on services.id = subServices.serviceId
            LEFT JOIN \`rsa-crm-master\`.clients on clients.id = caseDetails.clientId
            LEFT JOIN \`rsa-crm-master\`.caseSubjects on caseSubjects.id = caseDetails.subjectID
            LEFT JOIN \`rsa-crm-master\`.caseStatuses on caseStatuses.id = caseDetails.statusId
            LEFT JOIN \`rsa-crm-master\`.activityStatuses on activityStatuses.id = activities.activityStatusId
            LEFT JOIN \`rsa-crm-master\`.aspActivityStatuses on aspActivityStatuses.id = activities.aspActivityStatusId
            LEFT JOIN \`rsa-crm-master\`.activityFinanceStatuses on activityFinanceStatuses.id = activities.financeStatusId
            LEFT JOIN \`rsa-crm-master\`.callCenters on callCenters.id = caseDetails.callCenterId
            LEFT JOIN \`rsa-crm-user\`.users as agentUser on agentUser.id = caseDetails.agentId
            LEFT JOIN \`rsa-crm-master\`.cities as breakdownArea on breakdownArea.id = caseInformations.breakdownAreaId
            LEFT JOIN \`rsa-crm-master\`.nearestCities on nearestCities.id = breakdownArea.nearestCityId
            LEFT JOIN \`rsa-crm-master\`.configs as breakdownAreaLocationType on breakdownAreaLocationType.id = breakdownArea.locationTypeId
            LEFT JOIN \`rsa-crm-master\`.configs as breakdownAreaLocationCategory on breakdownAreaLocationCategory.id = breakdownArea.locationCategoryId
            LEFT JOIN \`rsa-crm-user\`.users as breakdownAreaRmUser on breakdownAreaRmUser.id = breakdownArea.rmId
            LEFT JOIN \`rsa-crm-master\`.states as breakdownState on breakdownState.id = caseInformations.breakdownLocationStateId
            LEFT JOIN \`rsa-crm-master\`.vehicleMakes on vehicleMakes.id = caseDetails.vehicleMakeId
            LEFT JOIN \`rsa-crm-master\`.vehicleModels on vehicleModels.id = caseDetails.vehicleModelId
            LEFT JOIN \`rsa-crm-master\`.dealers as dropDealer on dropDealer.id = caseInformations.dropDealerId
            LEFT JOIN \`rsa-crm-master\`.dealers as nearestDealer on nearestDealer.id = caseInformations.nearestDealerId
            LEFT JOIN \`rsa-crm-master\`.configs as paidToDetail on paidToDetail.id = activities.advancePaymentPaidToId
            LEFT JOIN \`rsa-crm-master\`.configs as customerPreferredLocation on customerPreferredLocation.id = caseInformations.customerPreferredLocationId
            LEFT JOIN \`rsa-crm-master\`.configs as vehicleLocation on vehicleLocation.id = caseInformations.vehicleLocationId
            LEFT JOIN \`rsa-crm-master\`.policyPremiums on policyPremiums.id = caseInformations.policyPremiumId
            LEFT JOIN \`rsa-crm-master\`.serviceDescriptions on serviceDescriptions.id = caseDetails.serviceDescriptionId
            LEFT JOIN \`rsa-crm-master\`.proposedDelayReasons on proposedDelayReasons.id = activities.proposedDelayReasonId
            LEFT JOIN \`rsa-crm-master\`.towSuccessReasons on towSuccessReasons.id = activities.serviceSuccessReasonId
            LEFT JOIN \`rsa-crm-master\`.towFailureReasons on towFailureReasons.id = activities.serviceFailureReasonId
            LEFT JOIN \`rsa-crm-master\`.rosSuccessReasons on rosSuccessReasons.id = activities.serviceSuccessReasonId
            LEFT JOIN \`rsa-crm-master\`.rosFailureReasons on rosFailureReasons.id = activities.serviceFailureReasonId
            LEFT JOIN \`rsa-crm-master\`.slaSettings on slaSettings.locationTypeId = breakdownArea.locationTypeId AND slaSettings.caseTypeId = 31 AND slaSettings.typeId = 870
            LEFT JOIN \`rsa-crm-case-management\`.crmSlas on crmSlas.activityId = activities.id 
              AND crmSlas.caseDetailId = caseDetails.id 
              AND crmSlas.slaConfigId = 870 
              AND crmSlas.slaStatus = 'SLA Violated'
            LEFT JOIN \`rsa-crm-master\`.slaViolateReasons on slaViolateReasons.id = crmSlas.violateReasonId
            LEFT JOIN \`rsa-crm-master\`.serviceOrganisations as breakdownAreaServiceOrganisation on breakdownAreaServiceOrganisation.id = breakdownArea.serviceOrganisationId
          WHERE activities.id in (${commaSeparatedActivityIds}) 
          ORDER BY FIELD(activities.id, ${commaSeparatedActivityIds})`,
        { type: QueryTypes.SELECT }
      );

      if (financialReportData.length == 0) {
        return res.status(200).json({
          success: false,
          error: "No records found",
        });
      }

      // Get activity charges for all activities
      const activityIds = financialReportData.map((item: any) => item.activityId);
      const activityChargesQuery = `
        SELECT 
          activityCharges.activityId,
          activityCharges.chargeId,
          activityCharges.typeId,
          activityCharges.amount
        FROM \`rsa-crm-case-management\`.activityCharges
        WHERE 
          activityCharges.activityId IN (${activityIds.join(",")}) AND
          activityCharges.chargeId IN (1, 2, 3, 4, 5, 8, 9) AND
          activityCharges.typeId IN (151, 152)
      `;
      const activityCharges: any = await sequelize.query(
        activityChargesQuery,
        { type: QueryTypes.SELECT }
      );


      const chargesByActivity: any = {};
      activityCharges.forEach((charge: any) => {
        if (!chargesByActivity[charge.activityId]) {
          chargesByActivity[charge.activityId] = {
            additional: [],
            collected: [],
          };
        }

        if (charge.typeId == 151) {
          // Actual / Charges Not Collected
          chargesByActivity[charge.activityId].additional.push(charge);
        } else if (charge.typeId == 152) {
          // Charges Collected From Customer
          chargesByActivity[charge.activityId].collected.push(charge);
        }
      });

      // Get activityAspLiveLocations for all activities in bulk
      const activityAspLiveLocationsQuery = `
        SELECT 
          activityId,
          latitude,
          longitude,
          location,
          id
        FROM \`rsa-crm-case-management\`.activityAspLiveLocations
        WHERE activityId IN (${activityIds.join(",")})
        ORDER BY activityId, id ASC
      `;
      const activityAspLiveLocations: any = await sequelize.query(
        activityAspLiveLocationsQuery,
        { type: QueryTypes.SELECT }
      );

      // Group locations by activityId and find first and last for each
      const locationsByActivity: any = {};
      activityAspLiveLocations.forEach((location: any) => {
        if (!locationsByActivity[location.activityId]) {
          locationsByActivity[location.activityId] = {
            first: location,
            last: location,
          };
        } else {
          // Update last location as we iterate (since we ordered by id ASC)
          locationsByActivity[location.activityId].last = location;
        }
      });

      await Promise.all(
        financialReportData.map(async (data: any) => {
          const transaction = await sequelize.transaction();
          try {
            const charges = chargesByActivity[data.activityId] || {
              additional: [],
              collected: [],
            };

            // Extract charges
            const tollCharge = charges.additional.find(
              (c: any) => c.chargeId == 1
            );
            const borderCharge = charges.additional.find(
              (c: any) => c.chargeId == 2
            );
            const greenTaxCharge = charges.additional.find(
              (c: any) => c.chargeId == 3
            );
            const eatableItemCharge = charges.additional.find(
              (c: any) => c.chargeId == 4
            );
            const fuelCharge = charges.additional.find(
              (c: any) => c.chargeId == 5
            );
            const serviceCharge = charges.collected.find(
              (c: any) => c.chargeId == 8
            );
            const excessCharge = charges.collected.find(
              (c: any) => c.chargeId == 9
            );

            // Calculate charges not paid by customer (cc_not_collected_amount)
            const chargesNotPaidByCust =
              parseFloat(tollCharge?.amount || 0) +
              parseFloat(borderCharge?.amount || 0) +
              parseFloat(greenTaxCharge?.amount || 0) +
              parseFloat(eatableItemCharge?.amount || 0) +
              parseFloat(fuelCharge?.amount || 0);

            // Determine first ASP assign mode
            const firstAspAssignMode = data.aspServiceAcceptedAt ? (data.isAspAutoAllocated ? "Auto" : "Manual") : null;

            const firstAspAcceptedChannel = data.aspServiceAcceptedAt ? (data.serviceAcceptedInApp ? "Mobile" : "Web") : null;

            // Determine return Google KM based on service type
            let returnGoogleKm = null;
            if (data.serviceId == 1) {
              // Towing service
              returnGoogleKm = data.estimatedDropToAspKm;
            } else {
              // Mechanic & Other
              returnGoogleKm = data.estimatedBreakdownToAspKm;
            }

            // Determine dealer reached date time
            let dealerReachedDateTime = null;
            if (
              data.dropLocationTypeId == 452 ||
              (data.dropLocationTypeId == 451 &&
                data.customerPreferredLocationId == 461)
            ) {
              dealerReachedDateTime = data.aspReachedToBreakdownAt;
            }

            // Determine serviced by
            const servicedBy = data.isOwnPatrol ? "Own Patrol" : "ASP";

            const isDealerDrop = (data.dropLocationTypeId == 452 || (data.dropLocationTypeId == 451 && data.customerPreferredLocationId == 461)) ? true : false;

            // Service Disposition
            let serviceDisposition = null;
            if (data.serviceId == 1) {
              // Towing service
              if (data.serviceStatus == 1) {
                serviceDisposition = data.towSuccessReasonName;
              } else {
                serviceDisposition = data.towFailureReasonName;
              }
            } else if (data.serviceId == 2) {
              // Mechanic service
              if (data.serviceStatus == 1) {
                serviceDisposition = data.rosSuccessReasonName;
              } else {
                serviceDisposition = data.rosFailureReasonName;
              }
            }

            // SLA Met Or Not Logic
            let slaMetOrNot = null;
            const caseDetailForSLA = {
              caseInformation: {
                breakdownAreaId: data.breakdownAreaId
              },
              createdAt: data.caseCreatedDate
            };

            const activityForSLA = {
              isInitiallyCreated: data.isInitiallyCreated,
              isImmediateService: data.isImmediateService,
              serviceInitiatingAt: data.serviceInitiatingAt,
              createdAt: data.caseCreatedDate,
              aspReachedToBreakdownAt: data.aspReachedToBreakdownAt,
            };

            const slaResult = await Utils.calculateBreakdownReachTimeSLA(
              caseDetailForSLA,
              activityForSLA,
              data.slaTimeSeconds,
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

            // Calculate timeTakenToAssignAsp (aspServiceAcceptedAt - caseCreatedDate in minutes)
            let timeTakenToAssignAsp = null;
            if (data.aspServiceAcceptedAt && data.caseCreatedDate) {
              const acceptedAt = moment.tz(data.aspServiceAcceptedAt, "Asia/Kolkata");
              const caseCreated = moment.tz(data.caseCreatedDate, "Asia/Kolkata");
              timeTakenToAssignAsp = String(acceptedAt.diff(caseCreated, 'minutes'));
            }

            // Calculate base date for aspReachedBdInMin and delayedTime
            let baseDate = null;
            if (data.isInitiallyCreated && !data.isImmediateService) {
              baseDate = moment.tz(data.serviceInitiatingAt, "Asia/Kolkata");
            } else {
              baseDate = moment.tz(data.caseCreatedDate, "Asia/Kolkata");
            }

            // Calculate aspReachedBdInMin (base date to aspReachedToBreakdownAt in minutes)
            let aspReachedBdInMin = null;
            if (data.aspReachedToBreakdownAt && baseDate) {
              const aspReached = moment.tz(data.aspReachedToBreakdownAt, "Asia/Kolkata");
              aspReachedBdInMin = String(aspReached.diff(baseDate, 'minutes'));
            }

            // Calculate delayedTime (crossed SLA time in minutes if violated)
            let delayedTime = null;
            if (data.aspReachedToBreakdownAt && baseDate && data.slaTimeSeconds) {
              // Calculate SLA deadline
              const slaDeadline = baseDate.clone().add(parseInt(data.slaTimeSeconds), 'seconds');
              const aspReached = moment.tz(data.aspReachedToBreakdownAt, "Asia/Kolkata");

              // If ASP reached after SLA deadline, calculate delay
              if (aspReached.isAfter(slaDeadline)) {
                delayedTime = String(aspReached.diff(slaDeadline, 'minutes'));
              }
            }

            // Get activityAspLiveLocations - first and last entries from pre-fetched data
            let servicedAspStartLatitude = null;
            let servicedAspStartLongitude = null;
            let servicedAspEndLatitude = null;
            let servicedAspEndLongitude = null;
            let servicedAspStartLocation = null;
            let servicedAspEndLocation = null;

            const locations = locationsByActivity[data.activityId] || { first: null, last: null };

            if (locations.first) {
              servicedAspStartLatitude = locations.first.latitude ? String(locations.first.latitude) : null;
              servicedAspStartLongitude = locations.first.longitude ? String(locations.first.longitude) : null;
              servicedAspStartLocation = locations.first.location || null;
            }

            if (locations.last) {
              servicedAspEndLatitude = locations.last.latitude ? String(locations.last.latitude) : null;
              servicedAspEndLongitude = locations.last.longitude ? String(locations.last.longitude) : null;
              servicedAspEndLocation = locations.last.location || null;
            }

            const financialReportDetailsData = {
              activityId: data.activityId,
              caseId: data.caseId,
              caseNumber: data.caseNumber,
              subject: data.subjectName,
              createdDate: data.caseCreatedDate,
              agentPickTime: data.agentPickedAt,
              dataFilledOnDatetime: null, //Need to work
              accountName: data.accountName,
              customerName: data.customerContactName,
              customerNumber: data.customerMobileNumber,
              maskedCustomerNumber: Utils.maskPhoneNumber(data.customerMobileNumber),
              currentContactName: data.customerCurrentContactName,
              currentContactNumber: data.customerCurrentMobileNumber,
              maskedCurrentContactNumber: Utils.maskPhoneNumber(data.customerCurrentMobileNumber),
              vehicleRegistrationNumber: data.registrationNumber,
              vehicleMake: data.vehicleMakeName,
              vehicleModel: data.vehicleModelName,
              runningKms: data.runningKm,
              vinNumber: data.vin,
              saleDate: data.saleDate,
              policyNo: data.policyNumber,
              serviceEligibility: data.serviceEligibility,
              voc: data.voiceOfCustomer,
              bdLocation: data.breakdownLocation,
              area: data.breakdownAreaName,
              state: data.breakdownStateName,
              zipCode: data.breakdownAreaPinCode,
              locationType: data.breakdownAreaLocationTypeName,
              locationCategory: data.breakdownAreaLocationCategoryName,
              nearestCity: data.breakdownAreaNearestCity,
              rmName: data.breakdownAreaRmName,
              service: data.serviceName,
              subService: data.subServiceName,
              ticketStatus: data.ticketStatusName,
              firstAspAssignMode: firstAspAssignMode,
              firstAspAcceptedChannel: firstAspAcceptedChannel,
              timeTakenToAssignAsp: timeTakenToAssignAsp,
              aspReachedBdInMin: aspReachedBdInMin,
              slaAchievedDelayed: slaMetOrNot,
              delayedTime: delayedTime,
              delayedReason: data.slaViolateReasonName,
              nearestAspCode: null, // Need to work (asp auto assignment and asp manual assign -> maintain against activity)
              nearestAspName: null, // Need to work (asp auto assignment and asp manual assign -> maintain against activity)
              aspCode: data.aspCode,
              workshopName: data.workshopName,
              aspContactName: data.aspName,
              mechanicName: data.mechanicName,
              mechanicContact: data.mechanicContact,
              workshopCity: data.aspCity,
              workshopState: data.aspState,
              aspEmail: data.aspEmail,
              rmName1: data.aspRmName,
              acceptedDateTime: data.aspServiceAcceptedAt,
              bdReachedDateTime: data.aspReachedToBreakdownAt,
              reachedBdRemarks: null, // Need to work
              waitingTime: data.aspWaitingTime ? String(data.aspWaitingTime) : null,
              totalTravelledKm: data.actualTotalKm ? String(data.actualTotalKm) : null,
              onwardGoogleKm: data.estimatedAspToBreakdownKm ? String(data.estimatedAspToBreakdownKm) : null,
              onwardAspKm: null, // Need to work
              aspBdKmRemarks: null, // Need to work
              dropDealerGoogleKm:
                data.serviceId == 1 && data.estimatedBreakdownToDropKm
                  ? String(data.estimatedBreakdownToDropKm)
                  : null, // Only for towing
              dropDealerAspKm: null, // Need to work
              returnGoogleKm: returnGoogleKm ? String(returnGoogleKm) : null,
              returnAspKm: null, // Need to work
              excessKm: data.additionalChargeableKM ? String(data.additionalChargeableKM) : null,
              aspStatus: data.aspActivityStatusName,
              returnedEmpty: data.financeStatusName, //Doubt
              returnedEmptyDatetime: null, // Need to work
              aspCancelReason: data.cancelReason,
              nearestDealerCode: data.nearestDealerCode,
              nearestDealerName: data.nearestDealerName,
              nearestDealerLocation: data.nearestDealerLocation,
              dropDealerCode: data.serviceId == 1 ? data.dropDealerCode : null,
              dropDealerName: data.serviceId == 1 ? data.dropDealerName : null,
              dropLocation: data.serviceId == 1 ? data.dropLocation : null,
              dealerReachedDateTime: dealerReachedDateTime,
              serviceDesc: data.caseServiceDescription,
              membershipCharges: null, // Need to work
              serviceCharges: parseFloat(serviceCharge?.amount || 0) || null,
              excessCharges: parseFloat(excessCharge?.amount || 0) || null,
              tollCharges: parseFloat(tollCharge?.amount || 0) || null,
              greenTaxCharges: parseFloat(greenTaxCharge?.amount || 0) || null,
              statePermitCharges: null, // Need to work
              chargesCollFromCust: data.actualChargeCollectedFromCustomer,
              chargesNotPaidByCust: chargesNotPaidByCust,
              financeUpdatedAgent: data.agentName,
              servicedAspStartLocation: servicedAspStartLocation,
              servicedAspEndLocation: servicedAspEndLocation,
              financeReportSerialNo: null, // Need to work
              paidTo: data.paidToValue,
              paymentReceiptNo: null, // Need to work
              serviceStatus: data.activityStatusName,
              servicedBy: servicedBy,
              closureDateTime: data.caseClosedAt,
              cancelDateTime: data.aspServiceCanceledAt,
              reasonForCancellation: data.cancelReason,
              breakdownSubCategory: null, // Need to work
              customerRating: data.closureRating,
              customerComment: data.closureRemarks,
              caseDelayReason: data.proposedDelayReasonName ? data.proposedDelayReasonName : null,
              assignmentDelayReason: data.proposedDelayReasonName ? data.proposedDelayReasonName : null,
              bdLatitude: data.breakdownLat,
              bdLongitude: data.breakdownLong,
              servicedAspStartLatitude: servicedAspStartLatitude,
              servicedAspStartLongitude: servicedAspStartLongitude,
              servicedAspEndLatitude: servicedAspEndLatitude,
              servicedAspEndLongitude: servicedAspEndLongitude,
              dropDealerLatitude:
                data.serviceId == 1 ? data.dropDealerLatitude : null, // Only for towing
              dropDealerLongitude:
                data.serviceId == 1 ? data.dropDealerLongitude : null, // Only for towing
              returnCancelStatus: null, // Need to work
              maturedStatus: data.financeStatusName,
              callCenter: data.callCenterName,
              commandCenterAgent:
                data.isCommandCenter ? data.agentName : null,
              serviceOrg: data.breakdownAreaServiceOrganisationName,
              locType: data.vehicleLocationName,
              derivedServiceStatus: null, //Need to work
              caseIdGuid: data.caseId,
              googleLinks: null, // Need to work
              aspNumber: data.aspContactNumber,
              vehicleAcknowledgedBy: isDealerDrop ? "Dealership" : null,
              name: null, // Need to work
              number: null, // Need to work
              serviceDisposition: serviceDisposition,
              premiumOrPrivilege: data.policyPremiumName,
              customerEscalationFlag: data.irateCustomer ? "Yes" : "No",
              womenAssistIndicator: data.womenAssist ? "Women Assist" : null,
              csr: null, // Need to work
            };

            const recordExists: any = await FinancialReportDetails.findOne({
              attributes: ["id"],
              where: {
                activityId: data.activityId,
              },
              transaction,
            });

            if (recordExists) {
              await FinancialReportDetails.update(
                financialReportDetailsData,
                {
                  where: {
                    id: recordExists.id,
                  },
                  transaction,
                }
              );
            } else {
              await FinancialReportDetails.create(
                financialReportDetailsData,
                {
                  transaction,
                }
              );
            }

            await ReportSyncTables.destroy({
              where: {
                id: reportSyncTableDetail.reportSyncTableDetailsMap[data.activityId],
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
                    id: reportSyncTableDetail.reportSyncTableDetailsMap[data.activityId],
                  },
                  transaction: errorTransaction,
                }
              );
              await errorTransaction.commit();
            } catch (updateError: any) {
              // If error update fails, rollback and log
              await errorTransaction.rollback();
              console.error(`Failed to update error for activityId ${data.activityId}:`, updateError.message);
            }
          }
        })
      );

      return res.status(200).json({
        success: true,
        message: "Sync processed successfully",
      });
    } catch (error: any) {
      console.error("Error in financialReportController.sync:", error.message);
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }
}

export default financialReportController;

