const $ = (id) => document.getElementById(id);
let generated = "";
$("generate").addEventListener("click", async () => {
  const button = $("generate");
  button.disabled = true;
  button.textContent = "Đang tạo...";
  $("status").textContent = "";
  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        property: $("property").value,
        groupName: $("groupName").value,
        groupRules: $("groupRules").value,
        tone: $("tone").value
      })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Có lỗi xảy ra.");
    generated = data.text || "";
    $("output").textContent = generated;
    $("copy").disabled = !generated;
    $("status").textContent = "Đã tạo bản nháp. Hãy kiểm tra thông tin trước khi đăng.";
  } catch (error) {
    $("status").textContent = error.message;
  } finally {
    button.disabled = false;
    button.textContent = "Tạo bài viết bằng AI";
  }
});
$("copy").addEventListener("click", async () => {
  if (!generated) return;
  try {
    await navigator.clipboard.writeText(generated);
    $("status").textContent = "Đã sao chép bài viết.";
  } catch {
    $("status").textContent = "Không sao chép tự động được. Hãy chọn và sao chép nội dung thủ công.";
  }
});
