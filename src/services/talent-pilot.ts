import apiClient from "@/api/client";

export const pilotEnabled = process.env.NEXT_PUBLIC_TALENT_ENABLED === "true" &&
  process.env.NEXT_PUBLIC_TALENT_PILOT === "true";
type IndexState = "QUEUED" | "WORKING" | "FAILED" | "READY";
type ResponseState = "PENDING" | "DECLINED" | "ACCEPTED" | "REVOKED";
export type Company = { id: string; name: string; website: string; email: string; country: string | null; state: "PENDING" | "VERIFIED" | "SUSPENDED" };
export type Recommendation = { name: string; title: string; description: string; skills: string };
export type Dashboard = {
  countries: string[];
  withdrawals: {ref: string; scope: "PROFILE" | "EMAIL"}[];
  companies: Pick<Company, "name" | "state" | "country">[];
  publication: { id: string; revision: number; state: IndexState; country: string; notice: string; shared: boolean }[];
  jobs: { id: string; title: string; skills: string; state: IndexState }[];
  invitations: { ref: string; name: string; website: string; title: string; description: string;
    skills: string; response: ResponseState }[];
};
export type Match = {
  ref: string; title: string; roles: string; skills: string; coverage: number; saved: boolean;
  email?: string; response?: ResponseState; met: string[]; unknown: string[];
};
export type Archive = { id: string; name: string };
const base = "/v1/talent/";
export const pilot = {
  async read<T>(path: string) {
    return (await apiClient.get<{data: T}>(base + path)).data.data;
  },
  async send<T = boolean>(path: string, body: object) {
    return (await apiClient.post<{data: T}>(base + path, body)).data.data;
  },
  async put<T = boolean>(path: string, body: object) {
    return (await apiClient.put<{data: T}>(base + path, body)).data.data;
  },
  async remove(path: string) {
    await apiClient.delete(base + path);
  },
};
