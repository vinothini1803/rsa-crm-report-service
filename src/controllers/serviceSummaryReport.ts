import { Request, Response } from "express";
import { QueryTypes } from "sequelize";
import { sequelize } from "../database/connection";
import xlsx from "xlsx";
import { Utils } from "../lib/utils";

export namespace serviceSummaryReportController {
  export async function getServiceSummaryFilterDetails(req: Request, res: Response) {
    try {
      const [
        states,
        nearestCities,
        callCenters,
        locationCategories,
        clients,
        aspActivityStatuses,
      ] = await Promise.all([
        sequelize.query(
          `SELECT id, name FROM \`rsa-crm-master\`.states ORDER BY id ASC`,
          { type: QueryTypes.SELECT }
        ),
        sequelize.query(
          `SELECT id, name FROM \`rsa-crm-master\`.nearestCities ORDER BY id ASC`,
          { type: QueryTypes.SELECT }
        ),
        sequelize.query(
          `SELECT id, name FROM \`rsa-crm-master\`.callCenters ORDER BY id ASC`,
          { type: QueryTypes.SELECT }
        ),
        sequelize.query(
          `SELECT id, name FROM \`rsa-crm-master\`.configs WHERE typeId = 55 ORDER BY id ASC`,
          { type: QueryTypes.SELECT }
        ),
        sequelize.query(
          `SELECT id, name FROM \`rsa-crm-master\`.clients ORDER BY id ASC`,
          { type: QueryTypes.SELECT }
        ),
        sequelize.query(
          `SELECT id, name FROM \`rsa-crm-master\`.aspActivityStatuses ORDER BY id ASC`,
          { type: QueryTypes.SELECT }
        ),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          states: states || [],
          nearestCities: nearestCities || [],
          callCenters: callCenters || [],
          locationCategories: locationCategories || [],
          clients: clients || [],
          aspActivityStatuses: aspActivityStatuses || [],
        },
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }

  export async function getServiceSummaryReport(req: Request, res: Response) {
    try {
      const formattedData = await getReportData(req.body);

      return res.status(200).json({
        success: true,
        data: formattedData,
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }

  export async function exportServiceSummaryReport(req: Request, res: Response) {
    try {
      const baseFilters = req.body;

      // Get data for all 4 sections
      const [overallData, aspData, ownpatrolData, emptyData] = await Promise.all([
        getReportData(baseFilters),
        getReportData({ ...baseFilters, isOwnPatrol: false }),
        getReportData({ ...baseFilters, isOwnPatrol: true }),
        getReportData({ ...baseFilters, financeStatusId: 2 }),
      ]);

      // Define headers for export
      const headers = ["SERVICE", "SUB SERVICE", "OPEN", "ASSIGNED", "IN PROGRESS", "CANCELLED", "SUCCESSFUL", "TOTAL"];

      // Helper function to transform data for export and calculate totals
      const transformDataForExport = (data: any[]) => {
        const rows: any[] = [];
        let totals = {
          open: 0,
          assigned: 0,
          inProgress: 0,
          cancelled: 0,
          successful: 0,
          total: 0,
        };

        data.forEach((item) => {
          const open = item.open || 0;
          const assigned = item.assigned || 0;
          const inProgress = item.inProgress || 0;
          const cancelled = item.cancelled || 0;
          const successful = item.successful || 0;
          // Calculate total as sum of all fields
          const total = open + assigned + inProgress + cancelled + successful;

          const row = [
            item.service || "",
            item.subService || "",
            open,
            assigned,
            inProgress,
            cancelled,
            successful,
            total,
          ];
          rows.push(row);

          totals.open += open;
          totals.assigned += assigned;
          totals.inProgress += inProgress;
          totals.cancelled += cancelled;
          totals.successful += successful;
          totals.total += total;
        });

        // Calculate totals row total as sum of all fields
        totals.total = totals.open + totals.assigned + totals.inProgress + totals.cancelled + totals.successful;

        // Add totals row
        rows.push([
          "Total",
          "",
          totals.open,
          totals.assigned,
          totals.inProgress,
          totals.cancelled,
          totals.successful,
          totals.total,
        ]);

        return rows;
      };

      // Create workbook
      const wb = xlsx.utils.book_new();

      // Create sheets
      const overallRows = transformDataForExport(overallData);
      const overallWs = xlsx.utils.aoa_to_sheet([headers, ...overallRows]);
      xlsx.utils.book_append_sheet(wb, overallWs, "Overall");

      const aspRows = transformDataForExport(aspData);
      const aspWs = xlsx.utils.aoa_to_sheet([headers, ...aspRows]);
      xlsx.utils.book_append_sheet(wb, aspWs, "ASP");

      const ownpatrolRows = transformDataForExport(ownpatrolData);
      const ownpatrolWs = xlsx.utils.aoa_to_sheet([headers, ...ownpatrolRows]);
      xlsx.utils.book_append_sheet(wb, ownpatrolWs, "Own Patrol");

      const emptyRows = transformDataForExport(emptyData);
      const emptyWs = xlsx.utils.aoa_to_sheet([headers, ...emptyRows]);
      xlsx.utils.book_append_sheet(wb, emptyWs, "Empty");

      // Generate buffer
      const buffer = xlsx.write(wb, { bookType: "xlsx", type: "buffer" });

      // Set headers
      Utils.setExcelHeaders(res, "xlsx");
      res.setHeader('Content-Disposition', `attachment; filename=Service_Summary_Report_${new Date().toISOString().split('T')[0]}.xlsx`);

      return res.status(200).send(buffer);
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }
}

async function getReportData(filters: any) {
  const {
    startDate,
    endDate,
    stateIds = [],
    nearestCityIds = [],
    callCenterIds = [],
    locationCategoryIds = [],
    clientIds = [],
    aspStatusIds = [],
    isOwnPatrol,
    financeStatusId,
  } = filters;

  // Step 1: Fetch all sub services with their service information
  const subServicesQuery = `
    SELECT 
      subServices.id as subServiceId,
      subServices.name as subServiceName,
      services.id as serviceId,
      services.name as serviceName
    FROM \`rsa-crm-master\`.subServices
    LEFT JOIN \`rsa-crm-master\`.services ON services.id = subServices.serviceId
    WHERE subServices.id != 1
    ORDER BY services.id ASC, subServices.id ASC
  `;

  const subServices: any = await sequelize.query(subServicesQuery, {
    type: QueryTypes.SELECT,
  });

  // Step 2: Build WHERE conditions for filtering
  const whereConditions: string[] = [];
  const baseQueryParams: any = {};

  // Date range filter
  if (startDate && endDate) {
    whereConditions.push(
      `DATE(caseDetails.createdAt) BETWEEN :startDate AND :endDate`
    );
    baseQueryParams.startDate = startDate;
    baseQueryParams.endDate = endDate;
  }

  // State filter
  if (stateIds && stateIds.length > 0) {
    whereConditions.push(
      `caseInformations.breakdownLocationStateId IN (${stateIds.join(",")})`
    );
  }

  // Nearest City filter
  if (nearestCityIds && nearestCityIds.length > 0) {
    whereConditions.push(
      `breakdownArea.nearestCityId IN (${nearestCityIds.join(",")})`
    );
  }

  // Call Center filter
  if (callCenterIds && callCenterIds.length > 0) {
    whereConditions.push(
      `caseDetails.callCenterId IN (${callCenterIds.join(",")})`
    );
  }

  // Location Category filter
  if (locationCategoryIds && locationCategoryIds.length > 0) {
    whereConditions.push(
      `breakdownArea.locationCategoryId IN (${locationCategoryIds.join(",")})`
    );
  }

  // Client filter
  if (clientIds && clientIds.length > 0) {
    whereConditions.push(
      `caseDetails.clientId IN (${clientIds.join(",")})`
    );
  }

  // ASP Status filter
  if (aspStatusIds && aspStatusIds.length > 0) {
    whereConditions.push(
      `activities.aspActivityStatusId IN (${aspStatusIds.join(",")})`
    );
  }

  // isOwnPatrol filter (for Own patrol section)
  if (isOwnPatrol !== undefined && isOwnPatrol !== null) {
    if (isOwnPatrol) {
      whereConditions.push(`asps.isOwnPatrol = 1`);
    } else {
      whereConditions.push(`(asps.isOwnPatrol IS NULL OR asps.isOwnPatrol != 1)`);
    }
  }

  // financeStatusId filter (for Empty section)
  if (financeStatusId) {
    whereConditions.push(`activities.financeStatusId = :financeStatusId`);
    baseQueryParams.financeStatusId = financeStatusId;
  }

  const additionalWhereClause =
    whereConditions.length > 0
      ? `AND ${whereConditions.join(" AND ")}`
      : "";

  // Step 3: Optimized single query to get all sub-service data at once instead of N+1 queries
  const optimizedQuery = `
    SELECT 
      activityAspDetails.subServiceId,
      SUM(
        CASE 
          WHEN activities.aspServiceAcceptedAt IS NULL
            AND activities.aspServiceCanceledAt IS NULL
            AND caseDetails.statusId IN (1,2)
          THEN 1 
          ELSE 0 
        END
      ) as open,
      SUM(
        CASE 
          WHEN activities.aspServiceAcceptedAt IS NOT NULL
            AND activities.aspStartedToBreakdownAt IS NULL
            AND activities.aspServiceCanceledAt IS NULL
            AND caseDetails.statusId IN (1,2)
          THEN 1 
          ELSE 0 
        END
      ) as assigned,         
      SUM(
        CASE 
          WHEN activities.aspServiceAcceptedAt IS NOT NULL
            AND activities.aspStartedToBreakdownAt IS NOT NULL
            AND (
              (activityAspDetails.serviceId = 2 AND activities.aspReachedToBreakdownAt IS NULL)
              OR 
              (activityAspDetails.serviceId = 1 AND activities.aspReachedToDropAt IS NULL)
            )
            AND activities.aspServiceCanceledAt IS NULL
            AND caseDetails.statusId IN (1,2)
          THEN 1 
          ELSE 0
        END
      ) as inProgress,
      SUM(
        CASE 
          WHEN activities.aspServiceAcceptedAt IS NOT NULL 
            AND activities.aspStartedToBreakdownAt IS NOT NULL
            AND (
              (activityAspDetails.serviceId = 2 AND activities.aspReachedToBreakdownAt IS NOT NULL)
              OR 
              (activityAspDetails.serviceId = 1 AND activities.aspReachedToDropAt IS NOT NULL)
            )
            AND activities.aspServiceCanceledAt IS NULL
            AND caseDetails.statusId IN (1,2,4)
          THEN 1 
          ELSE 0 
        END
      ) as successful,
      SUM(
        CASE 
          WHEN activities.aspServiceAcceptedAt IS NOT NULL 
            AND activities.aspServiceCanceledAt IS NOT NULL
          THEN 1 
          ELSE 0 
        END
      ) as cancelled
    FROM \`rsa-crm-case-management\`.activityAspDetails
    LEFT JOIN \`rsa-crm-case-management\`.activities ON activities.id = activityAspDetails.activityId
    LEFT JOIN \`rsa-crm-case-management\`.caseDetails ON caseDetails.id = activities.caseDetailId
    LEFT JOIN \`rsa-crm-case-management\`.caseInformations ON caseInformations.caseDetailId = caseDetails.id
    LEFT JOIN \`rsa-crm-master\`.asps ON asps.id = activityAspDetails.aspId
    LEFT JOIN \`rsa-crm-master\`.cities as breakdownArea ON breakdownArea.id = caseInformations.breakdownAreaId
    WHERE activityAspDetails.subServiceId != 1
      AND caseDetails.typeId = 31
      ${additionalWhereClause}
    GROUP BY activityAspDetails.subServiceId
  `;

  const queryResults: any[] = await sequelize.query(optimizedQuery, {
    type: QueryTypes.SELECT,
    replacements: baseQueryParams,
  });

  // Create a map of subServiceId to aggregated data for quick lookup
  const subServiceDataMap: any = {};
  queryResults.forEach((row: any) => {
    subServiceDataMap[row.subServiceId] = {
      cancelled: parseInt(row.cancelled) || 0,
      successful: parseInt(row.successful) || 0,
      inProgress: parseInt(row.inProgress) || 0,
      assigned: parseInt(row.assigned) || 0,
      open: parseInt(row.open) || 0,
    };
  });

  // Map sub-services to results, using data from the optimized query
  const results = subServices.map((subService: any) => {
    const row = subServiceDataMap[subService.subServiceId] || {};
    return {
      service: subService.serviceName || "",
      subService: subService.subServiceName || "",
      cancelled: row.cancelled || 0,
      successful: row.successful || 0,
      inProgress: row.inProgress || 0,
      assigned: row.assigned || 0,
      open: row.open || 0,
    };
  });

  return results;
}

export default serviceSummaryReportController;
