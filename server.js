const express = require("express");
const OpenAI = require("openai");

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use(express.static("public"));

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.post("/api/generate", async (req, res) => {
  try {
    const { property, groupName, groupRules, tone } = req.body || {};
    if (!property || !String(property).trim()) {
      return res.status(400).json({ error: "Vui lòng nhập thông tin bất động sản." });
    }
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: "Chưa cấu hình OPENAI_API_KEY trên hosting." });
    }
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      messages: [
        {
          role: "system",
          content: "Bạn là trợ lý marketing bất động sản tại Việt Nam. Viết bài tiếng Việt rõ ràng, hấp dẫn nhưng trung thực. Không tự bịa giá, pháp lý, diện tích, tiện ích hoặc cam kết lợi nhuận. Nếu thiếu dữ kiện, không tự điền. Điều chỉnh văn phong theo nhóm Facebook và tuân thủ nội quy nhóm. Không khuyến khích spam."
        },
        {
          role: "user",
          content: `Hãy viết một bài đăng phù hợp với nhóm Facebook sau. Tên nhóm: ${groupName || "Nhóm bất động sản"}. Nội quy/định hướng nhóm: ${groupRules || "Không có thông tin"}.
Văn phong: ${tone || "Tự nhiên, chuyên nghiệp"}.
Thông tin bất động sản do người dùng cung cấp:
${property}
Yêu cầu: tạo tiêu đề, nội dung ngắn gọn, lời kêu gọi liên hệ lịch sự và 3-5 hashtag phù hợp. Không thêm thông tin chưa được cung cấp.`
        }
      ],
      temperature: 0.7
    });
    res.json({ text: response.choices?.[0]?.message?.content || "Chưa tạo được nội dung." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Không tạo được bài viết. Hãy kiểm tra API key và thử lại." });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => console.log(`Server listening on ${port}`));
