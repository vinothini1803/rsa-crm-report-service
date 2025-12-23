import { Request, Response } from "express";
import { AspRejectionReportDetails, ReportSyncTables } from "../database/models";
import { QueryTypes } from "sequelize";
import { sequelize } from "../database/connection";
import Utils from "../lib/utils";
import { Op } from "sequelize";

export namespace aspRejectionReportController {
  export async function sync(req: Request, res: Response) {
    try {
      //Get activity ids from sync table based on table name
      const reportSyncTableDetail: any = await Utils.getIdsToSync(
        "aspRejectionReportDetails"
      );

      if (!reportSyncTableDetail.success) {
        return res.status(200).json({
          success: false,
          error: reportSyncTableDetail.error,
        });
      }

      // Validate that we have entity IDs before proceeding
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

      // Use parameterized query to prevent SQL injection
      const activityAspDetails: any = await sequelize.query(
        `SELECT 
            activityAspDetails.id,
            activityAspDetails.activityId,
            caseDetails.caseNumber,
            DATE_FORMAT(caseDetails.createdAt, '%Y-%m-%d %H:%i:%s') as caseCreatedAt,
            caseDetails.clientId,
            clients.name as clientName,
            caseDetails.agentId,
            agentUser.name as agentName,
            caseDetails.callCenterId,
            callCenters.name as callCenterName,
            caseInformations.customerCurrentContactName,
            caseInformations.customerCurrentMobileNumber,
            caseInformations.voiceOfCustomer,
            caseInformations.breakdownLocation,
            breakdownCities.name as breakdownCityName,
            breakdownCityNearestCities.name as breakdownCityNearestCityName,
            caseDetails.rmId as rmId,
            rmUsers.name as rmUserName,
            breakdownCityStates.name as breakdownCityStateName,
            breakdownCities.pincode as breakdownCityZipCode,
            breakdownCityLocationTypes.name as breakdownCityLocationTypeName,
            services.name as serviceName,
            subServices.name as subServiceName,
            asps.name as aspName,
            asps.code aspCode,
            aspActivityRejectReasons.name as rejectReasonName
          FROM \`rsa-crm-case-management\`.activityAspDetails
            JOIN \`rsa-crm-case-management\`.activities on activities.id = activityAspDetails.activityId
            JOIN \`rsa-crm-case-management\`.caseDetails on caseDetails.id = activities.caseDetailId
            JOIN \`rsa-crm-case-management\`.caseInformations on caseInformations.caseDetailId = caseDetails.id
            LEFT JOIN \`rsa-crm-master\`.clients on clients.id = caseDetails.clientId
            LEFT JOIN \`rsa-crm-user\`.users as agentUser on agentUser.id = caseDetails.agentId
            LEFT JOIN \`rsa-crm-master\`.callCenters on callCenters.id = caseDetails.callCenterId
            LEFT JOIN \`rsa-crm-master\`.cities as breakdownCities on breakdownCities.id = caseInformations.breakdownAreaId
            LEFT JOIN \`rsa-crm-master\`.nearestCities as breakdownCityNearestCities on breakdownCityNearestCities.id = breakdownCities.nearestCityId
            LEFT JOIN \`rsa-crm-user\`.users as rmUsers on rmUsers.id = caseDetails.rmId
            LEFT JOIN \`rsa-crm-master\`.states as breakdownCityStates on breakdownCityStates.id = breakdownCities.stateId
            LEFT JOIN \`rsa-crm-master\`.configs as breakdownCityLocationTypes on breakdownCityLocationTypes.id = breakdownCities.locationTypeId
            LEFT JOIN \`rsa-crm-master\`.subServices on subServices.id = activityAspDetails.subServiceId
            LEFT JOIN \`rsa-crm-master\`.services on services.id = subServices.serviceId
            LEFT JOIN \`rsa-crm-master\`.asps on asps.id = activityAspDetails.aspId
            LEFT JOIN \`rsa-crm-master\`.aspActivityRejectReasons on aspActivityRejectReasons.id = activityAspDetails.rejectReasonId
          WHERE activityAspDetails.activityId in (${commaSeparatedActivityIds}) 
          ORDER BY FIELD(activityAspDetails.activityId, ${commaSeparatedActivityIds})`,
        {
          type: QueryTypes.SELECT,
        }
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
            const commonDetails: any = {};
            commonDetails.breakdownLocation = activityAspDetail.breakdownLocation;
            commonDetails.area = activityAspDetail.breakdownCityName;
            commonDetails.state = activityAspDetail.breakdownCityStateName;
            commonDetails.zipCode = activityAspDetail.breakdownCityZipCode;
            commonDetails.locationType =
              activityAspDetail.breakdownCityLocationTypeName;
            commonDetails.nearestCity =
              activityAspDetail.breakdownCityNearestCityName;
            commonDetails.rmId = activityAspDetail.rmId || null;
            commonDetails.rmName = activityAspDetail.rmUserName || null;

            const recordExists: any = await AspRejectionReportDetails.findOne({
              attributes: ["id"],
              where: {
                activityId: activityAspDetail.activityId,
              },
              transaction,
            });

            if (recordExists) {
              const updateDetails = {
                ...commonDetails,
                clientId: activityAspDetail.clientId || null,
                clientName: activityAspDetail.clientName || null,
                agentId: activityAspDetail.agentId || null,
                agentName: activityAspDetail.agentName || null,
                callCenterId: activityAspDetail.callCenterId || null,
                callCenterName: activityAspDetail.callCenterName || null,
              };
              await AspRejectionReportDetails.update(updateDetails, {
                where: {
                  id: recordExists.id,
                },
                transaction,
              });
            } else {
              const createRecords = {
                activityId: activityAspDetail.activityId,
                caseId: activityAspDetail.caseNumber,
                createdDate: activityAspDetail.caseCreatedAt,
                clientId: activityAspDetail.clientId || null,
                clientName: activityAspDetail.clientName || null,
                agentId: activityAspDetail.agentId || null,
                agentName: activityAspDetail.agentName || null,
                callCenterId: activityAspDetail.callCenterId || null,
                callCenterName: activityAspDetail.callCenterName || null,
                accountName: activityAspDetail.clientName,
                currentContactName: activityAspDetail.customerCurrentContactName,
                currentContactNumber:
                  activityAspDetail.customerCurrentMobileNumber,
                voiceOfCustomer: activityAspDetail.voiceOfCustomer,
                service: activityAspDetail.serviceName,
                subService: activityAspDetail.subServiceName,
                aspCode: activityAspDetail.aspCode,
                aspContactName: activityAspDetail.aspName,
                rejectedReason: activityAspDetail.rejectReasonName,
                ...commonDetails,
              };

              await AspRejectionReportDetails.create(createRecords, {
                transaction,
              });
            }

            await ReportSyncTables.destroy({
              where: {
                id: reportSyncTableDetail.reportSyncTableDetailsMap[activityAspDetail.activityId],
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
                    id: reportSyncTableDetail.reportSyncTableDetailsMap[activityAspDetail.activityId],
                  },
                  transaction: errorTransaction,
                }
              );
              await errorTransaction.commit();
            } catch (updateError: any) {
              // If error update fails, rollback and log
              await errorTransaction.rollback();
              console.error(`Failed to update error for activityId ${activityAspDetail.activityId}:`, updateError.message);
            }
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
}

export default aspRejectionReportController;