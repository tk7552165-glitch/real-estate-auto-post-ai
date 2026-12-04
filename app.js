
const photosInput = document.getElementById("photos");
const photoPreview = document.getElementById("photoPreview");
const photoCount = document.getElementById("photoCount");
const generateButton = document.getElementById("generate");
const copyButton = document.getElementById("copy");
const output = document.getElementById("output");
const status = document.getElementById("status");

let selectedPhotos = [];
let generatedText = "";

photosInput.addEventListener("change", () => {
  const files = Array.from(photosInput.files || []);

  if (files.length > 10) {
    alert("Bạn chỉ được chọn tối đa 10 ảnh.");
    photosInput.value = "";
    selectedPhotos = [];
  } else {
    selectedPhotos = files.filter(file => file.type.startsWith("image/"));
  }

  renderPhotos();
});

function renderPhotos() {
  photoPreview.innerHTML = "";

  selectedPhotos.forEach((file, index) => {
    const card = document.createElement("div");
    card.className = "photo-card";

    const img = document.createElement("img");
    img.src = URL.createObjectURL(file);
    img.alt = "Ảnh bất động sản " + (index + 1);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Xóa";
    remove.addEventListener("click", () => {
      selectedPhotos.splice(index, 1);
      updateInputFiles();
      renderPhotos();
    });

    card.append(img, remove);
    photoPreview.appendChild(card);
  });

  photoCount.textContent = `Đã chọn ${selectedPhotos.length}/10 ảnh.`;
}

function updateInputFiles() {
  const dataTransfer = new DataTransfer();
  selectedPhotos.forEach(file => dataTransfer.items.add(file));
  photosInput.files = dataTransfer.files;
}

generateButton.addEventListener("click", async () => {
  const property = document.getElementById("property").value.trim();
  const groupName = document.getElementById("groupName").value.trim();
  const groupRules = document.getElementById("groupRules").value.trim();
  const tone = document.getElementById("tone").value;

  if (!property) {
    alert("Vui lòng nhập thông tin bất động sản.");
    return;
  }

  generateButton.disabled = true;
  status.textContent = "AI đang viết bài...";
  output.textContent = "";

  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        property,
        groupName,
        groupRules,
        tone
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Không thể tạo bài viết.");
    }

    generatedText = data.content || data.text || "";
    output.textContent = generatedText || "AI chưa trả về nội dung.";
    copyButton.disabled = !generatedText;
    status.textContent = "Đã tạo bài viết thành công.";
  } catch (error) {
    status.textContent = "Lỗi: " + error.message;
  } finally {
    generateButton.disabled = false;
  }
});

copyButton.addEventListener("click", async () => {
  if (!generatedText) return;

  try {
    await navigator.clipboard.writeText(generatedText);
    status.textContent = "Đã sao chép bài viết.";
  } catch {
    status.textContent = "Không thể sao chép tự động trên trình duyệt này.";
  }
});
