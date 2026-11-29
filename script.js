const DIFY_API_KEY = "app-HMKUXRMZtdTrrdouf0dufHz4";
const DIFY_API_URL = "https://dify.ai";
let rawResultText = "";

async function generateMenu() {
  if (DIFY_API_KEY.includes("ここに")) {
    alert("script.js の DIFY_API_KEY にAPIキーを貼り付けてください！");
    return;
  }

  const combinedInput = `
- 専門種目：${document.getElementById("event").value}
- 現在の自己ベスト：${document.getElementById("pb").value || "未入力"}
- 目標記録・大会：${document.getElementById("goal").value || "自己ベスト更新"}
- 現在の時期：${document.getElementById("phase").value}
- 週の練習日数・休み：${document.getElementById("days").value || "週5日"}
- 利用できる環境・器具：${document.getElementById("facility").value || "一般的なグラウンド"}
- 強化したい課題・体調の懸念：${document.getElementById("issue").value || "特になし"}
  `.trim();

  const btn = document.getElementById("generateBtn");
  const loading = document.getElementById("loading");
  const resultArea = document.getElementById("resultArea");
  const resultContent = document.getElementById("resultContent");

  btn.disabled = true;
  loading.style.display = "block";
  resultArea.style.display = "block";
  resultContent.textContent = "";
  rawResultText = "";

  try {
    const response = await fetch(DIFY_API_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${DIFY_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        inputs: { input: combinedInput },
        response_mode: "streaming",
        user: "track-athlete-user"
      })
    });

    if (!response.ok) {
      throw new Error("通信エラー (" + response.status + ")");
    }

    loading.style.display = "none";
    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split("\n");
      for (const line of lines) {
        if (line.startsWith("data: ")) {
          try {
            const jsonStr = line.slice(6);
            const data = JSON.parse(jsonStr);
            if (data.event === "text_chunk" && data.data && data.data.text) {
              rawResultText += data.data.text;
              resultContent.textContent = rawResultText;
            }
          } catch (e) {}
        }
      }
    }
  } catch (e) {
    alert("エラー: " + e.message);
  } finally {
    btn.disabled = false;
    loading.style.display = "none";
  }
}

function copyResult() {
  if (!rawResultText) return;
  navigator.clipboard.writeText(rawResultText).then(() => alert("コピーしました！"));
}

