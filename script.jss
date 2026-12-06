const videoInput = document.getElementById("videoInput");
const dropZone = document.getElementById("dropZone");
const videoPreview = document.getElementById("videoPreview");
const emptyPreview = document.getElementById("emptyPreview");
const fileName = document.getElementById("fileName");
const fileSize = document.getElementById("fileSize");
const uploadStatus = document.getElementById("uploadStatus");
const removeVideo = document.getElementById("removeVideo");

let currentVideoURL = null;

const MAX_FILE_SIZE = 100 * 1024 * 1024;

function formatSize(bytes) {
  if (bytes < 1024 * 1024) {
    return (bytes / 1024).toFixed(1) + " KB";
  }

  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function showMessage(message) {
  uploadStatus.textContent = message;
}

function loadVideo(file) {
  if (!file) return;

  if (!file.type.startsWith("video/")) {
    showMessage("PLEASE SELECT A VIDEO FILE.");
    return;
  }

  if (file.size > MAX_FILE_SIZE) {
    showMessage("FILE TOO LARGE. MAXIMUM SIZE IS 100 MB.");
    return;
  }

  if (currentVideoURL) {
    URL.revokeObjectURL(currentVideoURL);
  }

  currentVideoURL = URL.createObjectURL(file);

  videoPreview.src = currentVideoURL;
  videoPreview.hidden = false;
  emptyPreview.hidden = true;

  fileName.textContent = file.name;
  fileSize.textContent = formatSize(file.size);
  removeVideo.hidden = false;

  showMessage("VIDEO READY TO PREVIEW ✓");

  videoPreview.load();

  videoPreview.play().catch(() => {
    showMessage("VIDEO READY — PRESS PLAY TO PREVIEW.");
  });
}

videoInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  loadVideo(file);
});

removeVideo.addEventListener("click", () => {
  videoPreview.pause();
  videoPreview.removeAttribute("src");
  videoPreview.load();

  videoPreview.hidden = true;
  emptyPreview.hidden = false;

  fileName.textContent = "NO FILE SELECTED";
  fileSize.textContent = "—";
  removeVideo.hidden = true;

  videoInput.value = "";

  if (currentVideoURL) {
    URL.revokeObjectURL(currentVideoURL);
    currentVideoURL = null;
  }

  showMessage("NO VIDEO SELECTED");
});

["dragenter", "dragover"].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    event.stopPropagation();
    dropZone.classList.add("drag-over");
  });
});

["dragleave", "dragend"].forEach((eventName) => {
  dropZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    event.stopPropagation();
    dropZone.classList.remove("drag-over");
  });
});

dropZone.addEventListener("drop", (event) => {
  event.preventDefault();
  event.stopPropagation();
  dropZone.classList.remove("drag-over");

  const file = event.dataTransfer.files[0];

  if (file) {
    loadVideo(file);
    videoInput.value = "";
  }
});

window.addEventListener("beforeunload", () => {
  if (currentVideoURL) {
    URL.revokeObjectURL(currentVideoURL);
  }
});
