import { mount } from "@crab-dev/aot-dom";
import Lab from "./lab.js";

const query = new URLSearchParams(location.search);
function updateAddress(design: string) {
    if (location.protocol === "file:") return;
    const url = new URL(location.href);
    url.searchParams.set("design", design);
    history.replaceState(history.state, "", url);
}

mount(document.getElementById("app")!, <Lab initialDesign={query.get("design")} onDesignChange={updateAddress} />);
