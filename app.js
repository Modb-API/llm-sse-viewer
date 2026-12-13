const $ = (id) => document.getElementById(id);
const get = (id) => $(id).value.trim();
function ensure(ok, msg) {
  if (!ok) throw Error(msg);
}
function parse(text, label) {
  try {
    return JSON.parse(text);
  } catch (e) {
    throw Error(label + "：" + e.message);
  }
}
const fmt = (obj) => JSON.stringify(obj, null, 2);
let extension = "txt";
function show(message, output, ext = "txt", bad = false) {
  extension = ext;
  $("status").textContent = message;
  $("status").className = bad ? "bad" : "";
  $("result").textContent = output;
  $("copy").disabled = $("save").disabled = !output;
  $("copy").textContent = "复制";
}
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("result").textContent);
    $("copy").textContent = "已复制";
  } catch {
    $("copy").textContent = "请选中文本复制";
  }
};
$("save").onclick = () => {
  const a = document.createElement("a");
  a.download = document.body.dataset.tool + "." + extension;
  a.href = URL.createObjectURL(
    new Blob([$("result").textContent], { type: "text/plain;charset=utf-8" }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
};
$("settings").onsubmit = (e) => e.preventDefault();

function build() {
  const input = get("stream").replace(/\r\n?/g, "\n");
  ensure(input, "请粘贴 SSE 数据");
  const parts = new Map(),
    events = [];
  let done = false,
    bad = 0;
  function add(k, text) {
    if (typeof text === "string") parts.set(k, (parts.get(k) ?? "") + text);
  }
  for (const block of input.split(/\n[ \t]*\n+/)) {
    const lines = block.split("\n"),
      data = lines
        .filter((x) => x.startsWith("data:"))
        .map((x) => x.slice(5).replace(/^ /, ""))
        .join("\n");
    if (!data) continue;
    const kind = lines
      .find((l) => l.startsWith("event:"))
      ?.slice(6)
      .trim();
    if (data === "[DONE]") {
      done = true;
      events.push({ event: "[DONE]" });
      continue;
    }
    let obj;
    try {
      obj = JSON.parse(data);
    } catch {
      bad++;
      events.push({ error: "无法解析 JSON", data });
      continue;
    }
    const type = obj?.type || kind || "message";
    events.push({ event: type, data: obj });
    if (type === "response.completed" || type === "message_stop") done = true;
    if (type === "error" || obj?.error || type === "response.failed") bad++;
    if (Array.isArray(obj?.choices))
      for (const c of obj.choices) add("候选 " + (c?.index ?? 0), c?.delta?.content ?? c?.text);
    if (type === "response.output_text.delta") add("输出 " + (obj.output_index ?? 0), obj.delta);
    if (type === "content_block_delta" && obj?.delta?.type === "text_delta")
      add("回答", obj.delta.text);
  }
  ensure(events.length, "未找到 data: 事件，请检查输入格式");
  const status = `${events.length} 个事件 · ${done ? "已见结束标记" : "未见结束标记"} · ${bad} 个异常`;
  const detail = $("view").selectedIndex === 1;
  const output = [...parts]
    .map(([key, v]) => (parts.size > 1 ? `【${key}】\n${v}` : v))
    .join("\n\n");
  show(
    status,
    detail ? fmt(events) : output || "没有可拼接的文本片段，请查看逐事件明细。",
    detail ? "json" : "txt",
    bad > 0,
  );
}

function refresh() {
  try {
    build();
  } catch (error) {
    show("请检查输入", error.message, "txt", true);
    $("save").disabled = $("copy").disabled = true;
  }
}
$("settings").addEventListener("input", refresh);
$("reset").onclick = () => {
  $("settings").reset();
  refresh();
};
refresh();
