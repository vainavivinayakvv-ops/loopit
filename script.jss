const videoInput = document.getElementById("videoInput");
const dropZone = document.getElementById("dropZone");
const videoPreview = document.getElementById("videoPreview");
const emptyPreview = document.getElementById("emptyPreview");
const fileName = document.getElementById("fileName");
const fileSize = document.getElementById("fileSize");
const uploadStatus = document.getElementById("uploadStatus");
const removeVideo = document.getElementById("removeVideo");

let currentVideoURL = null;
let dragDepth = 0;

const MAX_FILE_SIZE = 100 * 1024 * 1024;
const VIDEO_EXTENSIONS = [".mp4", ".webm", ".ogg", ".ogv", ".mov", ".m4v"];

function formatSize(bytes) {
  if (bytes < 1024 * 1024) {
    return (bytes / 1024).toFixed(1) + " KB";
  }
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

function showMessage(message) {
  uploadStatus.textContent = message;
}

// Some systems report an empty file.type (common with .mov),
// so fall back to checking the file extension.
function isVideoFile(file) {
  const name = file.name.toLowerCase();
  return (
    file.type.startsWith("video/") ||
    VIDEO_EXTENSIONS.some((ext) => name.endsWith(ext))
  );
}

function releaseVideoURL() {
  if (currentVideoURL) {
    URL.revokeObjectURL(currentVideoURL);
    currentVideoURL = null;
  }
}

function resetPreview(message = "NO VIDEO SELECTED") {
  videoPreview.pause();
  videoPreview.removeAttribute("src");
  videoPreview.load();

  videoPreview.hidden = true;
  emptyPreview.hidden = false;

  fileName.textContent = "NO FILE SELECTED";
  fileSize.textContent = "—";
  removeVideo.hidden = true;

  releaseVideoURL();
  showMessage(message);
}

function loadVideo(file) {
  if (!file) return;

  if (!isVideoFile(file)) {
    showMessage("PLEASE SELECT A VIDEO FILE.");
    return;
  }

  if (file.size > MAX_FILE_SIZE) {
    showMessage("FILE TOO LARGE. MAXIMUM SIZE IS 100 MB.");
    return;
  }

  releaseVideoURL();
  currentVideoURL = URL.createObjectURL(file);

  videoPreview.src = currentVideoURL;
  videoPreview.hidden = false;
  emptyPreview.hidden = true;

  fileName.textContent = file.name;
  fileSize.textContent = formatSize(file.size);
  removeVideo.hidden = false;

  showMessage("LOADING VIDEO…");
}

// Only claim success once the browser can actually read the video.
videoPreview.addEventListener("loadedmetadata", () => {
  showMessage("VIDEO READY TO PREVIEW ✓");
  videoPreview.play().catch(() => {
    showMessage("VIDEO READY — PRESS PLAY TO PREVIEW.");
  });
});

// Unsupported codec (e.g. HEVC .mov) or corrupted file.
videoPreview.addEventListener("error", () => {
  if (!videoPreview.getAttribute("src")) return;
  resetPreview("CAN'T PLAY THIS VIDEO. TRY MP4 (H.264) OR WEBM.");
});

videoInput.addEventListener("change", (event) => {
  loadVideo(event.target.files[0]);
  // Reset so choosing the same file again still triggers "change".
  videoInput.value = "";
});

removeVideo.addEventListener("click", () => resetPreview());

// Drag and drop
dropZone.addEventListener("dragenter", (event) => {
  event.preventDefault();
  dragDepth++;
  dropZone.classList.add("drag-over");
});

dropZone.addEventListener("dragover", (event) => {
  event.preventDefault();
  event.dataTransfer.dropEffect = "copy";
});

// dragleave also fires when moving over child elements,
// so count enters/leaves to avoid the highlight flickering.
dropZone.addEventListener("dragleave", () => {
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) {
    dropZone.classList.remove("drag-over");
  }
});

dropZone.addEventListener("drop", (event) => {
  event.preventDefault();
  dragDepth = 0;
  dropZone.classList.remove("drag-over");
  loadVideo(event.dataTransfer.files[0]);
});

// Stop the browser from opening a video that's dropped outside the drop zone.
["dragover", "drop"].forEach((eventName) => {
  window.addEventListener(eventName, (event) => event.preventDefault());
});

window.addEventListener("beforeunload", releaseVideoURL);
