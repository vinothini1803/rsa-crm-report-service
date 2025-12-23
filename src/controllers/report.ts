import { Request, Response } from "express";
import {
  ReportColumns,
  ReportQueryBuilderConfigs,
  Reports,
  ReportSyncTables,
} from "../database/models";
import Utils from "../lib/utils";
import { Op, QueryTypes, Sequelize } from "sequelize";
import { sequelize, masterSequelize } from "../database/connection";

export namespace reportController {
  export async function getReportList(req: Request, res: Response) {
    try {
      const payload = req.body;
      const reports = await Reports.findAll({
        attributes: ["id", "name", "displayOrder", "description"],
      });

      if (reports.length === 0) {
        return res.status(200).json({
          success: false,
          error: "Report not found",
        });
      }

      return res.status(200).json({
        success: true,
        data: reports,
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }

  export async function getReportColumns(req: Request, res: Response) {
    try {
      const payload = req.body;
      const v = {
        reportId: "required|numeric",
      };
      const errors = await Utils.validateParams(payload, v);
      if (errors) {
        return res.status(200).json({
          success: false,
          errors: errors,
        });
      }

      const reportColumnDetails: any = await ReportColumns.findAll({
        attributes: ["id", "columnName", "displayName"],
        where: {
          reportId: payload.reportId,
        },
        include: {
          model: ReportQueryBuilderConfigs,
          attributes: ["id", "conditionTypeId", "inputTypeId"],
        },
      });

      if (reportColumnDetails.length === 0) {
        return res.status(200).json({
          success: false,
          error: "Report columns not found",
        });
      }

      const reportColumns = reportColumnDetails.map(
        (reportColumnDetail: any) => ({
          id: reportColumnDetail.id,
          columnName: reportColumnDetail.columnName,
          displayName: reportColumnDetail.displayName,
          queryBuilderConfigs: reportColumnDetail.reportQueryBuilderConfigs,
        })
      );

      const [conditionTypes, inputTypes] = await Promise.all([
        masterSequelize.query(
          `SELECT id, name FROM configs WHERE typeId = 83`,
          { type: QueryTypes.SELECT }
        ),
        masterSequelize.query(
          `SELECT id, name FROM configs WHERE typeId = 84`,
          { type: QueryTypes.SELECT }
        ),
      ]);

      const data = {
        reportColumns,
        conditionTypes,
        inputTypes,
      };

      return res.status(200).json({
        success: true,
        data: data,
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }

  export async function reportExport(req: Request, res: Response) {
    try {
      const payload = req.body;
      const v = {
        authUserRoleId: "required|numeric",
        authUserId: "required|numeric",
        reportId: "required|numeric",
        // reportColumnIds: "required|array",
        operator: "string",
        conditions: "array",
      };

      const errors = await Utils.validateParams(payload, v);
      if (errors) {
        return res.status(200).json({
          success: false,
          errors: errors,
        });
      }

      if (!payload.reportColumnIds || payload.reportColumnIds.length == 0) {
        return res.status(200).json({
          success: false,
          error: "Column selection required to generate the report.",
        });
      }

      const [report, reportColumns]: any = await Promise.all([
        Reports.findOne({
          attributes: ["id", "tableName", "excelName"],
          where: {
            id: payload.reportId,
          },
        }),
        ReportColumns.findAll({
          attributes: ["id", "columnQuery", "displayName", "columnName"],
          where: {
            id: {
              [Op.in]: payload.reportColumnIds,
            },
          },
          order: [
            [
              Sequelize.literal(
                `FIELD(id, ${payload.reportColumnIds.join(",")})`
              ), // Order by the order in reportColumnIds
              "ASC",
            ],
          ],
        }),
      ]);

      if (!report) {
        return res.status(200).json({
          success: false,
          error: "Report not found",
        });
      }

      if (reportColumns.length == 0) {
        return res.status(200).json({
          success: false,
          error: "Report columns not found",
        });
      }

      //Query builder logic
      const commaSeparatedColumnQueries = reportColumns
        .map((reportColumn: any) => {
          return reportColumn.columnQuery;
        })
        .join(",");

      let sqlQuery = `select ${commaSeparatedColumnQueries} from ${report.tableName}`;
      let whereClauses = null;
      if (payload.conditions && payload.conditions.length > 0) {
        whereClauses = payload.conditions
          .map((condition: any) => {
            if (condition.conditionTypeId == 1130) {
              //Equals to
              let returnCondition = "";
              if (condition.inputTypeId == 1141) {
                //Date Picker
                returnCondition = `(date(${condition.columnName}) = "${condition.value}")`;
              } else {
                returnCondition = `(${condition.columnName} = "${condition.value}")`;
              }
              return returnCondition;
            } else if (condition.conditionTypeId == 1131) {
              //Not equals to
              let returnCondition = "";
              if (condition.inputTypeId == 1141) {
                //Date Picker
                returnCondition = `(date(${condition.columnName}) != "${condition.value}")`;
              } else {
                returnCondition = `(${condition.columnName} != "${condition.value}")`;
              }
              return returnCondition;
            } else if (condition.conditionTypeId == 1132) {
              //Less than
              let returnCondition = "";
              if (condition.inputTypeId == 1141) {
                //Date Picker
                returnCondition = `(date(${condition.columnName}) < "${condition.value}")`;
              } else {
                returnCondition = `(${condition.columnName} < "${condition.value}")`;
              }
              return returnCondition;
            } else if (condition.conditionTypeId == 1135) {
              //Less than or equal to
              let returnCondition = "";
              if (condition.inputTypeId == 1141) {
                //Date Picker
                returnCondition = `(date(${condition.columnName}) <= "${condition.value}")`;
              } else {
                returnCondition = `(${condition.columnName} <= "${condition.value}")`;
              }
              return returnCondition;
            } else if (condition.conditionTypeId == 1133) {
              //Greater than
              let returnCondition = "";
              if (condition.inputTypeId == 1141) {
                //Date Picker
                returnCondition = `(date(${condition.columnName}) > "${condition.value}")`;
              } else {
                returnCondition = `(${condition.columnName} > "${condition.value}")`;
              }
              return returnCondition;
            } else if (condition.conditionTypeId == 1136) {
              //Greater than or equal to
              let returnCondition = "";
              if (condition.inputTypeId == 1141) {
                //Date Picker
                returnCondition = `(date(${condition.columnName}) >= "${condition.value}")`;
              } else {
                returnCondition = `(${condition.columnName} >= "${condition.value}")`;
              }
              return returnCondition;
            } else if (condition.conditionTypeId == 1134) {
              //Between
              return `(date(${condition.columnName}) BETWEEN "${condition.fromValue}" AND "${condition.toValue}")`;
            }
          })
          .join(` ${payload.operator} `);

        sqlQuery += ` WHERE (${whereClauses})`;
      }

      // IF AGENT ROLE AND REPORT HAS agentId COLUMN
      const hasAgentIdColumn = reportColumns.some(
        (column: any) => column.columnName === 'agentId'
      );

      if (payload.authUserRoleId == 3 && hasAgentIdColumn) {
        if (whereClauses) {
          sqlQuery += ` AND agentId = ${payload.authUserId}`;
        } else {
          sqlQuery += ` WHERE agentId = ${payload.authUserId}`;
        }
      }

      const sqlResults: any = await sequelize.query(sqlQuery, {
        type: QueryTypes.SELECT,
      });
      if (sqlResults.length == 0) {
        return res.status(200).json({
          success: false,
          error: "No records found",
        });
      }

      const excelHeaders = reportColumns.map((reportColumn: any) => {
        return reportColumn.displayName;
      });

      //Excel buffer generation
      const buffer = Utils.generateXLSXAndXLSExport(
        excelHeaders,
        sqlResults,
        "xlsx",
        "Details"
      );
      Utils.setExcelHeaders(res, "xlsx");

      return res.status(200).json({
        success: true,
        message: "Report generated successfully",
        data: {
          buffer: buffer,
          excelName: report.excelName,
        },
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }

  // export async function aspRejectionReportSync(req: Request, res: Response) {
  //   try {
  //     const reportSyncTableDetails = await ReportSyncTables.findAll({
  //       attributes: ["id", "entityId"],
  //       where: {
  //         tableName: "aspRejectionReportDetails",
  //       },
  //       group: ["entityId"],
  //     });
  //     if (reportSyncTableDetails.length == 0) {
  //       return res.status(200).json({
  //         success: false,
  //         error: "No records found",
  //       });
  //     }

  //     const commaSeparatedActivityIds = reportSyncTableDetails
  //       .map((reportSyncTableDetail: any) => {
  //         return reportSyncTableDetail.entityId;
  //       })
  //       .join(",");

  //     const activityAspDetails: any = await caseSequelize.query(
  //       `SELECT
  //         activityAspDetails.id,
  //         activities.id as activityId,
  //         caseDetails.caseNumber,
  //         DATE_FORMAT(caseDetails.createdAt, '%Y-%m-%d %H:%i:%s') as caseCreatedAt,
  //         caseDetails.clientId,
  //         caseInformations.customerCurrentContactName,
  //         caseInformations.customerCurrentMobileNumber,
  //         caseInformations.voiceOfCustomer,
  //         caseInformations.breakdownLocation,
  //         caseInformations.breakdownAreaId,
  //         activityAspDetails.subServiceId,
  //         activityAspDetails.aspId,
  //         activityAspDetails.rejectReasonId
  //       FROM activityAspDetails
  //         join activities on activities.id = activityAspDetails.activityId
  //         join caseDetails on caseDetails.id = activities.caseDetailId
  //         join caseInformations on caseInformations.caseDetailId = caseDetails.id
  //       WHERE activityAspDetails.activityId in (${commaSeparatedActivityIds})`,
  //       { type: QueryTypes.SELECT }
  //     );

  //     if (activityAspDetails.length == 0) {
  //       return res.status(200).json({
  //         success: false,
  //         error: "No records found",
  //       });
  //     }

  //     let uniqueClientIds: any = [];
  //     let uniqueBreakdownAreaIds: any = [];
  //     let uniqueSubServiceIds: any = [];
  //     let uniqueAspIds: any = [];
  //     let uniqueRejectReasonIds: any = [];
  //     for (const activityAspDetail of activityAspDetails) {
  //       if (
  //         activityAspDetail.clientId &&
  //         !uniqueClientIds.includes(activityAspDetail.clientId)
  //       ) {
  //         uniqueClientIds.push(activityAspDetail.clientId);
  //       }

  //       if (
  //         activityAspDetail.breakdownAreaId &&
  //         !uniqueBreakdownAreaIds.includes(activityAspDetail.breakdownAreaId)
  //       ) {
  //         uniqueBreakdownAreaIds.push(activityAspDetail.breakdownAreaId);
  //       }

  //       if (
  //         activityAspDetail.subServiceId &&
  //         !uniqueSubServiceIds.includes(activityAspDetail.subServiceId)
  //       ) {
  //         uniqueSubServiceIds.push(activityAspDetail.subServiceId);
  //       }

  //       if (
  //         activityAspDetail.aspId &&
  //         !uniqueAspIds.includes(activityAspDetail.aspId)
  //       ) {
  //         uniqueAspIds.push(activityAspDetail.aspId);
  //       }

  //       if (
  //         activityAspDetail.rejectReasonId &&
  //         !uniqueRejectReasonIds.includes(activityAspDetail.rejectReasonId)
  //       ) {
  //         uniqueRejectReasonIds.push(activityAspDetail.rejectReasonId);
  //       }
  //     }

  //     const [
  //       clientMasterDetails,
  //       breakdownAreaMasterDetails,
  //       subServiceMasterDetails,
  //       aspMasterDetails,
  //       rejectedReasonMasterDetails,
  //     ]: any = await Promise.all([
  //       uniqueClientIds.length > 0
  //         ? masterSequelize.query(
  //             `SELECT
  //               id,
  //               name
  //             FROM clients
  //             WHERE id in (${uniqueClientIds.join(",")})`,
  //             { type: QueryTypes.SELECT }
  //           )
  //         : [],
  //       uniqueBreakdownAreaIds.length > 0
  //         ? masterSequelize.query(
  //             `SELECT
  //               cities.id,
  //               cities.name,
  //               cities.pincode,
  //               cities.rmId,
  //               states.name as stateName,
  //               nearestCities.name as nearestCityName,
  //               configs.name as locationTypeName
  //             FROM cities
  //               left join states on states.id = cities.stateId
  //               left join nearestCities on nearestCities.id = cities.nearestCityId
  //               left join configs on configs.id = cities.locationTypeId
  //             WHERE cities.id in (${uniqueBreakdownAreaIds.join(",")})`,
  //             { type: QueryTypes.SELECT }
  //           )
  //         : [],
  //       uniqueSubServiceIds.length > 0
  //         ? masterSequelize.query(
  //             `SELECT
  //               subServices.id,
  //               subServices.name as subServiceName,
  //               services.name as serviceName
  //             FROM subServices
  //               join services on services.id = subServices.serviceId
  //             WHERE subServices.id in (${uniqueSubServiceIds.join(",")})`,
  //             { type: QueryTypes.SELECT }
  //           )
  //         : [],
  //       uniqueAspIds.length > 0
  //         ? masterSequelize.query(
  //             `SELECT
  //               id,
  //               code,
  //               name
  //             FROM asps
  //             WHERE id in (${uniqueAspIds.join(",")})`,
  //             { type: QueryTypes.SELECT }
  //           )
  //         : [],
  //       uniqueRejectReasonIds.length > 0
  //         ? masterSequelize.query(
  //             `SELECT
  //               id,
  //               name
  //             FROM aspActivityRejectReasons
  //             WHERE id in (${uniqueRejectReasonIds.join(",")})`,
  //             { type: QueryTypes.SELECT }
  //           )
  //         : [],
  //     ]);

  //     let userMasterDetails: any = [];
  //     if (breakdownAreaMasterDetails.length > 0) {
  //       const uniqueBreakdownAreaRmIds = [
  //         ...new Set(
  //           breakdownAreaMasterDetails
  //             .map(
  //               (breakdownAreaMasterDetail: any) =>
  //                 breakdownAreaMasterDetail.rmId
  //             )
  //             .filter((rmId: number) => rmId !== null)
  //         ),
  //       ];

  //       if (uniqueBreakdownAreaRmIds.length > 0) {
  //         userMasterDetails = await userSequelize.query(
  //           `SELECT
  //             id,
  //             name
  //           FROM users
  //           WHERE id in (${uniqueBreakdownAreaRmIds.join(",")})`,
  //           { type: QueryTypes.SELECT }
  //         );
  //       }
  //     }

  //     let processedActivityIds = [];
  //     for (const activityAspDetail of activityAspDetails) {
  //       const transaction = await sequelize.transaction();
  //       try {
  //         const commonDetails: any = {};
  //         commonDetails.breakdownLocation = activityAspDetail.breakdownLocation;
  //         commonDetails.area = null;
  //         commonDetails.state = null;
  //         commonDetails.zipCode = null;
  //         commonDetails.locationType = null;
  //         commonDetails.nearestCity = null;
  //         commonDetails.rmName = null;
  //         if (activityAspDetail.breakdownAreaId) {
  //           let breakdownAreaData = breakdownAreaMasterDetails.find(
  //             (breakdownAreaMasterDetail: any) =>
  //               breakdownAreaMasterDetail.id ==
  //               activityAspDetail.breakdownAreaId
  //           );

  //           if (breakdownAreaData) {
  //             commonDetails.area = breakdownAreaData.name;
  //           }

  //           if (breakdownAreaData && breakdownAreaData.stateName) {
  //             commonDetails.state = breakdownAreaData.stateName;
  //           }

  //           if (breakdownAreaData && breakdownAreaData.pincode) {
  //             commonDetails.zipCode = breakdownAreaData.pincode;
  //           }

  //           if (breakdownAreaData && breakdownAreaData.locationTypeName) {
  //             commonDetails.locationType = breakdownAreaData.locationTypeName;
  //           }

  //           if (breakdownAreaData && breakdownAreaData.nearestCityName) {
  //             commonDetails.nearestCity = breakdownAreaData.nearestCityName;
  //           }

  //           if (breakdownAreaData && breakdownAreaData.rmId) {
  //             const rmData = userMasterDetails.find(
  //               (userMasterDetail: any) =>
  //                 userMasterDetail.id == breakdownAreaData.rmId
  //             );

  //             if (rmData) {
  //               commonDetails.rmName = rmData.name;
  //             }
  //           }
  //         }

  //         const recordExists = await AspRejectionReportDetails.findOne({
  //           attributes: ["id"],
  //           where: {
  //             activityId: activityAspDetail.activityId,
  //           },
  //         });

  //         if (recordExists) {
  //           await AspRejectionReportDetails.update(commonDetails, {
  //             where: {
  //               activityId: activityAspDetail.activityId,
  //             },
  //             transaction,
  //           });
  //         } else {
  //           let accountName = null;
  //           if (activityAspDetail.clientId) {
  //             let clientData = clientMasterDetails.find(
  //               (clientMasterDetail: any) =>
  //                 clientMasterDetail.id == activityAspDetail.clientId
  //             );
  //             if (clientData) {
  //               accountName = clientData.name;
  //             }
  //           }

  //           let serviceName = null;
  //           let subServiceName = null;
  //           if (activityAspDetail.subServiceId) {
  //             const subServiceData = subServiceMasterDetails.find(
  //               (subServiceMasterDetail: any) =>
  //                 subServiceMasterDetail.id == activityAspDetail.subServiceId
  //             );

  //             if (subServiceData && subServiceData.serviceName) {
  //               serviceName = subServiceData.serviceName;
  //             }

  //             if (subServiceData && subServiceData.subServiceName) {
  //               subServiceName = subServiceData.subServiceName;
  //             }
  //           }

  //           let aspCode = null;
  //           let aspContactName = null;
  //           if (activityAspDetail.aspId) {
  //             let aspData = aspMasterDetails.find(
  //               (aspMasterDetail: any) =>
  //                 aspMasterDetail.id == activityAspDetail.aspId
  //             );
  //             if (aspData && aspData.code) {
  //               aspCode = aspData.code;
  //             }

  //             if (aspData && aspData.name) {
  //               aspContactName = aspData.name;
  //             }
  //           }

  //           let rejectedReason = null;
  //           if (activityAspDetail.rejectReasonId) {
  //             let rejectReasonData = rejectedReasonMasterDetails.find(
  //               (rejectedReasonMasterDetail: any) =>
  //                 rejectedReasonMasterDetail.id ==
  //                 activityAspDetail.rejectReasonId
  //             );
  //             if (rejectReasonData && rejectReasonData.name) {
  //               rejectedReason = rejectReasonData.name;
  //             }
  //           }

  //           const createRecords = {
  //             activityId: activityAspDetail.activityId,
  //             caseId: activityAspDetail.caseNumber,
  //             createdDate: activityAspDetail.caseCreatedAt,
  //             accountName: accountName,
  //             currentContactName: activityAspDetail.customerCurrentContactName,
  //             currentContactNumber:
  //               activityAspDetail.customerCurrentMobileNumber,
  //             voiceOfCustomer: activityAspDetail.voiceOfCustomer,
  //             service: serviceName,
  //             subService: subServiceName,
  //             aspCode: aspCode,
  //             aspContactName: aspContactName,
  //             rejectedReason: rejectedReason,
  //             ...commonDetails,
  //           };

  //           await AspRejectionReportDetails.create(createRecords, {
  //             transaction,
  //           });
  //         }

  //         processedActivityIds.push(activityAspDetail.activityId);
  //         await transaction.commit();
  //       } catch (error: any) {
  //         await transaction.rollback();
  //         continue;
  //       }
  //     }

  //     //Removing synced table data
  //     await ReportSyncTables.destroy({
  //       where: {
  //         tableName: "aspRejectionReportDetails",
  //         entityId: {
  //           [Op.in]: processedActivityIds,
  //         },
  //       },
  //     });

  //     return res.status(200).json({
  //       success: true,
  //       data: "Sync processed successfully",
  //     });
  //   } catch (error: any) {
  //     return res.status(500).json({
  //       success: false,
  //       error: error?.message,
  //     });
  //   }
  // }

  // export async function autoAllocatedAspReportSync(
  //   req: Request,
  //   res: Response
  // ) {
  //   try {
  //     const reportSyncTableDetails = await ReportSyncTables.findAll({
  //       attributes: ["id", "entityId"],
  //       where: {
  //         tableName: "autoAllocatedAspReportDetails",
  //       },
  //       group: ["entityId"],
  //     });
  //     if (reportSyncTableDetails.length == 0) {
  //       return res.status(200).json({
  //         success: false,
  //         error: "No records found",
  //       });
  //     }

  //     const commaSeparatedActivityIds = reportSyncTableDetails
  //       .map((reportSyncTableDetail: any) => {
  //         return reportSyncTableDetail.entityId;
  //       })
  //       .join(",");

  //     const activityAspDetails: any = await caseSequelize.query(
  //       `SELECT
  //         activityAspDetails.id,
  //         activities.id as activityId,
  //         caseDetails.caseNumber,
  //         activityAspDetails.aspVehicleRegistrationNumber,
  //         caseDetails.clientId,
  //         caseDetails.callCenterId,
  //         activityAspDetails.subServiceId,
  //         caseInformations.breakdownLocation,
  //         caseInformations.breakdownAreaId,
  //         activityAspDetails.aspId,
  //         activities.activityStatusId,
  //         caseDetails.statusId as caseStatusId,
  //         activities.aspServiceAcceptedAt
  //       FROM activityAspDetails
  //         join activities on activities.id = activityAspDetails.activityId
  //         join caseDetails on caseDetails.id = activities.caseDetailId
  //         join caseInformations on caseInformations.caseDetailId = caseDetails.id
  //       WHERE activityAspDetails.activityId in (${commaSeparatedActivityIds})`,
  //       { type: QueryTypes.SELECT }
  //     );

  //     if (activityAspDetails.length == 0) {
  //       return res.status(200).json({
  //         success: false,
  //         error: "No records found",
  //       });
  //     }

  //     const uniqueClientIds: any = [];
  //     const uniqueBreakdownAreaIds: any = [];
  //     const uniqueSubServiceIds: any = [];
  //     const uniqueAspIds: any = [];
  //     const uniqueCallCenterIds: any = [];
  //     const uniqueActivityStatusIds: any = [];
  //     const uniqueCaseStatusIds: any = [];
  //     for (const activityAspDetail of activityAspDetails) {
  //       if (
  //         activityAspDetail.clientId &&
  //         !uniqueClientIds.includes(activityAspDetail.clientId)
  //       ) {
  //         uniqueClientIds.push(activityAspDetail.clientId);
  //       }

  //       if (
  //         activityAspDetail.breakdownAreaId &&
  //         !uniqueBreakdownAreaIds.includes(activityAspDetail.breakdownAreaId)
  //       ) {
  //         uniqueBreakdownAreaIds.push(activityAspDetail.breakdownAreaId);
  //       }

  //       if (
  //         activityAspDetail.subServiceId &&
  //         !uniqueSubServiceIds.includes(activityAspDetail.subServiceId)
  //       ) {
  //         uniqueSubServiceIds.push(activityAspDetail.subServiceId);
  //       }

  //       if (
  //         activityAspDetail.aspId &&
  //         !uniqueAspIds.includes(activityAspDetail.aspId)
  //       ) {
  //         uniqueAspIds.push(activityAspDetail.aspId);
  //       }

  //       if (
  //         activityAspDetail.callCenterId &&
  //         !uniqueCallCenterIds.includes(activityAspDetail.callCenterId)
  //       ) {
  //         uniqueCallCenterIds.push(activityAspDetail.callCenterId);
  //       }

  //       if (
  //         activityAspDetail.activityStatusId &&
  //         !uniqueActivityStatusIds.includes(activityAspDetail.activityStatusId)
  //       ) {
  //         uniqueActivityStatusIds.push(activityAspDetail.activityStatusId);
  //       }

  //       if (
  //         activityAspDetail.caseStatusId &&
  //         !uniqueCaseStatusIds.includes(activityAspDetail.caseStatusId)
  //       ) {
  //         uniqueCaseStatusIds.push(activityAspDetail.caseStatusId);
  //       }
  //     }

  //     const [
  //       clientMasterDetails,
  //       breakdownAreaMasterDetails,
  //       subServiceMasterDetails,
  //       aspMasterDetails,
  //       callCenterMasterDetails,
  //       activityStatusMasterDetails,
  //       caseStatusMasterDetails,
  //     ]: any = await Promise.all([
  //       uniqueClientIds.length > 0
  //         ? masterSequelize.query(
  //             `SELECT
  //               id,
  //               name
  //             FROM clients
  //             WHERE id in (${uniqueClientIds.join(",")})`,
  //             { type: QueryTypes.SELECT }
  //           )
  //         : [],

  //       uniqueBreakdownAreaIds.length > 0
  //         ? masterSequelize.query(
  //             `SELECT
  //               cities.id,
  //               cities.name,
  //               cities.rmId,
  //               nearestCities.name as nearestCityName
  //             FROM cities
  //               left join nearestCities on nearestCities.id = cities.nearestCityId
  //             WHERE cities.id in (${uniqueBreakdownAreaIds.join(",")})`,
  //             { type: QueryTypes.SELECT }
  //           )
  //         : [],

  //       uniqueSubServiceIds.length > 0
  //         ? masterSequelize.query(
  //             `SELECT
  //               subServices.id,
  //               subServices.name as subServiceName,
  //               services.name as serviceName
  //             FROM subServices
  //               join services on services.id = subServices.serviceId
  //             WHERE subServices.id in (${uniqueSubServiceIds.join(",")})`,
  //             { type: QueryTypes.SELECT }
  //           )
  //         : [],

  //       uniqueAspIds.length > 0
  //         ? masterSequelize.query(
  //             `SELECT
  //               asps.id,
  //               asps.code,
  //               asps.name,
  //               cities.name as cityName,
  //               states.name as stateName
  //             FROM asps
  //               left join cities on cities.id = asps.cityId
  //               left join states on states.id = cities.stateId
  //             WHERE asps.id in (${uniqueAspIds.join(",")})`,
  //             { type: QueryTypes.SELECT }
  //           )
  //         : [],

  //       uniqueCallCenterIds.length > 0
  //         ? masterSequelize.query(
  //             `SELECT
  //               id,
  //               name
  //             FROM callCenters
  //             WHERE id in (${uniqueCallCenterIds.join(",")})`,
  //             { type: QueryTypes.SELECT }
  //           )
  //         : [],

  //       uniqueActivityStatusIds.length > 0
  //         ? masterSequelize.query(
  //             `SELECT
  //               id,
  //               name
  //             FROM activityStatuses
  //             WHERE id in (${uniqueActivityStatusIds.join(",")})`,
  //             { type: QueryTypes.SELECT }
  //           )
  //         : [],

  //       uniqueCaseStatusIds.length > 0
  //         ? masterSequelize.query(
  //             `SELECT
  //               id,
  //               name
  //             FROM caseStatuses
  //             WHERE id in (${uniqueCaseStatusIds.join(",")})`,
  //             { type: QueryTypes.SELECT }
  //           )
  //         : [],
  //     ]);

  //     let userMasterDetails: any = [];
  //     if (breakdownAreaMasterDetails.length > 0) {
  //       const uniqueBreakdownAreaRmIds = [
  //         ...new Set(
  //           breakdownAreaMasterDetails
  //             .map(
  //               (breakdownAreaMasterDetail: any) =>
  //                 breakdownAreaMasterDetail.rmId
  //             )
  //             .filter((rmId: number) => rmId !== null)
  //         ),
  //       ];

  //       if (uniqueBreakdownAreaRmIds.length > 0) {
  //         userMasterDetails = await userSequelize.query(
  //           `SELECT
  //             id,
  //             name
  //           FROM users
  //           WHERE id in (${uniqueBreakdownAreaRmIds.join(",")})`,
  //           { type: QueryTypes.SELECT }
  //         );
  //       }
  //     }

  //     let processedActivityIds = [];
  //     for (const activityAspDetail of activityAspDetails) {
  //       const transaction = await sequelize.transaction();
  //       try {
  //         const commonDetails: any = {};
  //         commonDetails.vehicleRegistrationNumber =
  //           activityAspDetail.aspVehicleRegistrationNumber;
  //         commonDetails.breakdownLocation = activityAspDetail.breakdownLocation;

  //         commonDetails.breakdownArea = null;
  //         commonDetails.breakdownNearestCity = null;
  //         commonDetails.rmNameBasedOnBreakdownLocation = null;
  //         if (activityAspDetail.breakdownAreaId) {
  //           let breakdownAreaData = breakdownAreaMasterDetails.find(
  //             (breakdownAreaMasterDetail: any) =>
  //               breakdownAreaMasterDetail.id ==
  //               activityAspDetail.breakdownAreaId
  //           );

  //           if (breakdownAreaData) {
  //             commonDetails.breakdownArea = breakdownAreaData.name;
  //             commonDetails.breakdownNearestCity =
  //               breakdownAreaData.nearestCityName;
  //           }

  //           if (breakdownAreaData && breakdownAreaData.rmId) {
  //             const rmData = userMasterDetails.find(
  //               (userMasterDetail: any) =>
  //                 userMasterDetail.id == breakdownAreaData.rmId
  //             );

  //             if (rmData) {
  //               commonDetails.rmNameBasedOnBreakdownLocation = rmData.name;
  //             }
  //           }
  //         }

  //         commonDetails.serviceStatus = null;
  //         if (activityAspDetail.activityStatusId) {
  //           let activityStatusData = activityStatusMasterDetails.find(
  //             (activityStatusMasterDetail: any) =>
  //               activityStatusMasterDetail.id ==
  //               activityAspDetail.activityStatusId
  //           );

  //           if (activityStatusData) {
  //             commonDetails.serviceStatus = activityStatusData.name;
  //           }
  //         }

  //         commonDetails.caseStatus = null;
  //         if (activityAspDetail.caseStatusId) {
  //           let caseStatusData = caseStatusMasterDetails.find(
  //             (caseStatusMasterDetail: any) =>
  //               caseStatusMasterDetail.id == activityAspDetail.caseStatusId
  //           );

  //           if (caseStatusData) {
  //             commonDetails.caseStatus = caseStatusData.name;
  //           }
  //         }

  //         const recordExists = await AutoAllocatedAspReportDetails.findOne({
  //           attributes: ["id"],
  //           where: {
  //             activityId: activityAspDetail.activityId,
  //           },
  //         });

  //         if (recordExists) {
  //           await AutoAllocatedAspReportDetails.update(commonDetails, {
  //             where: {
  //               activityId: activityAspDetail.activityId,
  //             },
  //             transaction,
  //           });
  //         } else {
  //           let clientName = null;
  //           if (activityAspDetail.clientId) {
  //             let clientData = clientMasterDetails.find(
  //               (clientMasterDetail: any) =>
  //                 clientMasterDetail.id == activityAspDetail.clientId
  //             );
  //             if (clientData) {
  //               clientName = clientData.name;
  //             }
  //           }

  //           let callCenterName = null;
  //           if (activityAspDetail.callCenterId) {
  //             let callCenterData = callCenterMasterDetails.find(
  //               (callCenterMasterDetail: any) =>
  //                 callCenterMasterDetail.id == activityAspDetail.callCenterId
  //             );
  //             if (callCenterData) {
  //               callCenterName = callCenterData.name;
  //             }
  //           }

  //           let serviceName = null;
  //           let subServiceName = null;
  //           if (activityAspDetail.subServiceId) {
  //             const subServiceData = subServiceMasterDetails.find(
  //               (subServiceMasterDetail: any) =>
  //                 subServiceMasterDetail.id == activityAspDetail.subServiceId
  //             );

  //             if (subServiceData) {
  //               serviceName = subServiceData.serviceName;
  //               subServiceName = subServiceData.subServiceName;
  //             }
  //           }

  //           let aspName = null;
  //           let aspCode = null;
  //           let aspCity = null;
  //           let aspState = null;
  //           if (activityAspDetail.aspId) {
  //             let aspData = aspMasterDetails.find(
  //               (aspMasterDetail: any) =>
  //                 aspMasterDetail.id == activityAspDetail.aspId
  //             );
  //             if (aspData) {
  //               aspName = aspData.name;
  //               aspCode = aspData.code;
  //               aspCity = aspData.cityName;
  //               aspState = aspData.stateName;
  //             }
  //           }

  //           const createRecords = {
  //             activityId: activityAspDetail.activityId,
  //             caseId: activityAspDetail.caseNumber,
  //             clientName: clientName,
  //             callCenterName: callCenterName,
  //             service: serviceName,
  //             subService: subServiceName,
  //             aspName: aspName,
  //             aspCode: aspCode,
  //             aspCity: aspCity,
  //             aspState: aspState,
  //             acceptedDateTime: activityAspDetail.aspServiceAcceptedAt,
  //             ...commonDetails,
  //           };

  //           await AutoAllocatedAspReportDetails.create(createRecords, {
  //             transaction,
  //           });
  //         }

  //         processedActivityIds.push(activityAspDetail.activityId);
  //         await transaction.commit();
  //       } catch (error: any) {
  //         await transaction.rollback();
  //         continue;
  //       }
  //     }

  //     //Removing synced table data
  //     await ReportSyncTables.destroy({
  //       where: {
  //         tableName: "autoAllocatedAspReportDetails",
  //         entityId: {
  //           [Op.in]: processedActivityIds,
  //         },
  //       },
  //     });

  //     return res.status(200).json({
  //       success: true,
  //       data: "Sync processed successfully",
  //     });
  //   } catch (error: any) {
  //     return res.status(500).json({
  //       success: false,
  //       error: error?.message,
  //     });
  //   }
  // }

  export async function createReportSyncTableRecord(
    req: Request,
    res: Response
  ) {
    const transaction = await sequelize.transaction();
    try {
      const payload = req.body;
      let tablesToSync: string[] = [];

      if (payload.tableNames && Array.isArray(payload.tableNames)) {
        tablesToSync = payload.tableNames;
      } else if (payload.tableName) {
        tablesToSync = [payload.tableName];
      } else {
        await transaction.rollback();
        return res.status(200).json({
          success: false,
          error: "Either tableName or tableNames is required",
        });
      }

      if (!payload.entityIds || !Array.isArray(payload.entityIds) || payload.entityIds.length === 0) {
        await transaction.rollback();
        return res.status(200).json({
          success: false,
          error: "entityIds array is required and must not be empty",
        });
      }

      // Create records for each table name with each entityId
      const records = tablesToSync.flatMap((tableName: string) =>
        payload.entityIds.map((entityId: any) => ({
          tableName,
          entityId,
        }))
      );

      await ReportSyncTables.bulkCreate(records, {
        transaction,
      });

      await transaction.commit();
      return res.status(200).json({
        success: true,
        message: "Report sync table record created successfully",
      });
    } catch (error: any) {
      await transaction.rollback();
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }
}

export default reportController;
