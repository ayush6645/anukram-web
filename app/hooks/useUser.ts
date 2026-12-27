import { useQuery } from "@tanstack/react-query";
import accountService from "~/services/accountService";
import { USER } from "./queryClient";

export const useUser = () => useQuery({ queryKey: USER, queryFn: accountService.me });
