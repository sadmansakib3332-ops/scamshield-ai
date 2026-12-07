import { queryOptions } from "@tanstack/react-query";
import { client } from "./client";
import type { Envelope, InputType, ScanPage, ScanResult } from "./types";
export const scansApi = {
  create: async (content: string, input_type: InputType) =>
    (await client.post<Envelope<ScanResult>>("/scans", { content, input_type })).data.data,
  get: async (id: number) => (await client.get<Envelope<ScanResult>>(`/scans/${id}`)).data.data,
  list: async (search = "", risk_level = "", page = 1) =>
    (await client.get<ScanPage>("/scans", { params: { search, risk_level, page } })).data,
  remove: async (id?: number) => {
    await client.delete(id ? `/scans/${id}` : "/scans");
  },
};
export const scansQuery = (search = "", risk = "", page = 1) =>
  queryOptions({
    queryKey: ["scans", search, risk, page],
    queryFn: () => scansApi.list(search, risk, page),
  });
export const scanQuery = (id: number) =>
  queryOptions({
    queryKey: ["scans", "detail", id],
    queryFn: () => scansApi.get(id),
  });
