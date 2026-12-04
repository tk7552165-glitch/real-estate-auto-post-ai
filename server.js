
const express = require("express");

const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(express.static("."));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/generate", async (req, res) => {
  try {
    const { property, groupName, groupRules, tone } = req.body || {};

    if (!property || !String(property).trim()) {
      return res.status(400).json({
        error: "Vui lòng nhập thông tin bất động sản."
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(503).json({
        error: "Chưa cấu hình GEMINI_API_KEY trên Render."
      });
    }

    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

    const prompt = `
Bạn là chuyên gia marketing bất động sản tại Việt Nam.

Hãy viết bài đăng Facebook chuyên nghiệp, hấp dẫn và trung thực.

Tên hội nhóm: ${groupName || "Nhóm bất động sản"}.
Nội quy: ${groupRules || "Không có thông tin"}.
Phong cách: ${tone || "Tự nhiên, chuyên nghiệp"}.

Thông tin bất động sản:
${property}

Yêu cầu:
- Tạo tiêu đề thu hút.
- Viết nội dung rõ ràng, dễ đọc.
- Có lời kêu gọi liên hệ lịch sự.
- Thêm 3-5 hashtag.
- Không tự bịa giá, diện tích, pháp lý hoặc tiện ích.
- Không thêm thông tin người dùng chưa cung cấp.
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1200
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data.error?.message);
      return res.status(response.status).json({
        error: data.error?.message || "Gemini API gặp lỗi."
      });
    }

    const text = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!text) {
      return res.status(500).json({
        error: "Gemini chưa trả về nội dung."
      });
    }

    res.json({ text });

  } catch (error) {
    console.error("Server error:", error.message);
    res.status(500).json({
      error: "Không tạo được bài viết. Vui lòng thử lại."
    });
  }
});

const port = process.env.PORT || 3000;

app.listen(port, "0.0.0.0", () => {
  console.log(`Server listening on ${port}`);
});
