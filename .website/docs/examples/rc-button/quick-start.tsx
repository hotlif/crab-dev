import Button from "@crab-dev/rc-button";

export default function Example() {
    return (
        <Button appearance="primary" onClick={() => console.log("保存更改")}>
            保存更改
        </Button>
    );
}
