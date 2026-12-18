import { createResult, type PromiseResult } from "@adaptive-ds/result"
import type { ConfigType } from "@/taski/config/ConfigType"

export async function taskFilePathGet(config: ConfigType): PromiseResult<string> {
  return createResult(config.tasksFile)
}
