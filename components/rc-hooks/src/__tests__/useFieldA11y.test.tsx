import { describe, expect, it } from "@crab-dev/wake/test";
import { renderHook } from "@crab-dev/wake/test/dom";
import { useFieldA11y } from "../useFieldA11y.js";

describe("field accessibility associations", () => {
    it("ranks feedback by severity and keeps an explicit error ahead of a warning", async () => {
        const props = { warningText: "Check spelling", supportingText: "Enter a name" };
        const { result } = await renderHook(() => useFieldA11y(props));
        expect(result.current.description).toBe("Check spelling");
        expect(result.current.fieldStatus).toBe("warning");
        const invalid = await renderHook(() => useFieldA11y({ ...props, status: "error" }));
        expect(invalid.result.current.description).toBe("Enter a name");
        expect(invalid.result.current.fieldStatus).toBe("error");
    });

    it("keeps associations stable when an error replaces support text and a counter appears", async () => {
        const { result, rerender } = await renderHook((props: { errorText?: string; hasCount: boolean }) => useFieldA11y({
            id: "account", supportingText: "Use your work account", describedBy: "external external",
            get errorText() { return props.errorText }, get hasCount() { return props.hasCount },
        }), { initialProps: { hasCount: false, errorText: undefined as string | undefined } });
        const { descriptionId, countId } = result.current;
        expect(result.current.inputId).toBe("account");
        expect(result.current.description).toBe("Use your work account");
        expect(result.current.describedBy).toBe(`external ${descriptionId}`);
        await rerender({ errorText: "Account is required", hasCount: true });
        expect(result.current.descriptionId).toBe(descriptionId);
        expect(result.current.countId).toBe(countId);
        expect(result.current.description).toBe("Account is required");
        expect(result.current.fieldStatus).toBe("error");
        expect(result.current.describedBy).toBe(`external ${descriptionId} ${countId}`);
    });

    it("allocates distinct control IDs and leaves absent descriptions unreferenced", async () => {
        const first = await renderHook(() => useFieldA11y({ status: "warning" }));
        const second = await renderHook(() => useFieldA11y({}));
        expect(first.result.current.inputId).not.toBe(second.result.current.inputId);
        expect(first.result.current.describedBy).toBeUndefined();
        expect(first.result.current.fieldStatus).toBe("warning");
    });
});
