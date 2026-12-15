import { useState } from "@crab-dev/aot-dom";
import Avatar from "@crab-dev/rc-avatar";
import Button from "@crab-dev/rc-button";
import Card from "@crab-dev/rc-card";
import Flex from "@crab-dev/rc-flex";
import LineEdit from "@crab-dev/rc-line-edit";

export default function App() {
    const [saved, setSaved] = useState({ name: "小满", bio: "正在学习 Crab UI" });
    const [name, setName] = useState(saved.name);
    const [bio, setBio] = useState(saved.bio);

    function restore() {
        setName(saved.name);
        setBio(saved.bio);
    }

    return <Card variant="outlined">
        <Flex wrap="wrap" gap={24} align="center">
            <form aria-label="编辑名片" style={{ flex: "1 1 16rem", minWidth: 0 }}
                onSubmit={event => {
                    event.preventDefault();
                    if (name.trim()) setSaved({ name: name.trim(), bio: bio.trim() });
                }}>
                <Flex direction="column" gap={16}>
                    <LineEdit label="昵称" value={name} onValueChange={setName}
                        maxLength={16} supportingText="必填，不能只输入空格" />
                    <LineEdit label="一句话介绍" value={bio} onValueChange={setBio} maxLength={40} />
                    <Flex gap={8} wrap="wrap">
                        <Button type="submit" appearance="primary" disabled={!name.trim()}>保存名片</Button>
                        <Button type="button" onClick={restore}>还原</Button>
                    </Flex>
                </Flex>
            </form>
            <div role="status" style={{ flex: "1 1 14rem", minWidth: 0, overflowWrap: "anywhere" }}>
                <Card variant="filled">
                    <Flex direction="column" align="center" gap={8}>
                        <Avatar>{Array.from(saved.name)[0]}</Avatar>
                        <strong>{saved.name}</strong>
                        <span>{saved.bio || "还没有填写介绍"}</span>
                    </Flex>
                </Card>
            </div>
        </Flex>
    </Card>;
}
