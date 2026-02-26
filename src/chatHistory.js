export class ChatHistory {
  constructor(state) {
    this.state = state;
  }

  async fetch(request) {
    const url = new URL(request.url);

    if (request.method === "POST" && url.pathname === "/add") {
      const { role, content } = await request.json();
      const history = (await this.state.storage.get("history")) || [];
      history.push({ role, content });
      await this.state.storage.put("history", history);
      return new Response("ok");
    }

    if (request.method === "GET" && url.pathname === "/get") {
      const history = (await this.state.storage.get("history")) || [];
      return new Response(JSON.stringify(history), {
        headers: { "Content-Type": "application/json" },
      });
    }

    if (request.method === "DELETE" && url.pathname === "/clear") {
      await this.state.storage.delete("history");
      return new Response("cleared");
    }

    return new Response("not found", { status: 404 });
  }
}