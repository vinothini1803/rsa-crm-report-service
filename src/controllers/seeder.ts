import {
  ReportColumns,
  ReportQueryBuilderConfigs,
  Reports,
} from "../database/models";
import * as ExcelJS from "exceljs";
import path from "path";

export namespace seederController {
  export async function reports(req: any, res: any) {
    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(
        path.resolve("seeder-files", "./reports.xlsx")
      );

      const worksheet: any = workbook.getWorksheet(1);
      const rows: any = [];
      worksheet.eachRow((row: any, rowNumber: number) => {
        if (rowNumber !== 1) {
          rows.push(row.values);
        }
      });

      for (const row of rows) {
        const [, id, name, tableName, displayOrder, description, excelName] =
          row;
        if (id) {
          const trimmedName = name ? String(name).trim() : null;
          const trimmedTableName = tableName ? String(tableName).trim() : null;
          const trimmedDisplayOrder = displayOrder
            ? String(displayOrder).trim()
            : null;
          const trimmedDescription = description
            ? String(description).trim()
            : null;
          const trimmedExcelName = excelName ? String(excelName).trim() : null;

          const reportExists = await Reports.findOne({
            attributes: ["id"],
            where: {
              id: id,
            },
            paranoid: false,
          });

          const data = {
            id: id,
            name: trimmedName,
            tableName: trimmedTableName,
            displayOrder: trimmedDisplayOrder,
            description: trimmedDescription,
            excelName: trimmedExcelName,
          };

          if (!reportExists) {
            await Reports.create(data);
          } else {
            await Reports.update(data, {
              where: {
                id: id,
              },
              paranoid: false,
            });
          }
        }
      }

      return res.status(200).json({
        success: true,
        message: "Seeder processed successfully",
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }

  export async function reportColumns(req: any, res: any) {
    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(
        path.resolve("seeder-files", "./reportColumns.xlsx")
      );

      const worksheet: any = workbook.getWorksheet(1);
      const rows: any = [];
      worksheet.eachRow((row: any, rowNumber: number) => {
        if (rowNumber !== 1) {
          rows.push(row.values);
        }
      });

      for (const row of rows) {
        const [
          ,
          id,
          reportId,
          reportTableName,
          columnName,
          columnQuery,
          displayName,
        ] = row;
        if (id) {
          const trimmedReportId = reportId ? String(reportId).trim() : null;
          const trimmedColumnName = columnName
            ? String(columnName).trim()
            : null;
          const trimmedColumnQuery = columnQuery
            ? String(columnQuery).trim()
            : null;
          const trimmedDisplayName = displayName
            ? String(displayName).trim()
            : null;

          const reportColumnExists = await ReportColumns.findOne({
            attributes: ["id"],
            where: {
              id: id,
            },
            paranoid: false,
          });

          const data = {
            id: id,
            reportId: trimmedReportId,
            columnName: trimmedColumnName,
            columnQuery: trimmedColumnQuery,
            displayName: trimmedDisplayName,
          };

          if (!reportColumnExists) {
            await ReportColumns.create(data);
          } else {
            await ReportColumns.update(data, {
              where: {
                id: id,
              },
              paranoid: false,
            });
          }
        }
      }

      return res.status(200).json({
        success: true,
        message: "Seeder processed successfully",
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }

  export async function reportQueryBuilder(req: any, res: any) {
    try {
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(
        path.resolve("seeder-files", "./reportQueryBuilder.xlsx")
      );

      const worksheet: any = workbook.getWorksheet(1);
      const rows: any = [];
      worksheet.eachRow((row: any, rowNumber: number) => {
        if (rowNumber !== 1) {
          rows.push(row.values);
        }
      });

      for (const row of rows) {
        const [
          ,
          id,
          reportTableName,
          reportColumnId,
          reportColumnName,
          conditionTypeId,
          conditionType,
          inputTypeId,
          inputType,
        ] = row;
        if (id) {
          const trimmedReportColumnId = reportColumnId
            ? String(reportColumnId).trim()
            : null;
          const trimmedConditionTypeId = conditionTypeId
            ? String(conditionTypeId).trim()
            : null;
          const trimmedInputTypeId = inputTypeId
            ? String(inputTypeId).trim()
            : null;

          const reportQueryBuilderConfigExists =
            await ReportQueryBuilderConfigs.findOne({
              attributes: ["id"],
              where: {
                id: id,
              },
              paranoid: false,
            });

          const data = {
            id: id,
            reportColumnId: trimmedReportColumnId,
            conditionTypeId: trimmedConditionTypeId,
            inputTypeId: trimmedInputTypeId,
          };

          if (!reportQueryBuilderConfigExists) {
            await ReportQueryBuilderConfigs.create(data);
          } else {
            await ReportQueryBuilderConfigs.update(data, {
              where: {
                id: id,
              },
              paranoid: false,
            });
          }
        }
      }

      return res.status(200).json({
        success: true,
        message: "Seeder processed successfully",
      });
    } catch (error: any) {
      return res.status(500).json({
        success: false,
        error: error?.message,
      });
    }
  }
}

export default seederController;
