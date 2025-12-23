import { Request, Response } from "express";
import { MobileAppUserPageReportDetails } from "../database/models";
import { QueryTypes } from "sequelize";
import { sequelize, masterSequelize } from "../database/connection";
import Utils from "../lib/utils";

export namespace mobileAppUserPageReportController {
  export async function sync(req: Request, res: Response) {
    try {
      //Get activity log ids from sync table based on table name
      const activityLogIds: any = await Utils.getIdsToSync(
        "mobileAppUserPageReportDetails"
      );
      if (activityLogIds.length == 0) {
        return res.status(200).json({
          success: false,
          error: "No records found",
        });
      }
      const commaSeparatedActivityLogIds = activityLogIds.join(",");

      const activityLogDetails: any = await sequelize.query(
        `SELECT 
              activityLogs.id,
              asps.code as aspCode,
              aspCities.name as aspCityName,
              aspMechanics.name as aspMechanicName,
              aspMechanics.contactNumber as aspMechanicContactNumber,
              caseDetails.caseNumber,
              activityAspDetails.aspVehicleRegistrationNumber,
              rmUsers.name as rmUserName,
              subServices.name as subServiceName,
              services.name as serviceName,
              oldAspActivityStatuses.name as oldAspActivityStatusName,
              newAspActivityStatuses.name as newAspActivityStatusName,
              createdByUsers.name as createdByUserName,
              createdByRoles.name as createdByRoleName
          FROM \`rsa-crm-case-management\`.activityLogs
            JOIN \`rsa-crm-case-management\`.activities on activities.id = activityLogs.activityId
            JOIN \`rsa-crm-case-management\`.caseDetails on caseDetails.id = activities.caseDetailId
            JOIN \`rsa-crm-case-management\`.activityAspDetails on activityAspDetails.activityId = activities.id
            LEFT JOIN \`rsa-crm-master\`.asps ON asps.id = activityAspDetails.aspId
            LEFT JOIN \`rsa-crm-master\`.cities as aspCities ON aspCities.id = asps.cityId
            LEFT JOIN \`rsa-crm-user\`.users as rmUsers ON rmUsers.id = aspCities.rmId
            LEFT JOIN \`rsa-crm-master\`.aspMechanics ON aspMechanics.id = activityAspDetails.aspMechanicId
            LEFT JOIN \`rsa-crm-master\`.subServices on subServices.id = activityAspDetails.subServiceId
            LEFT JOIN \`rsa-crm-master\`.services on services.id = subServices.serviceId
            LEFT JOIN \`rsa-crm-master\`.aspActivityStatuses as oldAspActivityStatuses on oldAspActivityStatuses.id = activityLogs.oldAspActivityStatusId
            LEFT JOIN \`rsa-crm-master\`.aspActivityStatuses as newAspActivityStatuses on newAspActivityStatuses.id = activityLogs.newAspActivityStatusId
            LEFT JOIN \`rsa-crm-user\`.users as createdByUsers ON createdByUsers.id = activityLogs.createdById
            LEFT JOIN \`rsa-crm-user\`.roles as createdByRoles ON createdByRoles.id = createdByUsers.roleId
          WHERE activityLogs.id in (${commaSeparatedActivityLogIds}) 
          ORDER BY FIELD(activityLogs.id, ${commaSeparatedActivityLogIds})`,
        { type: QueryTypes.SELECT }
      );
      if (activityLogDetails.length == 0) {
        return res.status(200).json({
          success: false,
          error: "No records found",
        });
      }

      let processedActivityLogIds = [];
      for (const activityLogDetail of activityLogDetails) {
        const transaction = await sequelize.transaction();
        try {
          const details = {
            aspCode: activityLogDetail.aspCode,
            logType: "Update", //Doubt
            field: "ASPActivityStatus", //Doubt
            userType: activityLogDetail.createdByRoleName,
            oldValue: activityLogDetail.oldAspActivityStatusName,
            newValue: activityLogDetail.newAspActivityStatusName,
            createdBy: activityLogDetail.createdByUserName,
            // remarks: null, //Doubt
            city: activityLogDetail.aspCityName, //Doubt
            caseId: activityLogDetail.caseNumber,
            service: activityLogDetail.serviceName,
            subService: activityLogDetail.subServiceName,
            technicianName: activityLogDetail.aspMechanicName,
            mobileNumber: activityLogDetail.aspMechanicContactNumber, //Doubt
            // empCode: null, //Doubt
            rmUserName: activityLogDetail.rmUserName, //Doubt
            vehicleNumber: activityLogDetail.aspVehicleRegistrationNumber,
          };

          await MobileAppUserPageReportDetails.create(details, {
            transaction,
          });

          processedActivityLogIds.push(activityLogDetail.id);
          await transaction.commit();
        } catch (error: any) {
          await transaction.rollback();
          continue;
        }
      }

      //Removing synced table data
      await Utils.destroySyncedIds(
        "mobileAppUserPageReportDetails",
        processedActivityLogIds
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

export default mobileAppUserPageReportController;
