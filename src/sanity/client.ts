import { createClient } from "next-sanity";

export const client = createClient({
  projectId: "12guypps",
  dataset: "production",
  apiVersion: "2025-10-28",
  useCdn: false,
});