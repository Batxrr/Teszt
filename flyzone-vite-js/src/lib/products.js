import { useQuery } from "@tanstack/react-query";
import { api } from "./api";

// Az oldal betöltődésekor: GET /jarmuvek és GET /alkatreszek
export const useVehicles = () => useQuery({ queryKey: ["jarmuvek"], queryFn: api.vehicles, retry: false });
export const useParts = () => useQuery({ queryKey: ["alkatreszek"], queryFn: api.parts, retry: false });
