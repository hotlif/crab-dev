import { createContext } from "@crab-dev/aot-dom";
import EventBus from "./bus.js";
import type { Child } from "@crab-dev/aot-dom";
import type { NamePath } from './types.js';


export interface FormContextType {
    eventBus?: EventBus
    getFieldValue?: (name: NamePath) => unknown
    requiredIndicatorRenderer?: (param: {
        label: Child,
        required: boolean
    }) => Child
}

const FormContext = createContext<FormContextType>({});

export default FormContext;
