import { queryOptions } from "@tanstack/react-query";
import { client } from "./client";
import type { Envelope, ReportInput, ScamReport } from "./types";
export const reportsApi = {
  list: async () => (await client.get<Envelope<ScamReport[]>>("/reports")).data.data,
  create: async (input: ReportInput) =>
    (await client.post<Envelope<ScamReport>>("/reports", input)).data.data,
};
export const reportsQuery = () => queryOptions({ queryKey: ["reports"], queryFn: reportsApi.list });
