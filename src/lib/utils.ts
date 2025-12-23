import { Validator } from "node-input-validator";
import dotenv from "dotenv";
import xlsx from "xlsx";
import { Op, QueryTypes } from "sequelize";
import { sequelize } from "../database/connection";
dotenv.config();

import { ReportSyncTables } from "../database/models";

export namespace Utils {
  export async function validateParams(payload: any, validateData: any) {
    try {
      const v = new Validator(payload, validateData);
      const matched = await v.check();
      if (!matched) {
        let errors: any = [];
        for (const key of Object.keys(validateData)) {
          if (v.errors[key]) {
            errors.push(v.errors[key].message);
          }
        }
        return errors;
      }
      return "";
    } catch (error: any) {
      throw error;
    }
  }

  export function generateXLSXAndXLSExport(
    headerDetail: any,
    resultDetails: any,
    format: any,
    sheetName: any
  ) {
    try {
      const header = headerDetail;
      const results = resultDetails;

      const transformData = (results: any, header: any) => {
        return results.map((row: any) => {
          return header.map((column: any, index: any) => {
            return Object.values(row)[index];
          });
        });
      };

      const data = [header, ...transformData(results, header)];

      const ws = xlsx.utils.aoa_to_sheet(data);
      const wb = xlsx.utils.book_new();
      xlsx.utils.book_append_sheet(wb, ws, sheetName);
      const buffer = xlsx.write(wb, { bookType: format, type: "buffer" });
      return buffer;
    } catch (error) {
      throw error;
    }
  }

