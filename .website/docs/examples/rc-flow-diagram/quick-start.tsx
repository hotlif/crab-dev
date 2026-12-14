import FlowDiagram, { FlowEdge, FlowNode } from "@crab-dev/rc-flow-diagram";

const nodes = [
    { id: "提交", width: 80, height: 40 },
    { id: "审核", width: 80, height: 40 },
];
const edges = [{ id: "review", source: "提交", target: "审核" }];

export default function Example() {
    return (
        <FlowDiagram nodes={nodes} edges={edges} width={260} height={200}>
            {({ nodeRects, routes, crossings }) => (
                <>
                    {routes.review && <FlowEdge points={routes.review.points} crossings={crossings.review} />}
                    {nodes.map(({ id }) => nodeRects[id] &&
                        <FlowNode key={id} {...nodeRects[id]} label={id} />)}
                </>
            )}
        </FlowDiagram>
    );
}
