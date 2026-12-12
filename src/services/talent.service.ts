import apiClient from "@/api/client";

export type Source = { id: string; updatedAt: string };
export type Facts = { title: string; skills: string; roles: string };
export type Version = { revision: number; facts: Facts; source: Source | null; approved: boolean };
export type Profile = { choices: (Source & { title: string })[]; current: Version | null };
type Payload<T> = { data: T };
const path = "/v1/talent/me/profile";

export const talent = {
  async get() {
    return (await apiClient.get<Payload<Profile>>(path)).data.data;
  },
  async preview(source: Source) {
    return (await apiClient.post<Payload<Facts>>(path + "/import", source)).data.data;
  },
  async save(revision: number, facts: Facts, source: Source | null) {
    return (await apiClient.patch<Payload<Version>>(path, { revision, facts, source })).data.data;
  },
  async approve(revision: number) {
    return (await apiClient.post<Payload<Version>>(path + "/approve", { revision })).data.data;
  },
};
