import { z } from "zod";
import { replaceSpecialCharacters } from "./utils";

export const REPORT_TITLE_MAX = 150;

export const CreateReportFormSchema = z.object({
  reportName: z
    .string()
    .trim()
    .min(1, "Dashboard name is required")
    .max(REPORT_TITLE_MAX, "Dashboard name must be 150 characters or fewer"),
  reportUrl: z.string().describe("reportUrl").min(1, "Dashboard URL is required").transform(a=>(replaceSpecialCharacters(a,"_"))),
  
});
