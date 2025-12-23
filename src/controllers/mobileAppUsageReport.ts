import { Request, Response } from "express";
import {
  MobileAppUsageReportDetails,
  ReportSyncTables,
} from "../database/models";
import { Op, QueryTypes } from "sequelize";
import { sequelize } from "../database/connection";
import moment from "moment-timezone";
import Utils from "../lib/utils";

export namespace mobileAppUsageReportController {
  export async function sync(req: Request, res: Response) {
    try {
      const reportSyncTableDetails: any = await ReportSyncTables.findAll({
        attributes: ["id", "entityId"],
        where: {
          tableName: "mobileAppUsageReportDetails",
          isSynced: 0, // NOT SYNCED
        },
        group: ["entityId"],
        order: [["id", "asc"]],
      });

      if (reportSyncTableDetails.length == 0) {
        return res.status(200).json({
          success: false,
          error: "No records found",
        });
      }

      const reportSyncTableDetailsMap: any = reportSyncTableDetails.reduce(
        (acc: any, reportSyncTableDetail: any) => {
          acc[reportSyncTableDetail.entityId] = reportSyncTableDetail.id;
          return acc;
        },
        {}
      );

      //Get entity ids from sync table based on table name
      const entityIds = reportSyncTableDetails.map(
        (reportSyncTableDetail: any) => {
          return reportSyncTableDetail.entityId;
        }
      );

      const reportSyncTableIds = Object.values(reportSyncTableDetailsMap);
      await ReportSyncTables.update(
        {
          isSynced: 1, // SYNC RUNNING
        },
        {
          where: {
            id: {
              [Op.in]: reportSyncTableIds,
            },
          },
        }
      );

      const commaSeparatedActivityIds = entityIds.join(",");
      const activityAspDetails: any = await sequelize.query(
        `SELECT 
            activityAspDetails.id,
            activityAspDetails.activityId,
            asps.code as aspCode,
            asps.workshopName,
            aspStates.name as aspState,
            aspCities.name as aspCity,
            asps.location as aspLocation,
            caseDetails.id as caseId,
            caseDetails.caseNumber,
            caseDetails.clientId,
            clients.name as clientName,
            caseDetails.agentId,
            agentUser.name as agentName,
            caseDetails.callCenterId,
            callCenters.name as callCenterName,
            caseDetails.createdAt as caseCreatedAt,
            activities.activityNumber,
            services.name as serviceName,
            subServices.name as subServiceName,
            activities.createdAt as activityCreatedAt,
            activities.aspServiceAcceptedAt,
            activities.serviceAcceptedInApp,
            activities.aspServiceRejectedAt,
            activities.serviceRejectedInApp,
            activities.aspServiceCanceledAt,
            activities.serviceCanceledInApp,
            activities.aspStartedToPickupAt,                      
            activities.startedToPickupInApp,
            activities.aspReachedToPickupAt,
            activities.reachedToPickupInApp,
            activities.aspStartedToDropAt,
            activities.startedToDropInApp,
            activities.aspReachedToDropAt,
            activities.reachedToDropInApp,
            activities.aspEndServiceAt,
            activities.endServiceInApp,
            activities.aspStartedToGarageAt,
            activities.startedToGarageInApp,
            activities.aspReachedToGarageAt,
            activities.reachedToGarageInApp,
            activityAspDetails.aspVehicleRegistrationNumber,
            rmUser.name as regionalManagerName,
            aspMechanics.code as aspMechanicCode,
            aspMechanics.name as aspMechanicName,
            aspMechanics.contactNumber as aspMechanicContactNumber
          FROM \`rsa-crm-case-management\`.activityAspDetails
            JOIN \`rsa-crm-case-management\`.activities on activities.id = activityAspDetails.activityId
            JOIN \`rsa-crm-case-management\`.caseDetails on caseDetails.id = activities.caseDetailId        
            LEFT JOIN \`rsa-crm-master\`.subServices on subServices.id = activityAspDetails.subServiceId
            LEFT JOIN \`rsa-crm-master\`.services on services.id = subServices.serviceId
            LEFT JOIN \`rsa-crm-master\`.asps on asps.id = activityAspDetails.aspId
            LEFT JOIN \`rsa-crm-master\`.states as aspStates on aspStates.id = asps.stateId
            LEFT JOIN \`rsa-crm-master\`.cities as aspCities on aspCities.id = asps.cityId
            LEFT JOIN \`rsa-crm-user\`.users as rmUser on rmUser.id = asps.rmId
            LEFT JOIN \`rsa-crm-master\`.aspMechanics on aspMechanics.id = activityAspDetails.aspMechanicId
            LEFT JOIN \`rsa-crm-master\`.clients on clients.id = caseDetails.clientId
            LEFT JOIN \`rsa-crm-user\`.users as agentUser on agentUser.id = caseDetails.agentId
            LEFT JOIN \`rsa-crm-master\`.callCenters on callCenters.id = caseDetails.callCenterId
          WHERE activityAspDetails.activityId in (${commaSeparatedActivityIds}) 
          ORDER BY FIELD(activityAspDetails.activityId, ${commaSeparatedActivityIds})`,
        { type: QueryTypes.SELECT }
      );
      if (activityAspDetails.length == 0) {
        return res.status(200).json({
          success: false,
          error: "No records found",
        });
      }

      await Promise.all(
        activityAspDetails.map(async (activityAspDetail: any) => {
          const transaction = await sequelize.transaction();
          try {
            let mode = "Web";
            let mobileUsage = "Not Used";
            if (
              activityAspDetail.startedToPickupInApp == 1 &&
              activityAspDetail.reachedToPickupInApp == 1 &&
              activityAspDetail.startedToDropInApp == 1 &&
              activityAspDetail.reachedToDropInApp == 1 &&
              (activityAspDetail.endServiceInApp == 1 ||
                (activityAspDetail.startedToGarageInApp == 1 &&
                  activityAspDetail.reachedToGarageInApp == 1))
            ) {
              mode = "App";
              mobileUsage = "Fully Used";
            } else if (
              activityAspDetail.startedToPickupInApp == 1 ||
              activityAspDetail.reachedToPickupInApp == 1 ||
              activityAspDetail.startedToDropInApp == 1 ||
              activityAspDetail.reachedToDropInApp == 1 ||
              activityAspDetail.startedToGarageInApp == 1 ||
              activityAspDetail.reachedToGarageInApp == 1 ||
              activityAspDetail.endServiceInApp == 1
            ) {
              mode = "App";
              mobileUsage = "Partially Used";
            }

            const mobileAppUsageReportDetails = {
              aspCode: activityAspDetail.aspCode,
              workshopName: activityAspDetail.workshopName || null,
              aspState: activityAspDetail.aspState || null,
              aspCity: activityAspDetail.aspCity || null,
              aspLocation: activityAspDetail.aspLocation || null,
              caseId: activityAspDetail.caseId,
              caseNumber: activityAspDetail.caseNumber,
              clientId: activityAspDetail.clientId || null,
              clientName: activityAspDetail.clientName || null,
              agentId: activityAspDetail.agentId || null,
              agentName: activityAspDetail.agentName || null,
              callCenterId: activityAspDetail.callCenterId || null,
              callCenterName: activityAspDetail.callCenterName || null,
              caseCreatedAt: moment
                .tz(activityAspDetail.caseCreatedAt, "Asia/Kolkata")
                .toDate(),
              mode: mode,
              activityId: activityAspDetail.activityId,
              activityNumber: activityAspDetail.activityNumber,
              service: activityAspDetail.serviceName || null,
              subService: activityAspDetail.subServiceName || null,
              activityCreatedAt: moment
                .tz(activityAspDetail.activityCreatedAt, "Asia/Kolkata")
                .toDate(),
              serviceAcceptedAt:
                activityAspDetail.serviceAcceptedInApp == 1
                  ? moment
                      .tz(
                        activityAspDetail.aspServiceAcceptedAt,
                        "Asia/Kolkata"
                      )
                      .toDate()
                  : null,
              serviceRejectedAt:
                activityAspDetail.serviceRejectedInApp == 1
                  ? moment
                      .tz(
                        activityAspDetail.aspServiceRejectedAt,
                        "Asia/Kolkata"
                      )
                      .toDate()
                  : null,
              serviceCanceledAt:
                activityAspDetail.serviceCanceledInApp == 1
                  ? moment
                      .tz(
                        activityAspDetail.aspServiceCanceledAt,
                        "Asia/Kolkata"
                      )
                      .toDate()
                  : null,
              startedToPickupOrBdAt:
                activityAspDetail.startedToPickupInApp == 1
                  ? moment
                      .tz(
                        activityAspDetail.aspStartedToPickupAt,
                        "Asia/Kolkata"
                      )
                      .toDate()
                  : null,
              reachedToPickupOrBdAt:
                activityAspDetail.reachedToPickupInApp == 1
                  ? moment
                      .tz(
                        activityAspDetail.aspReachedToPickupAt,
                        "Asia/Kolkata"
                      )
                      .toDate()
                  : null,
              startedToDropAt:
                activityAspDetail.startedToDropInApp == 1
                  ? moment
                      .tz(activityAspDetail.aspStartedToDropAt, "Asia/Kolkata")
                      .toDate()
                  : null,
              reachedToDropAt:
                activityAspDetail.reachedToDropInApp == 1
                  ? moment
                      .tz(activityAspDetail.aspReachedToDropAt, "Asia/Kolkata")
                      .toDate()
                  : null,
              endServiceAt:
                activityAspDetail.endServiceInApp == 1
                  ? moment
                      .tz(activityAspDetail.aspEndServiceAt, "Asia/Kolkata")
                      .toDate()
                  : null,
              startedToGarageAt:
                activityAspDetail.startedToGarageInApp == 1
                  ? moment
                      .tz(
                        activityAspDetail.aspStartedToGarageAt,
                        "Asia/Kolkata"
                      )
                      .toDate()
                  : null,
              reachedToGarageAt:
                activityAspDetail.reachedToGarageInApp == 1
                  ? moment
                      .tz(
                        activityAspDetail.aspReachedToGarageAt,
                        "Asia/Kolkata"
                      )
                      .toDate()
                  : null,
              aspVehicleRegistrationNumber:
                activityAspDetail.aspVehicleRegistrationNumber || null,
              rmName: activityAspDetail.regionalManagerName || null,
              mechanicCode: activityAspDetail.aspMechanicCode || null,
              mechanicName: activityAspDetail.aspMechanicName || null,
              mechanicContactNumber:
                activityAspDetail.aspMechanicContactNumber || null,
              mobileUsage: mobileUsage,
            };

            const recordExists = await MobileAppUsageReportDetails.findOne({
              attributes: ["id"],
              where: {
                activityId: activityAspDetail.activityId,
              },
              transaction,
            });

            if (recordExists) {
              await MobileAppUsageReportDetails.update(
                mobileAppUsageReportDetails,
                {
                  where: {
                    activityId: activityAspDetail.activityId,
                  },
                  transaction,
                }
              );
            } else {
              await MobileAppUsageReportDetails.create(
                mobileAppUsageReportDetails,
                {
                  transaction,
                }
              );
            }

            await ReportSyncTables.destroy({
              where: {
                id: reportSyncTableDetailsMap[activityAspDetail.activityId],
              },
              transaction,
            });
            await transaction.commit();
          } catch (error: any) {
            await ReportSyncTables.update(
              {
                error: error.message,
              },
              {
                where: {
                  id: reportSyncTableDetailsMap[activityAspDetail.activityId],
                },
                transaction,
              }
            );
            await transaction.commit();
          }
        })
      );

      return res.status(200).json({
        success: true,
        message: "Sync processed successfully",
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }

  export async function download(req: Request, res: Response) {
    try {
      const payload = req.body;
      const v = {
        startDate: "string",
        endDate: "string",
      };
      const errors = await Utils.validateParams(payload, v);
      if (errors) {
        return res.status(200).json({
          success: false,
          errors: errors,
        });
      }

      const where: any = {};
      if (payload.startDate && payload.endDate) {
        where.caseCreatedAt = {
          [Op.between]: [payload.startDate, payload.endDate],
        };
      }

      const mobileAppUsageReportDetails =
        await MobileAppUsageReportDetails.findAll({
          attributes: [
            "aspCode",
            "workshopName",
            "aspState",
            "aspCity",
            "aspLocation",
            "caseNumber",
            "caseCreatedAt",
            "mode",
            "activityNumber",
            "activityCreatedAt",
            "startedToPickupOrBdAt",
            "reachedToPickupOrBdAt",
            "startedToDropAt",
            "reachedToDropAt",
            "endServiceAt",
            "aspVehicleRegistrationNumber",
            "rmName",
            "mechanicCode",
            "mechanicName",
            "mechanicContactNumber",
            "mobileUsage",
          ],
          where: where,
        });

      if (mobileAppUsageReportDetails.length == 0) {
        return res.status(200).json({
          success: false,
          message: "No data found",
        });
      }

      const data = await Promise.all(
        mobileAppUsageReportDetails.map(async (detail: any) => {
          //Return Modified Data
          return {
            "ASP Code": detail.aspCode,
            "Workshop Name": detail.workshopName,
            "ASP State": detail.aspState,
            "ASP City": detail.aspCity,
            "ASP Location": detail.aspLocation,
            "Case Number": detail.caseNumber,
            "Case Created Date": moment
              .tz(detail.caseCreatedAt, "Asia/Kolkata")
              .format("DD/MM/YYYY hh:mm A"),
            Mode: detail.mode,
            "Activity Number": detail.activityNumber,
            "Activity Created Date": moment
              .tz(detail.activityCreatedAt, "Asia/Kolkata")
              .format("DD/MM/YYYY hh:mm A"),
            "Started To Pickup Date": detail.startedToPickupOrBdAt
              ? moment
                  .tz(detail.startedToPickupOrBdAt, "Asia/Kolkata")
                  .format("DD/MM/YYYY hh:mm A")
              : null,
            "Reached To Pickup Date": detail.reachedToPickupOrBdAt
              ? moment
                  .tz(detail.reachedToPickupOrBdAt, "Asia/Kolkata")
                  .format("DD/MM/YYYY hh:mm A")
              : null,
            "Started To Drop Date": detail.startedToDropAt
              ? moment
                  .tz(detail.startedToDropAt, "Asia/Kolkata")
                  .format("DD/MM/YYYY hh:mm A")
              : null,
            "Reached To Drop Date": detail.reachedToDropAt
              ? moment
                  .tz(detail.reachedToDropAt, "Asia/Kolkata")
                  .format("DD/MM/YYYY hh:mm A")
              : null,
            "End Service Date": detail.endServiceAt
              ? moment
                  .tz(detail.endServiceAt, "Asia/Kolkata")
                  .format("DD/MM/YYYY hh:mm A")
              : null,
            "ASP Vehicle Registration Number":
              detail.aspVehicleRegistrationNumber,
            "RM Name": detail.rmName,
            "Mechanic Code": detail.mechanicCode,
            "Mechanic Name": detail.mechanicName,
            "Mechanic Contact Number": detail.mechanicContactNumber,
            "Mobile Usage": detail.mobileUsage,
          };
        })
      );

      //Get Column Name
      const headers = data?.length > 0 ? Object.keys(data[0]) : [];
      //Buffer Data
      const buffer = await Utils.generateXLSXAndXLSExportWithStaticCols(
        data,
        headers,
        "xlsx",
        "mobile-app-usage-report"
      );
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );

      return res.status(200).json({
        success: true,
        message: `Data export successfully`,
        data: buffer,
        format: "xlsx",
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }
}

export default mobileAppUsageReportController;