  export function setExcelHeaders(res: any, format: string): void {
    if (format === "xlsx") {
      res.setHeader(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
    } else if (format === "xls") {
      res.setHeader("Content-Type", "application/vnd.ms-excel");
    }
  }

  //For Single Page XLSX and XLX ;
  export async function generateXLSXAndXLSExportWithStaticCols(
    data: any,
    columnNames: any,
    format: any,
    sheetName: any
  ) {
    try {
      const ws = xlsx.utils.aoa_to_sheet([columnNames]);

      data.forEach((item: any) => {
        const row = columnNames.map((columnName: any) => item[columnName]);
        xlsx.utils.sheet_add_aoa(ws, [row], { origin: -1 });
      });

      const wb = xlsx.utils.book_new();
      xlsx.utils.book_append_sheet(wb, ws, sheetName);

      const buffer = xlsx.write(wb, { bookType: format, type: "buffer" });
      return buffer;
    } catch (error) {
      throw error;
    }
  }

  export const getIdsToSync = async (table: any) => {
    try {
      // First, get all records without GROUP BY to see all data
      const reportSyncTableDetails: any = await ReportSyncTables.findAll({
        attributes: ["id", "entityId"],
        where: {
          tableName: table,
          isSynced: 0, // NOT SYNCED
        },
        limit: 50,
        order: [["id", "asc"]],
      });

      if (reportSyncTableDetails.length == 0) {
        return {
          success: false,
          error: "No records found",
        };
      }

      // Create map: entityId -> array of ids (to handle duplicates)
      // But for backward compatibility, we'll use the first (lowest) id per entityId
      const reportSyncTableDetailsMap: any = {};
      const uniqueEntityIds = new Set<number>();

      reportSyncTableDetails.forEach((reportSyncTableDetail: any) => {
        const entityId = reportSyncTableDetail.entityId;
        uniqueEntityIds.add(entityId);

        // If entityId already exists, keep the first (lowest) id
        // This ensures deterministic behavior
        if (!reportSyncTableDetailsMap[entityId]) {
          reportSyncTableDetailsMap[entityId] = reportSyncTableDetail.id;
        }
      });

      // Get unique entity ids
      const entityIds = Array.from(uniqueEntityIds);

      // Get only one sync table ID per entityId (the lowest ID found, as per reportSyncTableDetailsMap)
      const reportSyncTableIds = Object.values(reportSyncTableDetailsMap);

      return {
        success: true,
        reportSyncTableDetailsMap: reportSyncTableDetailsMap,
        entityIds: entityIds,
        reportSyncTableIds: reportSyncTableIds,
      };
    } catch (error: any) {
      throw error;
    }
  };

  export const destroySyncedIds = async (table: any, ids: any) => {
    try {
      return await ReportSyncTables.destroy({
        where: {
          tableName: table,
          entityId: {
            [Op.in]: ids,
          },
        },
      });
    } catch (error: any) {
      throw error;
    }
  };

  /**
   * Strip HTML tags and format description text with proper line breaks
   * @param htmlString - String containing HTML
   * @returns Plain text formatted with blank lines between fields
   */
  export function stripHtmlTags(htmlString: string | null): string | null {
    if (!htmlString) {
      return null;
    }

    // Replace <br /> and <br> with double newlines to create blank lines between fields
    let text = htmlString.replace(/<br\s*\/?>/gi, '\n\n');

    // Remove all HTML tags
    text = text.replace(/<[^>]*>/g, '');

    // Decode common HTML entities
    text = text
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#x27;/g, "'")
      .replace(/&#39;/g, "'")
      .replace(/&#x2F;/g, '/');

    // Clean up multiple spaces (but preserve newlines)
    text = text.replace(/[ \t]+/g, ' ');

    // Clean up multiple consecutive newlines (keep max 1 for blank lines)
    text = text.replace(/\n{2,}/g, '\n');

    // Trim whitespace from start and end, but preserve internal formatting
    text = text.trim();

    return text;
  }


  //Masks a phone number to show only the last 4 digits
  export function maskPhoneNumber(phoneNumber: string) {
    if (!phoneNumber || typeof phoneNumber !== 'string') {
      return null;
    }

    // Remove any non-digit characters for processing
    const digitsOnly = phoneNumber.replace(/\D/g, '');

    if (digitsOnly.length < 4) {
      // If less than 4 digits, return as is or mask all
      return digitsOnly.length > 0 ? 'X'.repeat(digitsOnly.length) : null;
    }

    // Mask all digits except last 4
    const lastFour = digitsOnly.slice(-4);
    const maskedPart = 'X'.repeat(digitsOnly.length - 4);

    return maskedPart + lastFour;
  }

  export async function getServiceStatus(
    caseId: number,
    serviceId: number | null,
    subServiceId: number | null
  ) {
    try {
      let whereClause = `activities.caseDetailId = ${caseId}`;

      if (serviceId) {
        whereClause += ` AND activityAspDetails.serviceId = ${serviceId}`;
      }

      if (subServiceId) {
        whereClause += ` AND activityAspDetails.subServiceId = ${subServiceId}`;
      }

      // Query all activities for this service type
      const allActivities: any = await sequelize.query(
        `SELECT 
          activities.id as activityId,
          activities.activityStatusId,
          activities.aspActivityStatusId,
          activities.serviceStatus,
          activities.serviceSuccessReasonId,
          activities.serviceFailureReasonId,
          activities.aspEndServiceAt,
          activities.aspReachedToDropAt,
          activityStatuses.name as activityStatusName,
          aspActivityStatuses.name as aspActivityStatusName,
          asps.name as aspName,
          aspCities.name as aspCityName,
          districts.name as aspDistrictName,
          proposedDelayReasons.name as proposedDelayReasonName,
          activityAspDetails.actualTotalKm,
          slaViolateReasons.name as slaViolateReasonName
        FROM \`rsa-crm-case-management\`.activities
        LEFT JOIN \`rsa-crm-case-management\`.activityAspDetails on activityAspDetails.activityId = activities.id
        LEFT JOIN \`rsa-crm-master\`.activityStatuses on activityStatuses.id = activities.activityStatusId
        LEFT JOIN \`rsa-crm-master\`.aspActivityStatuses on aspActivityStatuses.id = activities.aspActivityStatusId
        LEFT JOIN \`rsa-crm-master\`.asps on asps.id = activityAspDetails.aspId
        LEFT JOIN \`rsa-crm-master\`.cities as aspCities on aspCities.id = asps.cityId
        LEFT JOIN \`rsa-crm-master\`.districts on districts.id = aspCities.districtId
        LEFT JOIN \`rsa-crm-master\`.proposedDelayReasons on proposedDelayReasons.id = activities.proposedDelayReasonId
        LEFT JOIN \`rsa-crm-case-management\`.crmSlas on crmSlas.activityId = activities.id AND crmSlas.slaConfigId = 870 AND crmSlas.slaStatus = 'SLA Violated'
        LEFT JOIN \`rsa-crm-master\`.slaViolateReasons on slaViolateReasons.id = crmSlas.violateReasonId
        WHERE ${whereClause}
        ORDER BY activities.id DESC`,
        { type: QueryTypes.SELECT }
      );

      if (!allActivities || allActivities.length === 0) {
        return {
          activityStatusName: null,
          aspName: null,
          aspCityName: null,
          aspDistrictName: null,
          proposedDelayReasonName: null,
          aspActivityStatusName: null,
          vehicleAcknowledgedBy: null,
          actualTotalKm: null,
          serviceStatus: null,
          serviceSuccessReasonId: null,
          serviceFailureReasonId: null,
          aspEndServiceAt: null,
          aspReachedToDropAt: null,
          slaViolateReasonName: null,
        };
      }

      // If only 1 activity, return its status
      if (allActivities.length === 1) {
        const activity = allActivities[0];
        return {
          activityStatusName: activity.activityStatusName,
          aspName: activity.aspName,
          aspCityName: activity.aspCityName,
          aspDistrictName: activity.aspDistrictName,
          proposedDelayReasonName: activity.proposedDelayReasonName,
          aspActivityStatusName: activity.aspActivityStatusName,
          vehicleAcknowledgedBy: activity.vehicleAcknowledgedBy,
          actualTotalKm: activity.actualTotalKm,
          serviceStatus: activity.serviceStatus,
          serviceSuccessReasonId: activity.serviceSuccessReasonId,
          serviceFailureReasonId: activity.serviceFailureReasonId,
          aspEndServiceAt: activity.aspEndServiceAt,
          aspReachedToDropAt: activity.aspReachedToDropAt,
          slaViolateReasonName: activity.slaViolateReasonName,
        };
      }

      // If multiple activities, find recent positive status (exclude 4, 5, 8)
      const positiveActivities = allActivities.filter(
        (act: any) => act.activityStatusId && ![4, 5, 8].includes(act.activityStatusId)
      );

      if (positiveActivities.length > 0) {
        // Return most recent positive activity
        const activity = positiveActivities[0];
        return {
          activityStatusName: activity.activityStatusName,
          aspName: activity.aspName,
          aspCityName: activity.aspCityName,
          aspDistrictName: activity.aspDistrictName,
          proposedDelayReasonName: activity.proposedDelayReasonName,
          aspActivityStatusName: activity.aspActivityStatusName,
          vehicleAcknowledgedBy: activity.vehicleAcknowledgedBy,
          actualTotalKm: activity.actualTotalKm,
          serviceStatus: activity.serviceStatus,
          serviceSuccessReasonId: activity.serviceSuccessReasonId,
          serviceFailureReasonId: activity.serviceFailureReasonId,
          aspEndServiceAt: activity.aspEndServiceAt,
          aspReachedToDropAt: activity.aspReachedToDropAt,
          slaViolateReasonName: activity.slaViolateReasonName,
        };
      }

      // If no positive activities, return most recent activity
      const activity = allActivities[0];
      return {
        activityStatusName: activity.activityStatusName,
        aspName: activity.aspName,
        aspCityName: activity.aspCityName,
        aspDistrictName: activity.aspDistrictName,
        proposedDelayReasonName: activity.proposedDelayReasonName,
        aspActivityStatusName: activity.aspActivityStatusName,
        vehicleAcknowledgedBy: activity.vehicleAcknowledgedBy,
        actualTotalKm: activity.actualTotalKm,
        serviceStatus: activity.serviceStatus,
        serviceSuccessReasonId: activity.serviceSuccessReasonId,
        serviceFailureReasonId: activity.serviceFailureReasonId,
        aspEndServiceAt: activity.aspEndServiceAt,
        aspReachedToDropAt: activity.aspReachedToDropAt,
        slaViolateReasonName: activity.slaViolateReasonName,
      };
    } catch (error: any) {
      return {
        activityStatusName: null,
        aspName: null,
        aspCityName: null,
        aspDistrictName: null,
        proposedDelayReasonName: null,
        aspActivityStatusName: null,
        vehicleAcknowledgedBy: null,
        actualTotalKm: null,
        serviceStatus: null,
        serviceSuccessReasonId: null,
        serviceFailureReasonId: null,
        aspEndServiceAt: null,
        aspReachedToDropAt: null,
        slaViolateReasonName: null,
      };
    }
  }

  export const getSLATime = async (date: any, masterTime: any) => {
    try {
      let SLATime: any = new Date(date);
      SLATime.setSeconds(SLATime.getSeconds() + parseInt(masterTime));
      return SLATime.toISOString();
    } catch (error: any) {
      throw error;
    }
  };

  export const getComparisionDate = async (activity: any, caseDetail: any) => {
    try {
      //WHEN SERVICE IS INITIALLY CREATED AND NOT IMMEDIATE SERVICE, THEN USE SERVICE INITIATING AT ELSE USE CASE CREATED AT FOR BASE DATE
      if (activity.isInitiallyCreated && !activity.isImmediateService) {
        return activity.serviceInitiatingAt;
      } else {
        return caseDetail.createdAt;
      }
    } catch (error: any) {
      throw error;
    }
  };

  export const getTimeDifference = async (SLATime: any) => {
    // Difference between how much time left to achieve the sla
    try {
      let current: any = new Date();
      let sla: any = new Date(SLATime);
      let timeDiffMs = sla - current;
      // console.log('coming getTimeDifference', sla, current);
      // console.log('timeDiffMs', timeDiffMs);
      let timeDiffSec = Math.floor(timeDiffMs / 1000);
      // console.log('timeDiffMs', timeDiffSec);
      let minutes = Math.floor(timeDiffSec / 60);
      let seconds = timeDiffSec % 60;
      // console.log('minutes seconds', minutes, seconds);
      return `${minutes} min ${seconds} sec left`;
    } catch (error: any) {
      throw error;
    }
  };

  export const calculateBreakdownReachTimeSLA = async (
    caseDetail: any,
    activity: any,
    slaTimeSeconds: any
  ) => {
    try {
      if (!caseDetail?.caseInformation?.breakdownAreaId) {
        return {
          success: false,
          error: "Breakdown area not found",
        };
      }

      // Get comparison date
      let compareDate: any = await getComparisionDate(activity, caseDetail);
      if (!compareDate) {
        return {
          success: false,
          error: "Comparison date not found",
        };
      }

      // Calculate SLA time
      let SLATime: any = await getSLATime(compareDate, slaTimeSeconds);
      let slaStatus = null;
      let statusColor = null;

      // console.log("----- calculate breakdown reach time sla -----")
      // console.log(activity.aspReachedToBreakdownAt);
      // console.log(SLATime);

      if (activity.aspReachedToBreakdownAt) {
        let aspReachedToBreakdownAt: any = new Date(
          activity.aspReachedToBreakdownAt
        ).toISOString();
        // Violation Check
        if (aspReachedToBreakdownAt > SLATime) {
          slaStatus = "SLA Violated";
          statusColor = "red";
        }
        // Achieved Check
        if (aspReachedToBreakdownAt <= SLATime) {
          slaStatus = "SLA Achieved";
          statusColor = "green";
        }
      }

      // Inprogress check
      let currentTime: any = new Date().toISOString();
      if (!activity.aspReachedToBreakdownAt && currentTime < SLATime) {
        slaStatus = await getTimeDifference(SLATime);
        statusColor = "orange";
      }
      if (!activity.aspReachedToBreakdownAt && currentTime >= SLATime) {
        // Violation Check
        slaStatus = "SLA Violated";
        statusColor = "red";
      }

      return {
        slaStatus,
        statusColor,
        slaTime: SLATime,
        aspReachedToBreakdownAt: activity.aspReachedToBreakdownAt || null,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error?.message,
      };
    }
  };
}

export default Utils;
