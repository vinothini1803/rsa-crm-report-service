import { Request, Response } from "express";
import { QueryTypes } from "sequelize";
import { sequelize, masterSequelize } from "../database/connection";
import Utils from "../lib/utils";
import * as ExcelJS from "exceljs";

export namespace ownPatrolContributionReportController {
  /**
   * Get filter details for the report
   */
  export async function getFilterDetails(req: Request, res: Response) {
    try {
      const [
        states,
        locationCategories,
        rms,
        zms,
      ] = await Promise.all([
        masterSequelize.query(
          `SELECT id, name FROM \`rsa-crm-master\`.states WHERE deletedAt IS NULL ORDER BY name ASC`,
          { type: QueryTypes.SELECT }
        ),
        masterSequelize.query(
          `SELECT id, name FROM \`rsa-crm-master\`.configs WHERE typeId = 55 ORDER BY name ASC`,
          { type: QueryTypes.SELECT }
        ),
        masterSequelize.query(
          `SELECT id, name FROM \`rsa-crm-user\`.users WHERE roleId = 6 AND deletedAt IS NULL ORDER BY name ASC`,
          { type: QueryTypes.SELECT }
        ),
        masterSequelize.query(
          `SELECT id, name FROM \`rsa-crm-user\`.users WHERE roleId = 11 AND deletedAt IS NULL ORDER BY name ASC`,
          { type: QueryTypes.SELECT }
        ),
      ]);

      return res.status(200).json({
        success: true,
        data: {
          states: states || [],
          locationCategories: locationCategories || [],
          rms: rms || [],
          zms: zms || [],
        },
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }

  /**
   * Helper function to fetch and transform report data
   * @param startDate - Start date for the report (case created date)
   * @param endDate - End date for the report (case created date)
   * @param filters - Optional filters (locationCategoryIds, stateIds, rmIds, zmIds)
   * @returns Object containing result array and grandTotals
   */
  async function fetchAndTransformReportData(
    startDate: string,
    endDate: string,
    filters?: {
      locationCategoryIds?: number[];
      stateIds?: number[];
      rmIds?: number[];
      zmIds?: number[];
    }
  ): Promise<{ result: any[]; grandTotals: any }> {
    try {

      // Calculate date range days for productivity calculation
      const start = new Date(startDate);
      const end = new Date(endDate);
      const dateRangeDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;

      // Build filter conditions
      let filterConditions = "WHERE nearestCities.deletedAt IS NULL";
      const filterParams: any = {};

      if (filters?.locationCategoryIds && filters.locationCategoryIds.length > 0) {
        filterConditions += " AND nearestCities.locationCategoryId IN (:locationCategoryIds)";
        filterParams.locationCategoryIds = filters.locationCategoryIds;
      }

      if (filters?.stateIds && filters.stateIds.length > 0) {
        filterConditions += " AND nearestCities.stateId IN (:stateIds)";
        filterParams.stateIds = filters.stateIds;
      }

      // First, get all nearest cities from master database with state
      const nearestCitiesQuery = `
      SELECT 
        nearestCities.id,
        nearestCities.name,
        COALESCE(locationCategory.name, '') as locationCategory,
        COALESCE(state.name, '') as stateName,
        nearestCities.stateId
      FROM \`rsa-crm-master\`.nearestCities
      LEFT JOIN \`rsa-crm-master\`.configs as locationCategory ON locationCategory.id = nearestCities.locationCategoryId
      LEFT JOIN \`rsa-crm-master\`.states as state ON state.id = nearestCities.stateId
      ${filterConditions}
      ORDER BY nearestCities.name ASC
    `;


      const nearestCitiesStart = Date.now();
      const nearestCities: any[] = await masterSequelize.query(
        nearestCitiesQuery,
        {
          type: QueryTypes.SELECT,
          replacements: filterParams,
        }
      );


      // Extract nearestCityIds for optimized RM/ZM query
      const nearestCityIds = nearestCities.map((city: any) => city.id);

      // Get ROS vehicle types from environment variable
      const rosVehicleTypesEnv = process.env.ROS_VEHICLE_TYPE as string;
      const rosVehicleTypes = rosVehicleTypesEnv
        .split(',')
        .map((type: string) => type.trim())
        .filter((type: string) => type.length > 0);

      // Build SQL-safe vehicle type list (escape single quotes for SQL)
      const rosVehicleTypesSql = rosVehicleTypes
        .map((type: string) => `'${type.replace(/'/g, "''")}'`)
        .join(', ');

      // Get vehicle counts for each nearest city
      // ROS = vehicle types from ROS_VEHICLE_TYPE env variable, Towing = all others
      const vehicleCountQuery = `
      SELECT 
        cities.nearestCityId as cityId,
        COUNT(CASE WHEN vehicleTypes.name IN (${rosVehicleTypesSql}) THEN 1 END) as rosCount,
        COUNT(CASE WHEN vehicleTypes.name NOT IN (${rosVehicleTypesSql}) OR vehicleTypes.name IS NULL THEN 1 END) as towingCount
      FROM \`rsa-crm-master\`.ownPatrolVehicles
      LEFT JOIN \`rsa-crm-master\`.asps ON asps.id = ownPatrolVehicles.aspId
      LEFT JOIN \`rsa-crm-master\`.cities ON cities.id = asps.cityId
      LEFT JOIN \`rsa-crm-master\`.vehicleTypes ON vehicleTypes.id = ownPatrolVehicles.vehicleTypeId
      WHERE ownPatrolVehicles.deletedAt IS NULL
        AND asps.deletedAt IS NULL
        AND asps.isOwnPatrol = 1
        AND cities.nearestCityId IS NOT NULL
      GROUP BY cities.nearestCityId
    `;

      const vehicleCountStart = Date.now();
      const vehicleCounts: any[] = await masterSequelize.query(
        vehicleCountQuery,
        {
          type: QueryTypes.SELECT,
        }
      );

      // Create vehicle count map
      const vehicleCountMap: any = {};
      vehicleCounts.forEach((vc: any) => {
        vehicleCountMap[vc.cityId] = {
          ros: parseInt(vc.rosCount) || 0,
          towing: parseInt(vc.towingCount) || 0,
          total: (parseInt(vc.rosCount) || 0) + (parseInt(vc.towingCount) || 0),
        };
      });

      // Get RM and ZM information for each nearest city
      // Only fetch city master RM (cities.rmId), ZM comes from RM's serviceZmId
      // Optimized: Filter by nearestCityIds upfront to avoid scanning all 200k cities
      const rmZmQuery = `
      SELECT 
        cities.nearestCityId as cityId,
        GROUP_CONCAT(DISTINCT rmUser.name ORDER BY rmUser.name SEPARATOR ' / ') as rmNames,
        GROUP_CONCAT(DISTINCT zmUser.name ORDER BY zmUser.name SEPARATOR ' / ') as zmNames
      FROM \`rsa-crm-master\`.cities
      INNER JOIN \`rsa-crm-user\`.users as rmUser ON (
        rmUser.id = cities.rmId
        AND rmUser.roleId = 6
        AND rmUser.deletedAt IS NULL
      )
      LEFT JOIN \`rsa-crm-user\`.users as zmUser ON (
        zmUser.id = rmUser.serviceZmId
        AND zmUser.roleId = 11
        AND zmUser.deletedAt IS NULL
      )
      WHERE cities.nearestCityId IS NOT NULL
        AND cities.nearestCityId IN (:nearestCityIds)
        AND cities.rmId IS NOT NULL
      GROUP BY cities.nearestCityId
    `;

      const rmZmStart = Date.now();
      const rmZmData: any[] = await masterSequelize.query(
        rmZmQuery,
        {
          type: QueryTypes.SELECT,
          replacements: { nearestCityIds: nearestCityIds.length > 0 ? nearestCityIds : [0] },
        }
      );

      // Apply RM/ZM filters if provided
      let filteredCityIds: number[] | null = null;
      if (filters?.rmIds && filters.rmIds.length > 0) {

        const rmFilterStart = Date.now();
        const rmFilteredCities = await masterSequelize.query(
          `
        SELECT DISTINCT cities.nearestCityId as cityId
        FROM \`rsa-crm-master\`.cities
        WHERE cities.rmId IN (:rmIds)
          AND cities.nearestCityId IS NOT NULL
        `,
          {
            type: QueryTypes.SELECT,
            replacements: { rmIds: filters.rmIds },
          }
        );
        filteredCityIds = rmFilteredCities.map((c: any) => c.cityId);
      }

      if (filters?.zmIds && filters.zmIds.length > 0) {

        const zmFilterStart = Date.now();
        const zmFilteredCities = await masterSequelize.query(
          `
        SELECT DISTINCT cities.nearestCityId as cityId
        FROM \`rsa-crm-master\`.cities
        INNER JOIN \`rsa-crm-user\`.users as rmUser ON (
          rmUser.id = cities.rmId
          AND rmUser.roleId = 6
          AND rmUser.deletedAt IS NULL
        )
        WHERE rmUser.serviceZmId IN (:zmIds)
          AND cities.nearestCityId IS NOT NULL
        `,
          {
            type: QueryTypes.SELECT,
            replacements: { zmIds: filters.zmIds },
          }
        );
        const zmCityIds = zmFilteredCities.map((c: any) => c.cityId);
        if (filteredCityIds) {
          filteredCityIds = filteredCityIds.filter((id) => zmCityIds.includes(id));
        } else {
          filteredCityIds = zmCityIds;
        }

      }

      // Create RM/ZM map
      const rmZmMap: any = {};
      rmZmData.forEach((rmzm: any) => {
        if (!filteredCityIds || filteredCityIds.includes(rmzm.cityId)) {
          rmZmMap[rmzm.cityId] = {
            rmNames: rmzm.rmNames || "",
            zmNames: rmzm.zmNames || "",
          };
        }
      });

      // Initialize result array with all cities
      const cityDataMap: any = {};

      // Initialize all cities with zero values
      nearestCities.forEach((city: any) => {
        if (filteredCityIds && !filteredCityIds.includes(city.id)) {
          return; // Skip if filtered out
        }

        const vehicleCount = vehicleCountMap[city.id] || { ros: 0, towing: 0, total: 0 };
        const rmZm = rmZmMap[city.id] || { rmNames: "", zmNames: "" };

        cityDataMap[city.id] = {
          city: city.name || "NA",
          state: city.stateName || "",
          locationCategory: city.locationCategory || "",
          vehicleCount: {
            ros: vehicleCount.ros,
            towing: vehicleCount.towing,
            total: vehicleCount.total,
          },
          ownPatrol: { ros: 0, tow: 0, total: 0 },
          asp: { ros: 0, tow: 0, total: 0 },
          totalCases: { ros: 0, tow: 0, total: 0 },
          cocoShare: { ros: 0, tow: 0, overall: 0 },
          productivityActual: { ros: 0, tow: 0, overall: 0 },
          rmNames: rmZm.rmNames,
          zmNames: rmZm.zmNames,
          grandTotal: 0,
          contribution: 0,
        };
      });

      // Optimized single query to get all city data at once
      // Remove "Others" - merge into ROS
      // Using INNER JOINs where possible for better performance
      const optimizedQuery = `
      SELECT 
        breakdownArea.nearestCityId as cityId,
        CASE WHEN asps.isOwnPatrol = 1 THEN 'Own Patrol' ELSE 'ASP' END as servicedBy,
        CASE 
          WHEN activityAspDetails.serviceId = 2 THEN 'ROS'
          WHEN activityAspDetails.serviceId = 1 THEN 'TOW'
          WHEN activityAspDetails.subServiceId = 24 THEN 'ROS'
          ELSE 'Other'
        END as serviceType,
        COUNT(*) as count
      FROM \`rsa-crm-case-management\`.activities
      INNER JOIN \`rsa-crm-case-management\`.caseDetails ON caseDetails.id = activities.caseDetailId
      INNER JOIN \`rsa-crm-case-management\`.caseInformations ON caseInformations.caseDetailId = caseDetails.id
      INNER JOIN \`rsa-crm-case-management\`.activityAspDetails ON activityAspDetails.activityId = activities.id
      LEFT JOIN \`rsa-crm-master\`.asps ON asps.id = activityAspDetails.aspId
      LEFT JOIN \`rsa-crm-master\`.cities as breakdownArea ON breakdownArea.id = caseInformations.breakdownAreaId
      WHERE 
        breakdownArea.nearestCityId IS NOT NULL
        AND caseDetails.statusId != 3
        AND activities.activityStatusId != 8
        AND (activities.activityStatusId != 4 OR activities.financeStatusId IN (1, 2))
        AND caseDetails.createdAt >= :startDate
        AND caseDetails.createdAt < DATE_ADD(:endDate, INTERVAL 1 DAY)
        AND activities.deletedAt IS NULL
        AND activityAspDetails.aspId IS NOT NULL
        AND (
          activityAspDetails.serviceId = 2 
          OR activityAspDetails.serviceId = 1 
          OR activityAspDetails.subServiceId = 24
        )
      GROUP BY breakdownArea.nearestCityId, servicedBy, serviceType
    `;

      const optimizedQueryStart = Date.now();
      const rawData: any[] = await sequelize.query(optimizedQuery, {
        type: QueryTypes.SELECT,
        replacements: {
          startDate: `${startDate} 00:00:00`,
          endDate: `${endDate} 23:59:59`
        },
      });

      // Process all data at once - merge Others into ROS
      rawData.forEach((row: any) => {
        const cityId = row.cityId;
        if (!cityDataMap[cityId]) return; // Skip if city not in our map

        const servicedBy = row.servicedBy;
        const serviceType = row.serviceType;
        const count = parseInt(row.count);

        if (servicedBy === "Own Patrol") {
          if (serviceType === "ROS" || serviceType === "Other") {
            cityDataMap[cityId].ownPatrol.ros += count;
          } else if (serviceType === "TOW") {
            cityDataMap[cityId].ownPatrol.tow += count;
          }
          cityDataMap[cityId].ownPatrol.total += count;
        } else {
          if (serviceType === "ROS" || serviceType === "Other") {
            cityDataMap[cityId].asp.ros += count;
          } else if (serviceType === "TOW") {
            cityDataMap[cityId].asp.tow += count;
          }
          cityDataMap[cityId].asp.total += count;
        }
      });

      // Calculate Total Cases, COCO Share, Productivity Actual, and other metrics
      const result = Object.values(cityDataMap)
        .map((cityData: any) => {
          // Total Cases = Own Patrol + ASP
          cityData.totalCases.ros = cityData.ownPatrol.ros + cityData.asp.ros;
          cityData.totalCases.tow = cityData.ownPatrol.tow + cityData.asp.tow;
          cityData.totalCases.total = cityData.ownPatrol.total + cityData.asp.total;

          // COCO Share percentages
          cityData.cocoShare.ros =
            cityData.totalCases.ros > 0
              ? (cityData.ownPatrol.ros / cityData.totalCases.ros) * 100
              : 0;
          cityData.cocoShare.tow =
            cityData.totalCases.tow > 0
              ? (cityData.ownPatrol.tow / cityData.totalCases.tow) * 100
              : 0;
          cityData.cocoShare.overall =
            cityData.totalCases.total > 0
              ? (cityData.ownPatrol.total / cityData.totalCases.total) * 100
              : 0;

          // Productivity Actual
          const vehicleCount = cityData.vehicleCount;
          const rosProd = (Number(vehicleCount?.ros || 0) > 0 && dateRangeDays > 0)
            ? Number(cityData.ownPatrol?.ros || 0) / (Number(vehicleCount.ros) * dateRangeDays)
            : 0;
          cityData.productivityActual.ros = isNaN(rosProd) || !isFinite(rosProd) ? 0 : rosProd;

          const towProd = (Number(vehicleCount?.towing || 0) > 0 && dateRangeDays > 0)
            ? Number(cityData.ownPatrol?.tow || 0) / (Number(vehicleCount.towing) * dateRangeDays)
            : 0;
          cityData.productivityActual.tow = isNaN(towProd) || !isFinite(towProd) ? 0 : towProd;

          const overallProd = (Number(vehicleCount?.total || 0) > 0 && dateRangeDays > 0)
            ? Number(cityData.ownPatrol?.total || 0) / (Number(vehicleCount.total) * dateRangeDays)
            : 0;
          cityData.productivityActual.overall = isNaN(overallProd) || !isFinite(overallProd) ? 0 : overallProd;

          // Grand Total and Contribution (keeping for backward compatibility)
          cityData.grandTotal = cityData.totalCases.total;
          cityData.contribution =
            cityData.grandTotal > 0
              ? cityData.ownPatrol.total / cityData.grandTotal
              : 0;

          return cityData;
        })
        .sort((a: any, b: any) => b.grandTotal - a.grandTotal);

      // Calculate grand totals for all cities
      const grandTotals: any = {
        vehicleCount: { ros: 0, towing: 0, total: 0 },
        ownPatrol: { ros: 0, tow: 0, total: 0 },
        asp: { ros: 0, tow: 0, total: 0 },
        totalCases: { ros: 0, tow: 0, total: 0 },
        cocoShare: { ros: 0, tow: 0, overall: 0 },
        productivityActual: { ros: 0, tow: 0, overall: 0 },
        grandTotal: 0,
        contribution: 0,
      };

      // Separate vehicle counts: all cities vs cities with actual cases (for productivity calculation)
      const vehicleCountForProductivity = { ros: 0, towing: 0, total: 0 };

      result.forEach((cityData: any) => {
        // Ensure all values are numbers before summing
        const vehicleCountRos = Number(cityData.vehicleCount?.ros || 0);
        const vehicleCountTowing = Number(cityData.vehicleCount?.towing || 0);
        const vehicleCountTotal = Number(cityData.vehicleCount?.total || 0);
        const ownPatrolRos = Number(cityData.ownPatrol?.ros || 0);
        const ownPatrolTow = Number(cityData.ownPatrol?.tow || 0);
        const ownPatrolTotal = Number(cityData.ownPatrol?.total || 0);
        const aspRos = Number(cityData.asp?.ros || 0);
        const aspTow = Number(cityData.asp?.tow || 0);
        const aspTotal = Number(cityData.asp?.total || 0);
        const totalCasesRos = Number(cityData.totalCases?.ros || 0);
        const totalCasesTow = Number(cityData.totalCases?.tow || 0);
        const totalCasesTotal = Number(cityData.totalCases?.total || 0);

        // Sum all vehicle counts (for display purposes)
        grandTotals.vehicleCount.ros += vehicleCountRos;
        grandTotals.vehicleCount.towing += vehicleCountTowing;
        grandTotals.vehicleCount.total += vehicleCountTotal;

        grandTotals.ownPatrol.ros += ownPatrolRos;
        grandTotals.ownPatrol.tow += ownPatrolTow;
        grandTotals.ownPatrol.total += ownPatrolTotal;
        grandTotals.asp.ros += aspRos;
        grandTotals.asp.tow += aspTow;
        grandTotals.asp.total += aspTotal;
        grandTotals.totalCases.ros += totalCasesRos;
        grandTotals.totalCases.tow += totalCasesTow;
        grandTotals.totalCases.total += totalCasesTotal;

        // For productivity calculation, only include vehicle counts from cities with actual cases
        // This prevents diluting the productivity with cities that have vehicles but no cases
        if (totalCasesRos > 0) {
          vehicleCountForProductivity.ros += vehicleCountRos;
        }
        if (totalCasesTow > 0) {
          vehicleCountForProductivity.towing += vehicleCountTowing;
        }
        if (totalCasesTotal > 0) {
          vehicleCountForProductivity.total += vehicleCountTotal;
        }
      });

      // Calculate grand totals for COCO Share and Productivity
      grandTotals.cocoShare.ros =
        grandTotals.totalCases.ros > 0
          ? (grandTotals.ownPatrol.ros / grandTotals.totalCases.ros) * 100
          : 0;
      grandTotals.cocoShare.tow =
        grandTotals.totalCases.tow > 0
          ? (grandTotals.ownPatrol.tow / grandTotals.totalCases.tow) * 100
          : 0;
      grandTotals.cocoShare.overall =
        grandTotals.totalCases.total > 0
          ? (grandTotals.ownPatrol.total / grandTotals.totalCases.total) * 100
          : 0;

      // Calculate grand totals for Productivity Actual
      // Use aggregated totals: sum(ownPatrol) / (sum(vehicleCount) * dateRangeDays)
      // This gives the overall productivity across all cities
      // Only include vehicle counts from cities that have actual cases to avoid diluting the productivity
      // For grand totals, we sum all vehicles and all cases, then calculate productivity

      // Ensure dateRangeDays is valid
      const validDateRangeDays = dateRangeDays > 0 ? dateRangeDays : 1;

      // Calculate ROS productivity using vehicle counts only from cities with ROS cases
      if (vehicleCountForProductivity.ros > 0 && grandTotals.ownPatrol.ros > 0) {
        const denominator = vehicleCountForProductivity.ros * validDateRangeDays;
        grandTotals.productivityActual.ros = denominator > 0
          ? grandTotals.ownPatrol.ros / denominator
          : 0;
      } else {
        grandTotals.productivityActual.ros = 0;
      }

      // Calculate Towing productivity using vehicle counts only from cities with Towing cases
      if (vehicleCountForProductivity.towing > 0 && grandTotals.ownPatrol.tow > 0) {
        const denominator = vehicleCountForProductivity.towing * validDateRangeDays;
        grandTotals.productivityActual.tow = denominator > 0
          ? grandTotals.ownPatrol.tow / denominator
          : 0;
      } else {
        grandTotals.productivityActual.tow = 0;
      }

      // Calculate Overall productivity using vehicle counts only from cities with cases
      if (vehicleCountForProductivity.total > 0 && grandTotals.ownPatrol.total > 0) {
        const denominator = vehicleCountForProductivity.total * validDateRangeDays;
        grandTotals.productivityActual.overall = denominator > 0
          ? grandTotals.ownPatrol.total / denominator
          : 0;
      } else {
        grandTotals.productivityActual.overall = 0;
      }

      // Ensure all values are valid numbers
      grandTotals.productivityActual.ros = isNaN(grandTotals.productivityActual.ros) || !isFinite(grandTotals.productivityActual.ros)
        ? 0
        : grandTotals.productivityActual.ros;
      grandTotals.productivityActual.tow = isNaN(grandTotals.productivityActual.tow) || !isFinite(grandTotals.productivityActual.tow)
        ? 0
        : grandTotals.productivityActual.tow;
      grandTotals.productivityActual.overall = isNaN(grandTotals.productivityActual.overall) || !isFinite(grandTotals.productivityActual.overall)
        ? 0
        : grandTotals.productivityActual.overall;

      grandTotals.grandTotal = grandTotals.totalCases.total;
      grandTotals.contribution =
        grandTotals.grandTotal > 0
          ? grandTotals.ownPatrol.total / grandTotals.grandTotal
          : 0;


      return { result, grandTotals };
    } catch (error: any) {
      console.error("fetchAndTransformReportData - Error:", {
        message: error?.message,
        stack: error?.stack,
        name: error?.name,
      });
      throw error;
    }
  }

  export async function getReportData(req: Request, res: Response) {
    try {
      console.log("getReportData - Request received:", {
        startDate: req.body.startDate,
        endDate: req.body.endDate,
        filters: {
          locationCategoryIds: req.body.locationCategoryIds?.length || 0,
          stateIds: req.body.stateIds?.length || 0,
          rmIds: req.body.rmIds?.length || 0,
          zmIds: req.body.zmIds?.length || 0,
        },
      });

      const {
        startDate,
        endDate,
        locationCategoryIds,
        stateIds,
        rmIds,
        zmIds,
      } = req.body;

      if (!startDate || !endDate) {
        return res.status(200).json({
          success: false,
          error: "Start date and end date are required",
        });
      }

      // Build filters object
      const filters: any = {};
      if (locationCategoryIds && Array.isArray(locationCategoryIds) && locationCategoryIds.length > 0) {
        filters.locationCategoryIds = locationCategoryIds;
      }
      if (stateIds && Array.isArray(stateIds) && stateIds.length > 0) {
        filters.stateIds = stateIds;
      }
      if (rmIds && Array.isArray(rmIds) && rmIds.length > 0) {
        filters.rmIds = rmIds;
      }
      if (zmIds && Array.isArray(zmIds) && zmIds.length > 0) {
        filters.zmIds = zmIds;
      }

      console.log("getReportData - Starting data fetch...");
      const startTime = Date.now();

      // Fetch and transform data using shared helper function
      const { result, grandTotals } = await fetchAndTransformReportData(
        startDate,
        endDate,
        Object.keys(filters).length > 0 ? filters : undefined
      );

      const endTime = Date.now();
      console.log(`getReportData - Data fetch completed in ${endTime - startTime}ms, ${result.length} cities found`);

      return res.status(200).json({
        success: true,
        data: {
          cities: result,
          grandTotals: grandTotals,
          startDate: startDate,
          endDate: endDate,
        },
      });
    } catch (error: any) {
      console.error("getReportData - Error:", {
        message: error?.message,
        stack: error?.stack,
        name: error?.name,
      });
      return res.status(500).json({
        success: false,
        error: error?.message || "Internal server error",
      });
    }
  }

  export async function exportReport(req: Request, res: Response) {
    try {
      const {
        startDate,
        endDate,
        locationCategoryIds,
        stateIds,
        rmIds,
        zmIds,
      } = req.body;

      if (!startDate || !endDate) {
        return res.status(200).json({
          success: false,
          error: "Start date and end date are required",
        });
      }

      // Build filters object
      const filters: any = {};
      if (locationCategoryIds && Array.isArray(locationCategoryIds) && locationCategoryIds.length > 0) {
        filters.locationCategoryIds = locationCategoryIds;
      }
      if (stateIds && Array.isArray(stateIds) && stateIds.length > 0) {
        filters.stateIds = stateIds;
      }
      if (rmIds && Array.isArray(rmIds) && rmIds.length > 0) {
        filters.rmIds = rmIds;
      }
      if (zmIds && Array.isArray(zmIds) && zmIds.length > 0) {
        filters.zmIds = zmIds;
      }

      // Reuse shared helper to fetch data
      const { result, grandTotals } = await fetchAndTransformReportData(
        startDate,
        endDate,
        Object.keys(filters).length > 0 ? filters : undefined
      );

      // Helper function to format percentage
      const formatPercentage = (value: number): string => {
        if (!value && value !== 0) return "0%";
        return `${value.toFixed(2)}%`;
      };

      // Helper function to format productivity (truncate to 2 decimals, no rounding)
      const formatProductivity = (value: number): string => {
        if (!value && value !== 0) return "0.00";
        // Truncate to 2 decimal places without rounding
        const truncated = Math.floor(value * 100) / 100;
        return truncated.toFixed(2);
      };

      // Create workbook using ExcelJS
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("Own Patrol Contribution");

      // Define header style (centered, bold)
      const headerStyle = {
        font: { bold: true },
        alignment: { horizontal: "center" as const, vertical: "middle" as const },
      };

      // Create header rows
      // Row 1: Main header row
      worksheet.addRow([
        "City",
        "State",
        "Location Category",
        "Vehicle Count",
        "",
        "",
        "COCO Case",
        "",
        "",
        "ASP Case",
        "",
        "",
        "Total Cases",
        "",
        "",
        "COCO Share",
        "",
        "",
        "Productivity Actual",
        "",
        "",
        "RM Name",
        "ZM Name",
      ]);

      // Row 2: Sub-header row
      worksheet.addRow([
        "",
        "",
        "",
        "ROS",
        "Tow",
        "Total",
        "ROS",
        "Tow",
        "Total",
        "ROS",
        "Tow",
        "Total",
        "ROS",
        "Tow",
        "Total",
        "ROS",
        "Tow",
        "Overall",
        "ROS",
        "Tow",
        "Overall",
        "",
        "",
      ]);

      // Apply header styles and merge cells
      // City (A1:A2)
      worksheet.mergeCells("A1:A2");
      worksheet.getCell("A1").style = headerStyle;

      // State (B1:B2)
      worksheet.mergeCells("B1:B2");
      worksheet.getCell("B1").style = headerStyle;

      // Location Category (C1:C2)
      worksheet.mergeCells("C1:C2");
      worksheet.getCell("C1").style = headerStyle;

      // Vehicle Count (D1:F1)
      worksheet.mergeCells("D1:F1");
      worksheet.getCell("D1").style = headerStyle;

      // Own Patrol (G1:I1)
      worksheet.mergeCells("G1:I1");
      worksheet.getCell("G1").style = headerStyle;

      // ASP (J1:L1)
      worksheet.mergeCells("J1:L1");
      worksheet.getCell("J1").style = headerStyle;

      // Total Cases (M1:O1)
      worksheet.mergeCells("M1:O1");
      worksheet.getCell("M1").style = headerStyle;

      // COCO SHARE (P1:R1)
      worksheet.mergeCells("P1:R1");
      worksheet.getCell("P1").style = headerStyle;

      // Productivity Actual (S1:U1)
      worksheet.mergeCells("S1:U1");
      worksheet.getCell("S1").style = headerStyle;

      // RM Name (V1:V2)
      worksheet.mergeCells("V1:V2");
      worksheet.getCell("V1").style = headerStyle;

      // ZM Name (W1:W2)
      worksheet.mergeCells("W1:W2");
      worksheet.getCell("W1").style = headerStyle;

      // Apply styles to sub-header row (row 2)
      ["D2", "E2", "F2", "G2", "H2", "I2", "J2", "K2", "L2", "M2", "N2", "O2", "P2", "Q2", "R2", "S2", "T2", "U2"].forEach((cellRef) => {
        worksheet.getCell(cellRef).style = headerStyle;
      });

      // Grand Total row (row 3 - immediately after headers)
      const grandTotalRow = worksheet.addRow([
        "Grand Total",
        "",
        "",
        grandTotals.vehicleCount.ros || 0,
        grandTotals.vehicleCount.towing || 0,
        grandTotals.vehicleCount.total || 0,
        grandTotals.ownPatrol.ros || 0,
        grandTotals.ownPatrol.tow || 0,
        grandTotals.ownPatrol.total || 0,
        grandTotals.asp.ros || 0,
        grandTotals.asp.tow || 0,
        grandTotals.asp.total || 0,
        grandTotals.totalCases.ros || 0,
        grandTotals.totalCases.tow || 0,
        grandTotals.totalCases.total || 0,
        formatPercentage(grandTotals.cocoShare.ros || 0),
        formatPercentage(grandTotals.cocoShare.tow || 0),
        formatPercentage(grandTotals.cocoShare.overall || 0),
        formatProductivity(grandTotals.productivityActual.ros || 0),
        formatProductivity(grandTotals.productivityActual.tow || 0),
        formatProductivity(grandTotals.productivityActual.overall || 0),
        "",
        "",
      ]);

      // Style the grand total row
      grandTotalRow.font = { bold: true };
      grandTotalRow.eachCell((cell) => {
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFE0E0E0" },
        };
      });

      // Add data rows
      result.forEach((cityData: any) => {
        worksheet.addRow([
          cityData.city,
          cityData.state,
          cityData.locationCategory || "",
          cityData.vehicleCount.ros || 0,
          cityData.vehicleCount.towing || 0,
          cityData.vehicleCount.total || 0,
          cityData.ownPatrol.ros || 0,
          cityData.ownPatrol.tow || 0,
          cityData.ownPatrol.total || 0,
          cityData.asp.ros || 0,
          cityData.asp.tow || 0,
          cityData.asp.total || 0,
          cityData.totalCases.ros || 0,
          cityData.totalCases.tow || 0,
          cityData.totalCases.total || 0,
          formatPercentage(cityData.cocoShare.ros || 0),
          formatPercentage(cityData.cocoShare.tow || 0),
          formatPercentage(cityData.cocoShare.overall || 0),
          formatProductivity(cityData.productivityActual.ros || 0),
          formatProductivity(cityData.productivityActual.tow || 0),
          formatProductivity(cityData.productivityActual.overall || 0),
          cityData.rmNames || "",
          cityData.zmNames || "",
        ]);
      });

      // Generate buffer
      const buffer = await workbook.xlsx.writeBuffer();

      Utils.setExcelHeaders(res, "xlsx");

      const dateRangeStr = `${startDate}_to_${endDate}`;

      return res.status(200).json({
        success: true,
        message: "Report exported successfully",
        data: {
          buffer: Buffer.from(buffer).toString("base64"),
          excelName: `COCO-Contribution-${dateRangeStr}`,
        },
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }
}

export default ownPatrolContributionReportController;
