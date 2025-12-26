import { toAppError } from "../../utils/error"
import { apiClient } from "../apiClient"
import { IItem } from "./types"

export const getItemById = async (id: string) => {
    try {
        const {data, error} = await apiClient.get<IItem>("/items/" + id)
        if(error) {
            throw error
        }
        return data
    } catch (error) {
        throw toAppError(error)
    }
}