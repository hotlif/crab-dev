import { describe, expect, it, mock } from "@crab-dev/wake/test";
import { useEffect } from "@crab-dev/aot-dom";
import { render } from "@crab-dev/wake/test/dom";
import useForm from "../../hooks/useForm.js";
import type { FormInstance, WrapperInstance } from "../../types.js";
describe("useForm", () => {
    it("delegates to injected internal form instance", async () => {
        let exposedForm: ReturnType<typeof useForm<{
            name: string;
        }>>[0] | undefined;
        const HookHarness = () => {
            const [form] = useForm<{
                name: string;
            }>();
            useEffect(() => {
                exposedForm = form;
            });
            return null;
        };
        const view = await render(<HookHarness />);
        const instance: FormInstance<{
            name: string;
        }> = {
            submit: mock.fn(async () => ({ status: 'success' as const, values: { name: 'crab' } })),
            getFieldValue: mock.fn(() => "crab") as FormInstance<{ name: string }>['getFieldValue'],
            getFieldsValue: mock.fn(() => ({ name: "crab" })),
            setFieldValue: mock.fn(),
            setFieldsValue: mock.fn(),
            reinitialize: mock.fn(),
            validateFields: mock.fn(async () => ({ name: "crab" })),
            resetFields: mock.fn(async () => { }),
        };
        (exposedForm as WrapperInstance<{
            name: string;
        }> | undefined)?.__INTERNAL__.setInstance(instance);
        await exposedForm?.submit();
        const fieldValue = exposedForm?.getFieldValue("name");
        exposedForm?.setFieldValue("name", "new");
        exposedForm?.setFieldsValue({ name: "all" });
        await exposedForm?.resetFields(["name"]);
        const validateResult = await exposedForm?.validateFields(["name"]);
        expect(instance.submit).toHaveBeenCalledTimes(1);
        expect(fieldValue).toBe("crab");
        expect(instance.getFieldValue).toHaveBeenCalledWith("name");
        expect(exposedForm?.getFieldsValue()).toEqual({ name: "crab" });
        expect(instance.setFieldValue).toHaveBeenCalledWith("name", "new");
        expect(instance.setFieldsValue).toHaveBeenCalledWith({ name: "all" });
        expect(instance.resetFields).toHaveBeenCalledWith(["name"]);
        expect(instance.validateFields).toHaveBeenCalledWith(["name"]);
        expect(validateResult).toEqual({ name: "crab" });
        await view.unmount();
    });
});
