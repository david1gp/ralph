import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import type { Result } from "@adaptive-ds/result"
import type { ConfigType } from "@/taski/config/ConfigType"

const __dirname = dirname(fileURLToPath(import.meta.url))
export const testTaskiDir = join(__dirname, "..", "..", "..", "..", ".taski-tests")
export const projectRoot = join(__dirname, "..", "..", "..", "..")

const originalTasksPath = join(testTaskiDir, "tasks.json")
let originalContent: string | null = null

function getDefaultTestTasks(): string {
  return `[
  {
    "id": "TEST-001",
    "projectPath": "${projectRoot}",
    "story": "${join(testTaskiDir, "stories", "test-story-1.md")}",
    "priority": 1,
    "title": "Task 1",
    "description": "Description for task 1",
    "acceptanceCriteria": ["Criterion 1"],
    "note": "",
    "startedAt": "2025-01-17T08:00:00.000Z",
    "completedAt": "2025-01-17T10:00:00.000Z",
    "createdAt": "2025-01-01T00:00:00.000Z"
  },
  {
    "id": "TEST-002",
    "projectPath": "${projectRoot}",
    "story": "${join(testTaskiDir, "stories", "test-story-2.md")}",
    "priority": 2,
    "title": "Task 2",
    "description": "Description for task 2",
    "acceptanceCriteria": ["Criterion 2"],
    "note": "",
    "startedAt": "2025-02-15T08:00:00.000Z",
    "createdAt": "2025-02-01T00:00:00.000Z"
  }
]`
}

const storyReadFixture = `# Story: Taski CLI Tool

## Description

Command line tool for managing tasks and stories.

## Goals

- Create a fully functional CLI tool for task/story management
- Implement type-safe schemas with valibot validation

## User Tasks

### S-001: Create tasks

### S-002: Read tasks

### S-003: Archive tasks
`

const storyExistsFixture = `# Story: Exists

## Description

Fixture story for storyExists tests.
`

const storyListFixture = `# Story: List

## Description

Fixture story for storiesList tests.
`

const testStoryFixtures: Record<string, string> = {
  "storyRead.md": storyReadFixture,
  "storyExists.md": storyExistsFixture,
  "listStories.md": storyListFixture,
  "test-story-1.md": "# Story: Test Story 1\n\n## Description\n\nFixture story 1.\n",
  "test-story-2.md": "# Story: Test Story 2\n\n## Description\n\nFixture story 2.\n",
}

// Seeds the gitignored test data dir from canonical fixtures, so every test file starts from the same state.
export function testBeforeAll(): void {
  const storiesDir = join(testTaskiDir, "stories")
  mkdirSync(storiesDir, { recursive: true })
  mkdirSync(join(testTaskiDir, "tasks-archive"), { recursive: true })
  // config paths are relative to the taski dir (configLoad resolves them)
  const fileConfig = {
    ...getTestConfig(),
    tasksFile: "tasks.json",
    tasksArchivedDir: "tasks-archive",
    storiesFolder: "stories",
  }
  writeFileSync(join(testTaskiDir, "taski.json"), JSON.stringify(fileConfig, null, 2))
  for (const [fileName, content] of Object.entries(testStoryFixtures)) {
    writeFileSync(join(storiesDir, fileName), content)
  }
  writeFileSync(originalTasksPath, getDefaultTestTasks())
  originalContent = readFileSync(originalTasksPath, "utf-8")
}

export function testAfterAll(): void {
  if (originalContent && existsSync(originalTasksPath)) {
    writeFileSync(originalTasksPath, originalContent)
  }
}

export function resetTasksFile(): void {
  if (originalContent && existsSync(originalTasksPath)) {
    writeFileSync(originalTasksPath, originalContent)
  }
}

export function assertOk<T>(result: Result<T>): asserts result is Extract<typeof result, { success: true }> {
  if (!result.success) {
    throw new Error(`Expected success but got error: ${result.errorMessage}`)
  }
}

export function assertErr<T>(result: Result<T>): asserts result is Extract<typeof result, { success: false }> {
  if (result.success) {
    throw new Error("Expected error but got success")
  }
}

export function getTestConfig(overrides: Partial<ConfigType> = {}): ConfigType {
  const base: ConfigType = {
    tasksFile: join(testTaskiDir, "tasks.json"),
    tasksArchivedDir: join(testTaskiDir, "tasks-archive"),
    storiesFolder: join(testTaskiDir, "stories"),
    projectTaskPrefix: { [projectRoot]: "TEST" },
    projectTaskIdNumber: {},
    storyIdNumber: 0,
    projectStoryIdNumber: {},
    testing: true,
  }
  return { ...base, ...overrides }
}
