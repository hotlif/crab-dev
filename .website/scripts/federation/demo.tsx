import { createDemoLifecycle } from "../../docs/site/demoLifecycle.js";
import { loaders } from "../../.tmp/federated-demo-loaders.js";
import "../../../components/rc-theme/css/index.css";
import "./demo.css";

const lifecycle: ReturnType<typeof createDemoLifecycle> = createDemoLifecycle(loaders);
export default lifecycle;
