export function hello(res) {
    return res.json({
        status: "ok",
        agent: "News Research Agent",
    });
}