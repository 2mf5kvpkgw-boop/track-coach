export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // /api/run へのリクエストをDifyに安全に中継する
    if (url.pathname === "/api/run" && request.method === "POST") {
      try {
        const body = await request.json();
        const response = await fetch("https://dify.ai", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${env.DIFY_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            inputs: body.inputs,
            response_mode: "blocking",
            user: "track-coach-user"
          })
        });
        const data = await response.json();
        return new Response(JSON.stringify(data), {
          headers: { "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    // それ以外はHTML/CSS/JSの画面をそのまま表示する
    return env.ASSETS.fetch(request);
  }
};

