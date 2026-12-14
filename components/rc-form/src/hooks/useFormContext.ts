import { useContext } from "@crab-dev/aot-dom"
import FormContext from "../context.js"

const useFormContext = () => {
    return useContext(FormContext)
}

export default useFormContext;