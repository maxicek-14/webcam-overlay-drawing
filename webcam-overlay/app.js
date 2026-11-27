const cameraButton = document.querySelector("#camera-button");
const cameraButtonText = document.querySelector("#camera-button-text");
const cameraState = document.querySelector("#camera-state");
const cameraStateText = document.querySelector("#camera-state-text");
const video = document.querySelector("#webcam");
const canvas = document.querySelector("#canvas");
const placeholder = document.querySelector("#camera-placeholder");
const horizontalFlipButton = document.querySelector("#flip-horizontal");
const verticalFlipButton = document.querySelector("#flip-vertical");
const cameraZoomSlider = document.querySelector("#camera-zoom-slider");
const cameraZoomValue = document.querySelector("#camera-zoom-value");
const imageInput = document.querySelector("#image-upload");
const image = document.querySelector("#reference-image");
const controls = document.querySelector("#image-controls");
const opacitySlider = document.querySelector("#opacity-slider");
const opacityValue = document.querySelector("#opacity-value");
const sizeSlider = document.querySelector("#size-slider");
const sizeValue = document.querySelector("#size-value");
const rotationSlider = document.querySelector("#rotation-slider");
const rotationValue = document.querySelector("#rotation-value");
const resetButton = document.querySelector("#reset-button");
const errorMessage = document.querySelector("#error-message");

let cameraStream = null;
let imageUrl = null;
let imagePosition = { x: 50, y: 50 };
let dragStart = null;
let flipHorizontal = false;
let flipVertical = false;
let cameraZoom = 1;

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function clearError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

function setCameraActive(active) {
  cameraState.classList.toggle("is-live", active);
  cameraStateText.textContent = active ? "CAMERA LIVE" : "CAMERA OFF";
  cameraButtonText.textContent = active ? "Stop camera" : "Start camera";
  placeholder.hidden = active;
}

function updateCameraView() {
  const horizontalScale = (flipHorizontal ? -1 : 1) * cameraZoom;
  const verticalScale = (flipVertical ? -1 : 1) * cameraZoom;
  video.style.transform = `scale(${horizontalScale}, ${verticalScale})`;
  image.style.setProperty("--camera-zoom", cameraZoom);
  horizontalFlipButton.setAttribute("aria-pressed", String(flipHorizontal));
  verticalFlipButton.setAttribute("aria-pressed", String(flipVertical));
}

async function toggleCamera() {
  clearError();
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
    video.srcObject = null;
    setCameraActive(false);
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showError("Camera access needs a supported browser and a secure connection (HTTPS or localhost).");
    return;
  }

  cameraButton.disabled = true;
  cameraButtonText.textContent = "Connecting…";
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: "user" }
    });
    video.srcObject = cameraStream;
    await video.play();
    setCameraActive(true);
  } catch (error) {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      cameraStream = null;
      video.srcObject = null;
    }
    setCameraActive(false);
    if (error.name === "NotAllowedError" || error.name === "SecurityError") {
      showError("Camera permission was blocked. Allow camera access in your browser settings, then try again.");
    } else if (error.name === "NotFoundError" || error.name === "DevicesNotFoundError") {
      showError("No camera was found. Connect a camera and try again.");
    } else {
      showError("The camera could not be started. Check that it is connected and not being used by another app.");
    }
  } finally {
    cameraButton.disabled = false;
  }
}

function applyImagePosition() {
  image.style.left = `${imagePosition.x}%`;
  image.style.top = `${imagePosition.y}%`;
}

function updateImageSize() {
  const size = Number(sizeSlider.value);
  image.style.width = `${size}%`;
  sizeValue.value = `${size}%`;
}

function updateImageRotation() {
  const rotation = Number(rotationSlider.value);
  image.style.setProperty("--rotation", `${rotation}deg`);
  rotationValue.value = `${rotation}°`;
}

function releaseImageUrl() {
  if (imageUrl) {
    URL.revokeObjectURL(imageUrl);
    imageUrl = null;
  }
}

imageInput.addEventListener("change", () => {
  clearError();
  const file = imageInput.files && imageInput.files[0];
  if (!file) return;

  if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
    showError("Please choose a JPG, PNG, WebP or GIF image.");
    imageInput.value = "";
    return;
  }

  releaseImageUrl();
  imageUrl = URL.createObjectURL(file);
  image.onload = () => {
    image.hidden = false;
    imagePosition = { x: 50, y: 50 };
    rotationSlider.value = "0";
    applyImagePosition();
    image.style.opacity = Number(opacitySlider.value) / 100;
    updateImageSize();
    updateImageRotation();
    controls.hidden = false;
    resetButton.disabled = false;
  };
  image.onerror = () => {
    releaseImageUrl();
    image.removeAttribute("src");
    showError("That image could not be opened. Try a different JPG, PNG, WebP or GIF.");
  };
  image.src = imageUrl;
  imageInput.value = "";
});

opacitySlider.addEventListener("input", () => {
  const opacity = Number(opacitySlider.value);
  image.style.opacity = opacity / 100;
  opacityValue.value = `${opacity}%`;
});

sizeSlider.addEventListener("input", updateImageSize);
rotationSlider.addEventListener("input", updateImageRotation);

image.addEventListener("pointerdown", (event) => {
  if (image.hidden) return;
  event.preventDefault();
  image.setPointerCapture(event.pointerId);
  const bounds = canvas.getBoundingClientRect();
  dragStart = {
    pointerX: event.clientX,
    pointerY: event.clientY,
    imageX: imagePosition.x,
    imageY: imagePosition.y,
    canvasWidth: bounds.width,
    canvasHeight: bounds.height
  };
});

image.addEventListener("pointermove", (event) => {
  if (!dragStart) return;
  const deltaX = (event.clientX - dragStart.pointerX) / dragStart.canvasWidth * 100;
  const deltaY = (event.clientY - dragStart.pointerY) / dragStart.canvasHeight * 100;
  imagePosition = {
    x: Math.max(0, Math.min(100, dragStart.imageX + deltaX)),
    y: Math.max(0, Math.min(100, dragStart.imageY + deltaY))
  };
  applyImagePosition();
});

function stopDragging() {
  dragStart = null;
}

image.addEventListener("pointerup", stopDragging);
image.addEventListener("pointercancel", stopDragging);
image.addEventListener("lostpointercapture", stopDragging);

resetButton.addEventListener("click", () => {
  releaseImageUrl();
  image.hidden = true;
  image.removeAttribute("src");
  canvas.classList.remove("has-image");
  controls.hidden = true;
  resetButton.disabled = true;
  imagePosition = { x: 50, y: 50 };
  imageInput.value = "";
  clearError();
});

cameraButton.addEventListener("click", toggleCamera);
horizontalFlipButton.addEventListener("click", () => {
  flipHorizontal = !flipHorizontal;
  updateCameraView();
});
verticalFlipButton.addEventListener("click", () => {
  flipVertical = !flipVertical;
  updateCameraView();
});
cameraZoomSlider.addEventListener("input", () => {
  cameraZoom = Number(cameraZoomSlider.value) / 100;
  cameraZoomValue.value = `${cameraZoomSlider.value}%`;
  updateCameraView();
});

window.addEventListener("beforeunload", () => {
  if (cameraStream) cameraStream.getTracks().forEach((track) => track.stop());
  releaseImageUrl();
});
