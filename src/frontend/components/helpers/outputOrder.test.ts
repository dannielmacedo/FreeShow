import { describe, expect, it, vi } from "vitest"
import type { Outputs } from "../../../types/Output"
import { keysToID } from "./array"
import { moveOutputs, placeOutputLast, sortByOutputOrder, sortOutputs } from "./outputOrder"

vi.mock("../../utils/language", () => ({ translateText: (a: string) => a, getSystemLocale: () => "en" }))

function create(list: { [id: string]: { name: string; order?: number; stageOutput?: string } }) {
    return list as any as Outputs
}
const ids = (outputs: Outputs) => sortOutputs(keysToID(outputs) as any[]).map((a: any) => a.id)

describe("output order", () => {
    it("sorts by name when there is no custom order, with stage outputs last", () => {
        const outputs = create({ stage: { name: "A", stageOutput: "layout" }, projector: { name: "Projector" }, ndi: { name: "NDI" } })
        expect(ids(outputs)).toEqual(["ndi", "projector", "stage"])
        expect(sortByOutputOrder(keysToID(outputs) as any[]).map((a: any) => a.id)).toEqual(["stage", "ndi", "projector"])
    })

    it("places a new output last, whatever its name is", () => {
        const outputs = create({ projector: { name: "Projector" }, lobby: { name: "Lobby" }, ndi: { name: "A" } })
        placeOutputLast(outputs, "ndi")
        expect(ids(outputs)).toEqual(["lobby", "projector", "ndi"])
    })

    it("places a new normal output before the stage outputs", () => {
        const outputs = create({ projector: { name: "Projector" }, stage: { name: "Stage", stageOutput: "layout" }, ndi: { name: "NDI" } })
        placeOutputLast(outputs, "ndi")
        expect(ids(outputs)).toEqual(["projector", "ndi", "stage"])
    })

    it("can place an output that is not added yet", () => {
        const outputs = create({ b: { name: "B" }, a: { name: "A" } })
        const copy: any = { name: "A 2", order: 0 }
        placeOutputLast(outputs, "copy", copy)
        expect(ids({ ...outputs, copy })).toEqual(["a", "b", "copy"])
    })

    it("moves an output before or after another", () => {
        const outputs = create({ a: { name: "A" }, b: { name: "B" }, c: { name: "C" } })
        expect(ids(moveOutputs(outputs, ["c"], "a", false))).toEqual(["c", "a", "b"])
        expect(ids(moveOutputs(outputs, ["c"], "a", true))).toEqual(["a", "c", "b"])
        expect(ids(moveOutputs(outputs, ["a"], "b", true))).toEqual(["c", "b", "a"])
    })

    it("does nothing when dropped on itself or an unknown output", () => {
        const outputs = create({ a: { name: "A" }, b: { name: "B" } })
        moveOutputs(outputs, ["a"], "a", true)
        moveOutputs(outputs, ["a"], "missing", true)
        expect(outputs.a.order).toBeUndefined()
        expect(ids(outputs)).toEqual(["a", "b"])
    })

    it("keeps the order after renaming", () => {
        const outputs = create({ a: { name: "A" }, b: { name: "B" } })
        moveOutputs(outputs, ["b"], "a", false)
        outputs.b.name = "Z"
        expect(ids(outputs)).toEqual(["b", "a"])
    })
})
