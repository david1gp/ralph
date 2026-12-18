import { createResult, type PromiseResult } from "@adaptive-ds/result"
import type { ConfigType } from "@/taski/config/ConfigType"
import type { TaskType } from "@/taski/tasks/data/TaskType"
import { tasksRead } from "@/taski/tasks/logic/tasksRead"

export async function taskFindNext(config: ConfigType): PromiseResult<TaskType | undefined> {
  const tasksResult = await tasksRead(config)
  if (!tasksResult.success) {
    return tasksResult
  }
  const incomplete = tasksResult.data
    .filter((task) => task.completedAt === undefined)
    .sort((a, b) => {
      if (a.priority !== b.priority) return a.priority - b.priority
      return tasksResult.data.indexOf(a) - tasksResult.data.indexOf(b)
    })
  return createResult(incomplete[0])
}
