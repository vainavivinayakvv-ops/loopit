const videoInput = document.getElementById("videoInput");
const uploadArea = document.getElementById("uploadArea");
const chooseVideo = document.getElementById("chooseVideo");
const previewArea = document.getElementById("previewArea");
const videoPreview = document.getElementById("videoPreview");
const changeVideo = document.getElementById("changeVideo");
const loopButton = document.getElementById("loopButton");
const muteButton = document.getElementById("muteButton");

const fileName = document.getElementById("fileName");
const fileSize = document.getElementById("fileSize");

let currentVideoURL = null;

// OPEN FILE PICKER

chooseVideo.addEventListener("click", () => {
  videoInput.click();
});

changeVideo.addEventListener("click", () => {
  videoInput.click();
});

// HANDLE SELECTED VIDEO

videoInput.addEventListener("change", (event) => {
  const file = event.target.files[0];

  if (file) {
    loadVideo(file);
  }
});

// LOAD VIDEO INTO PREVIEW

function loadVideo(file) {
  if (!file.type.startsWith("video/")) {
    alert("Please select a valid video file.");
    return;
  }

  if (currentVideoURL) {
    URL.revokeObjectURL(currentVideoURL);
  }

  currentVideoURL = URL.createObjectURL(file);

  videoPreview.src = currentVideoURL;
  videoPreview.loop = true;
  videoPreview.muted = true;

  fileName.textContent = file.name;
  fileSize.textContent = formatFileSize(file.size);

  uploadArea.hidden = true;
  previewArea.hidden = false;

  videoPreview.load();

  videoPreview.play().catch(() => {
    // Some browsers require the user to press play.
  });
}

// FORMAT FILE SIZE

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) {
    return (bytes / 1024).toFixed(1) + " KB";
  }

  return (bytes / (1024 * 1024)).toFixed(2) + " MB";
}

// DRAG AND DROP

["dragenter", "dragover"].forEach((eventName) => {
  uploadArea.addEventListener(eventName, (event) => {
    event.preventDefault();
    uploadArea.classList.add("dragging");
  });
});

["dragleave", "drop"].forEach((eventName) => {
  uploadArea.addEventListener(eventName, (event) => {
    event.preventDefault();
    uploadArea.classList.remove("dragging");
  });
});

uploadArea.addEventListener("drop", (event) => {
  const file = event.dataTransfer.files[0];

  if (file) {
    loadVideo(file);
  }
});

// LOOP CONTROL

loopButton.addEventListener("click", () => {
  videoPreview.loop = !videoPreview.loop;

  loopButton.textContent = videoPreview.loop
    ? "↻ LOOP ON"
    : "↻ LOOP OFF";
});

// SOUND CONTROL

muteButton.addEventListener("click", () => {
  videoPreview.muted = !videoPreview.muted;

  muteButton.textContent = videoPreview.muted
    ? "SOUND OFF"
    : "SOUND ON";
});

// RELEASE TEMPORARY VIDEO WHEN PAGE CLOSES

window.addEventListener("pagehide", () => {
  if (currentVideoURL) {
    URL.revokeObjectURL(currentVideoURL);
  }
});
