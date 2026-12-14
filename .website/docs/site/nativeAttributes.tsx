import { bind, useLayoutEffect, useRef, useState } from "@crab-dev/aot-dom";
import { ApiTable } from "./ui/content.js";
import { watchFragment } from "./documentNavigation.js";

export type NativeRow = [name: string, type: string, description: string, required: boolean, defaultValue: string | null, deprecated: boolean];

export default function NativeAttributes({ symbol, rows }: { symbol: string; rows: readonly NativeRow[] }) {
    const root = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const [filter, setFilter] = useState("");
    useLayoutEffect(() => {
        const disclosure = root.current!.closest("details")!;
        const toggle = () => setOpen(disclosure.open);
        const reveal = (id: string) => {
            if (id !== "api-" + symbol && !id.startsWith("api-" + symbol + "-")) return;
            disclosure.open = true;
            setFilter("");
            toggle();
        };
        disclosure.addEventListener("toggle", toggle);
        const stop = watchFragment(reveal);
        toggle();
        reveal(window.location.hash.slice(1));
        return () => {
            disclosure.removeEventListener("toggle", toggle);
            stop();
        };
    }, []);
    const matches = bind(() => {
        const term = filter.trim().toLowerCase();
        return open ? rows.filter(([name, type, description]) => !term ||
            [name, type, description].some(value => value.toLowerCase().includes(term)))
            .map(([name, type_text, description, required, value, deprecated]) =>
                ({ name, type_text, description, required, default_value: value ?? undefined, deprecated })) : [];
    }, () => [open, filter, rows]);
    return <div ref={root}>
        {open && <ApiTable symbol={symbol} description="" properties={matches()} total={rows.length}
            warnings={[]} inherited={[]} error={null} filter={filter} setFilter={setFilter} />}
    </div>;
}
