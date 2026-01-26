"use server"

import {
  getAllPipelines,
  createPipeline,
  updatePipeline,
  deletePipeline,
} from "@/services/pipeline.service"

import { AddPipelineInput } from "@/types/pipeline"
import { revalidatePath } from "next/cache"

/* READ */
export async function fetchPipelines() {
  return getAllPipelines()
}

/* CREATE */
export async function addPipelineAction(payload: AddPipelineInput) {
  await createPipeline(payload)
  revalidatePath("/income") // or exact route
}

/* UPDATE */
export async function updatePipelineAction(
  id: string,
  payload: Partial<AddPipelineInput>
) {
  await updatePipeline(id, payload)
  revalidatePath("/income")
}

/* DELETE */
export async function deletePipelineAction(id: string) {
  await deletePipeline(id)
  revalidatePath("/income")
}
