import Router, { NavLink } from "@crab-dev/rc-router";

export default function Example() {
    return <Router routes={[
        { path: "/", element: <NavLink to="/members">查看成员</NavLink> },
        { path: "/members", element: <p>成员有林晓、周宁</p> },
    ]} />;
}
