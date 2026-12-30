import type { Output, Outputs } from "../../../types/Output"
import { keysToID, sortByName } from "./array"

type OutputWithId = Output & { id: string }

/** Custom order first, then any outputs without an order A-Z */
export function sortByOutputOrder<T extends Output>(list: T[]): T[] {
    const position = (output: T) => output.order ?? Number.MAX_SAFE_INTEGER
    return sortByName(list).sort((a, b) => position(a) - position(b))
}

/** Normal outputs first, then stage outputs */
export function sortOutputs<T extends Output>(list: T[]): T[] {
    return sortByOutputOrder(list).sort((a, b) => Number(!!a.stageOutput) - Number(!!b.stageOutput))
}

/** Place a new output after all the existing ones, and keep the order those have now */
export function placeOutputLast(outputs: Outputs, id: string, output: Output = outputs[id]): Outputs {
    const existing = sortOutputs(keysToID(outputs) as OutputWithId[]).filter((a) => a.id !== id)
    setOrder(outputs, existing)
    output.order = existing.length
    return outputs
}

/** Move outputs before/after the target output */
export function moveOutputs(outputs: Outputs, movedIds: string[], targetId: string, after: boolean): Outputs {
    if (movedIds.includes(targetId)) return outputs

    const sorted = sortOutputs(keysToID(outputs) as OutputWithId[])
    const moved = sorted.filter((a) => movedIds.includes(a.id))
    const list = sorted.filter((a) => !movedIds.includes(a.id))
    const targetIndex = list.findIndex((a) => a.id === targetId)
    if (targetIndex < 0) return outputs

    list.splice(targetIndex + (after ? 1 : 0), 0, ...moved)
    setOrder(outputs, list)
    return outputs
}

function setOrder(outputs: Outputs, list: OutputWithId[]) {
    list.forEach(({ id }, index) => (outputs[id].order = index))
}
