// ============================================================
// BASIC ELEMENTS
// ============================================================

const imageInput = document.getElementById("imageInput");
const leafPreview = document.getElementById("leafPreview");
const imagePlaceholder = document.getElementById("imagePlaceholder");

const analyzeButton = document.getElementById("analyzeButton");
const loadingMessage = document.getElementById("loadingMessage");

const waitingResult = document.getElementById("waitingResult");
const resultContent = document.getElementById("resultContent");


// ============================================================
// CAMERA ELEMENTS
// ============================================================

const imagePreviewContainer =
    document.getElementById("imagePreviewContainer");

const cameraContainer =
    document.getElementById("cameraContainer");

const cameraVideo =
    document.getElementById("cameraVideo");

const cameraCanvas =
    document.getElementById("cameraCanvas");

const openCameraButton =
    document.getElementById("openCameraButton");

const cameraControls =
    document.getElementById("cameraControls");

const captureButton =
    document.getElementById("captureButton");

const closeCameraButton =
    document.getElementById("closeCameraButton");


// ============================================================
// MAIN RESULT ELEMENTS
// ============================================================

const disease = document.getElementById("disease");
const confidence = document.getElementById("confidence");
const affectedArea = document.getElementById("affectedArea");

const healthScore = document.getElementById("healthScore");
const healthBar = document.getElementById("healthBar");

const severity = document.getElementById("severity");
const status = document.getElementById("status");

const lastScan = document.getElementById("lastScan");
const plantStatus = document.getElementById("plantStatus");
const currentDate = document.getElementById("currentDate");


// ============================================================
// FARMER ALERT ELEMENTS
// ============================================================

const farmerAlert =
    document.getElementById("farmerAlert");

const farmerAlertHeading =
    document.getElementById("farmerAlertHeading");

const farmerAlertTitle =
    document.getElementById("farmerAlertTitle");

const farmerAffectedArea =
    document.getElementById("farmerAffectedArea");

const farmerSeverity =
    document.getElementById("farmerSeverity");


// ============================================================
// LANGUAGE BUTTONS
// ============================================================

const englishButton =
    document.getElementById("englishButton");

const hindiButton =
    document.getElementById("hindiButton");


// ============================================================
// LABELS
// ============================================================

const affectedAreaLabel =
    document.getElementById("affectedAreaLabel");

const severityLabel =
    document.getElementById("severityLabel");

const aboutDiseaseHeading =
    document.getElementById("aboutDiseaseHeading");

const causeLabel =
    document.getElementById("causeLabel");

const symptomsLabel =
    document.getElementById("symptomsLabel");

const spreadLabel =
    document.getElementById("spreadLabel");

const conditionsLabel =
    document.getElementById("conditionsLabel");

const actionsHeading =
    document.getElementById("actionsHeading");

const sprayHeading =
    document.getElementById("sprayHeading");

const additionalActionHeading =
    document.getElementById("additionalActionHeading");

const warningHeading =
    document.getElementById("warningHeading");


// ============================================================
// FARMER CONTENT
// ============================================================

const farmerMessageSection =
    document.getElementById("farmerMessageSection");

const farmerMessage =
    document.getElementById("farmerMessage");

const aboutDiseaseSection =
    document.getElementById("aboutDiseaseSection");

const causeText =
    document.getElementById("causeText");

const symptomsText =
    document.getElementById("symptomsText");

const spreadText =
    document.getElementById("spreadText");

const conditionsText =
    document.getElementById("conditionsText");

const actionsList =
    document.getElementById("actionsList");

const lowMessageSection =
    document.getElementById("lowMessageSection");

const lowMessage =
    document.getElementById("lowMessage");

const spraySection =
    document.getElementById("spraySection");

const sprayList =
    document.getElementById("sprayList");

const additionalActionSection =
    document.getElementById("additionalActionSection");

const additionalActionText =
    document.getElementById("additionalActionText");

const farmerWarning =
    document.getElementById("farmerWarning");


// ============================================================
// STORED DATA
// ============================================================

let selectedImageFile = null;
let cameraStream = null;
let latestResult = null;
let currentLanguage = "en";


// ============================================================
// CURRENT DATE
// ============================================================

const today = new Date();

if (currentDate) {
    currentDate.textContent = today.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );
}


// ============================================================
// RESET OLD RESULT
// ============================================================

function resetResultDisplay() {

    latestResult = null;

    waitingResult.classList.remove("hidden");
    resultContent.classList.add("hidden");
    farmerAlert.classList.add("hidden");

    loadingMessage.textContent = "";

    plantStatus.textContent = "Waiting";
}


// ============================================================
// SELECT IMAGE FROM DEVICE
// ============================================================

imageInput.addEventListener(
    "change",
    function () {

        const file = imageInput.files[0];

        if (!file) {
            return;
        }

        stopCamera();

        selectedImageFile = file;

        const imageURL =
            URL.createObjectURL(file);

        leafPreview.src = imageURL;

        leafPreview.style.display =
            "block";

        imagePlaceholder.style.display =
            "none";

        imagePreviewContainer.classList.remove(
            "hidden"
        );

        resetResultDisplay();
    }
);


// ============================================================
// OPEN CAMERA - ANDROID + LAPTOP
// ============================================================

openCameraButton.addEventListener(
    "click",
    async function () {

        try {

            stopCamera();

            // ====================================================
            // ANDROID APP - USE CAPACITOR NATIVE CAMERA
            // ====================================================

            const isNativeApp =
                window.Capacitor &&
                typeof window.Capacitor.isNativePlatform === "function" &&
                window.Capacitor.isNativePlatform();

            if (isNativeApp) {

                const Camera =
                    window.Capacitor.Plugins.Camera;

                if (!Camera) {
                    throw new Error(
                        "Native camera plugin is not available."
                    );
                }

                const permissions =
                    await Camera.requestPermissions({
                        permissions: ["camera"]
                    });

                if (permissions.camera !== "granted") {

                    alert(
                        "Camera permission is required to capture a tomato leaf image."
                    );

                    return;
                }

                const photo =
                    await Camera.getPhoto({
                        quality: 90,
                        allowEditing: false,
                        resultType: "uri",
                        source: "camera",
                        saveToGallery: false
                    });

                if (!photo || !photo.webPath) {
                    return;
                }

                const imageResponse =
                    await fetch(photo.webPath);

                const blob =
                    await imageResponse.blob();

                selectedImageFile =
                    new File(
                        [blob],
                        `camera_leaf_${Date.now()}.jpg`,
                        {
                            type:
                                blob.type ||
                                "image/jpeg"
                        }
                    );

                leafPreview.src =
                    URL.createObjectURL(
                        selectedImageFile
                    );

                leafPreview.style.display =
                    "block";

                imagePlaceholder.style.display =
                    "none";

                imagePreviewContainer.classList.remove(
                    "hidden"
                );

                resetResultDisplay();

                loadingMessage.textContent =
                    "Leaf captured successfully. Click Analyze Leaf.";

                return;
            }


            // ====================================================
            // LAPTOP / WEB BROWSER - USE WEBCAM
            // ====================================================

            if (
                !navigator.mediaDevices ||
                !navigator.mediaDevices.getUserMedia
            ) {

                alert(
                    "Camera access is not supported by this browser."
                );

                return;
            }

            cameraStream =
                await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: {
                            ideal: "environment"
                        }
                    },
                    audio: false
                });

            cameraVideo.srcObject =
                cameraStream;

            imagePreviewContainer.classList.add(
                "hidden"
            );

            cameraContainer.classList.remove(
                "hidden"
            );

            cameraControls.classList.remove(
                "hidden"
            );

            loadingMessage.textContent =
                "Camera opened. Position the tomato leaf clearly and capture it.";

        }

        catch (error) {

            console.error(
                "Camera error:",
                error
            );

            if (
                error.name === "NotAllowedError" ||
                error.name === "PermissionDeniedError"
            ) {

                alert(
                    "Camera permission was denied. Please allow camera access and try again."
                );

            } else if (
                error.name === "NotFoundError"
            ) {

                alert(
                    "No camera was found on this device."
                );

            } else if (
                error.message &&
                error.message
                    .toLowerCase()
                    .includes("cancel")
            ) {

                // User cancelled native camera.
                return;

            } else {

                alert(
                    "Unable to open camera.\n\n" +
                    "Error: " +
                    error.message
                );
            }
        }
    }
);


// ============================================================
// CAPTURE CAMERA IMAGE
// ============================================================

captureButton.addEventListener(
    "click",
    function () {

        if (
            !cameraStream ||
            !cameraVideo.videoWidth ||
            !cameraVideo.videoHeight
        ) {

            alert(
                "Camera is not ready yet. Please wait a moment and try again."
            );

            return;
        }

        cameraCanvas.width =
            cameraVideo.videoWidth;

        cameraCanvas.height =
            cameraVideo.videoHeight;

        const context =
            cameraCanvas.getContext("2d");

        context.drawImage(
            cameraVideo,
            0,
            0,
            cameraCanvas.width,
            cameraCanvas.height
        );

        cameraCanvas.toBlob(
            function (blob) {

                if (!blob) {

                    alert(
                        "Could not capture the image. Please try again."
                    );

                    return;
                }

                selectedImageFile =
                    new File(
                        [blob],
                        `camera_leaf_${Date.now()}.jpg`,
                        {
                            type: "image/jpeg"
                        }
                    );

                const capturedURL =
                    URL.createObjectURL(blob);

                leafPreview.src =
                    capturedURL;

                leafPreview.style.display =
                    "block";

                imagePlaceholder.style.display =
                    "none";

                stopCamera();

                imagePreviewContainer.classList.remove(
                    "hidden"
                );

                resetResultDisplay();

                loadingMessage.textContent =
                    "Leaf captured successfully. Click Analyze Leaf.";

            },
            "image/jpeg",
            0.92
        );
    }
);


// ============================================================
// CLOSE CAMERA BUTTON
// ============================================================

closeCameraButton.addEventListener(
    "click",
    function () {

        stopCamera();

        imagePreviewContainer.classList.remove(
            "hidden"
        );

        loadingMessage.textContent = "";
    }
);


// ============================================================
// STOP CAMERA
// ============================================================

function stopCamera() {

    if (cameraStream) {

        cameraStream
            .getTracks()
            .forEach(
                function (track) {
                    track.stop();
                }
            );

        cameraStream = null;
    }

    if (cameraVideo) {
        cameraVideo.srcObject = null;
    }

    cameraContainer.classList.add(
        "hidden"
    );

    cameraControls.classList.add(
        "hidden"
    );
}


// ============================================================
// LANGUAGE BUTTONS
// ============================================================

englishButton.addEventListener(
    "click",
    function () {

        currentLanguage = "en";

        updateLanguageButtons();

        displayFarmerAlert();
    }
);


hindiButton.addEventListener(
    "click",
    function () {

        currentLanguage = "hi";

        updateLanguageButtons();

        displayFarmerAlert();
    }
);


// ============================================================
// LANGUAGE BUTTON STYLE
// ============================================================

function updateLanguageButtons() {

    englishButton.classList.remove(
        "active"
    );

    hindiButton.classList.remove(
        "active"
    );

    if (currentLanguage === "en") {

        englishButton.classList.add(
            "active"
        );

    } else {

        hindiButton.classList.add(
            "active"
        );
    }
}


// ============================================================
// LANGUAGE LABELS
// ============================================================

function updateLanguageLabels() {

    if (currentLanguage === "hi") {

        farmerAlertHeading.textContent =
            "⚠️ किसान चेतावनी";

        affectedAreaLabel.textContent =
            "प्रभावित क्षेत्र:";

        severityLabel.textContent =
            "गंभीरता:";

        aboutDiseaseHeading.textContent =
            "📖 रोग विवरण";

        causeLabel.textContent =
            "कारण:";

        symptomsLabel.textContent =
            "लक्षण:";

        spreadLabel.textContent =
            "फैलाव:";

        conditionsLabel.textContent =
            "अनुकूल परिस्थितियाँ:";

        actionsHeading.textContent =
            "🌱 आपको क्या करना चाहिए?";

        sprayHeading.textContent =
            "🧴 अनुशंसित छिड़काव";

        additionalActionHeading.textContent =
            "⚠️ अतिरिक्त उपाय";

        warningHeading.textContent =
            "महत्वपूर्ण:";

    } else {

        farmerAlertHeading.textContent =
            "⚠️ FARMER ALERT";

        affectedAreaLabel.textContent =
            "Affected Area:";

        severityLabel.textContent =
            "Severity:";

        aboutDiseaseHeading.textContent =
            "📖 About the Disease";

        causeLabel.textContent =
            "Cause:";

        symptomsLabel.textContent =
            "Symptoms:";

        spreadLabel.textContent =
            "Spread:";

        conditionsLabel.textContent =
            "Favorable Conditions:";

        actionsHeading.textContent =
            "🌱 What Should You Do?";

        sprayHeading.textContent =
            "🧴 Recommended Spray";

        additionalActionHeading.textContent =
            "⚠️ Additional Action";

        warningHeading.textContent =
            "Important:";
    }
}


// ============================================================
// DISPLAY FARMER ALERT
// ============================================================

function displayFarmerAlert() {

    if (!latestResult) {
        return;
    }

    updateLanguageLabels();

    const farmerInfo =
        latestResult.farmer_info;


    // ========================================================
    // FARMER INFO NOT AVAILABLE
    // ========================================================

    if (
        !farmerInfo ||
        farmerInfo.available !== true
    ) {

        farmerAlert.classList.remove(
            "hidden"
        );

        farmerAlertTitle.textContent =
            currentLanguage === "hi"
                ? "परिणाम अनिश्चित है"
                : "Prediction Uncertain";

        farmerAffectedArea.textContent =
            `${Number(
                latestResult.affected_area_percent || 0
            ).toFixed(2)}%`;

        farmerSeverity.textContent =
            latestResult.severity || "--";

        farmerMessageSection.classList.remove(
            "hidden"
        );

        farmerMessage.textContent =
            currentLanguage === "hi"
                ? (
                    "AI का विश्वास कम है। "
                    + "कृपया पत्ती की साफ और स्पष्ट तस्वीर लेकर "
                    + "फिर से जांच करें।"
                )
                : (
                    "AI prediction confidence is low. "
                    + "Please capture a clearer tomato leaf "
                    + "image and analyze it again."
                );

        aboutDiseaseSection.classList.add(
            "hidden"
        );

        lowMessageSection.classList.add(
            "hidden"
        );

        spraySection.classList.add(
            "hidden"
        );

        additionalActionSection.classList.add(
            "hidden"
        );

        actionsList.innerHTML = "";

        farmerWarning.textContent =
            currentLanguage === "hi"
                ? "स्पष्ट परिणाम मिलने से पहले किसी उपचार का निर्णय न लें।"
                : "Do not make a treatment decision until a clear prediction is available.";

        return;
    }


    // ========================================================
    // LANGUAGE DATA
    // ========================================================

    const languageData =
        farmerInfo.languages
            ? farmerInfo.languages[currentLanguage]
            : null;

    if (!languageData) {

        console.warn(
            "Language information is not available:",
            currentLanguage
        );

        return;
    }


    farmerAlert.classList.remove(
        "hidden"
    );


    // ========================================================
    // ALERT SUMMARY
    // ========================================================

    farmerAlertTitle.textContent =
        languageData.alert_title ||
        languageData.disease_name ||
        latestResult.prediction ||
        "Plant Analysis";

    farmerAffectedArea.textContent =
        `${Number(
            latestResult.affected_area_percent || 0
        ).toFixed(2)}%`;

    farmerSeverity.textContent =
        latestResult.severity || "--";


    // ========================================================
    // HEALTHY
    // ========================================================

    if (
        latestResult.prediction === "Healthy"
    ) {

        aboutDiseaseSection.classList.add(
            "hidden"
        );

        lowMessageSection.classList.add(
            "hidden"
        );

        spraySection.classList.add(
            "hidden"
        );

        additionalActionSection.classList.add(
            "hidden"
        );

        farmerMessageSection.classList.remove(
            "hidden"
        );

        let healthyMessage =
            languageData.message || "";

        if (languageData.treatment) {

            healthyMessage +=
                ` ${languageData.treatment}`;
        }

        farmerMessage.textContent =
            healthyMessage;

        displayActions(
            languageData.actions || []
        );

        farmerWarning.textContent =
            languageData.warning || "";

        return;
    }


    // ========================================================
    // DISEASE
    // ========================================================

    farmerMessageSection.classList.add(
        "hidden"
    );

    aboutDiseaseSection.classList.remove(
        "hidden"
    );

    const about =
        languageData.about || {};

    causeText.textContent =
        about.cause || "--";

    symptomsText.textContent =
        about.symptoms || "--";

    spreadText.textContent =
        about.spread || "--";

    conditionsText.textContent =
        about.favorable_conditions || "--";


    // ========================================================
    // ACTIONS
    // ========================================================

    displayActions(
        languageData.actions || []
    );


    // ========================================================
    // LOW
    // ========================================================

    if (
        String(
            latestResult.severity || ""
        ).toUpperCase() === "LOW"
    ) {

        lowMessageSection.classList.remove(
            "hidden"
        );

        lowMessage.textContent =
            languageData.message ||
            (
                currentLanguage === "hi"
                    ? (
                        "प्रभावित क्षेत्र 10% से कम है। "
                        + "अभी स्प्रे की सलाह नहीं दी जाती।"
                    )
                    : (
                        "Affected area is below 10%. "
                        + "No spray is recommended at this stage."
                    )
            );

        spraySection.classList.add(
            "hidden"
        );

        sprayList.innerHTML = "";

        additionalActionSection.classList.add(
            "hidden"
        );
    }


    // ========================================================
    // MODERATE / HIGH
    // ========================================================

    else {

        lowMessageSection.classList.add(
            "hidden"
        );

        const sprays =
            languageData.sprays || [];

        if (sprays.length > 0) {

            spraySection.classList.remove(
                "hidden"
            );

            displaySprays(
                sprays
            );

        } else {

            spraySection.classList.add(
                "hidden"
            );

            sprayList.innerHTML = "";
        }


        if (
            languageData.additional_action
        ) {

            additionalActionSection.classList.remove(
                "hidden"
            );

            additionalActionText.textContent =
                languageData.additional_action;

        } else {

            additionalActionSection.classList.add(
                "hidden"
            );

            additionalActionText.textContent = "";
        }
    }


    // ========================================================
    // WARNING
    // ========================================================

    farmerWarning.textContent =
        languageData.warning || "";
}


// ============================================================
// DISPLAY ACTIONS
// ============================================================

function displayActions(actions) {

    actionsList.innerHTML = "";

    if (!Array.isArray(actions)) {
        return;
    }

    actions.forEach(
        function (action) {

            const li =
                document.createElement("li");

            li.textContent =
                action;

            actionsList.appendChild(
                li
            );
        }
    );
}


// ============================================================
// DISPLAY SPRAYS
// ============================================================

function displaySprays(sprays) {

    sprayList.innerHTML = "";

    if (!Array.isArray(sprays)) {
        return;
    }

    sprays.forEach(
        function (spray, index) {

            const card =
                document.createElement("div");

            card.className =
                "spray-card";


            const title =
                document.createElement("h5");

            title.textContent =
                `${index + 1}. ${spray.name || "Spray"}`;


            const ingredient =
                document.createElement("p");

            ingredient.className =
                "spray-ingredient";

            ingredient.innerHTML =
                currentLanguage === "hi"
                    ? (
                        "<strong>सक्रिय घटक:</strong> "
                        + (
                            spray.active_ingredient ||
                            "--"
                        )
                    )
                    : (
                        "<strong>Active Ingredient:</strong> "
                        + (
                            spray.active_ingredient ||
                            "--"
                        )
                    );


            const instructions =
                document.createElement("p");

            instructions.textContent =
                spray.instructions || "";


            card.appendChild(
                title
            );

            card.appendChild(
                ingredient
            );

            card.appendChild(
                instructions
            );


            if (spray.url) {

                const link =
                    document.createElement("a");

                link.href =
                    spray.url;

                link.target =
                    "_blank";

                link.rel =
                    "noopener noreferrer";

                link.className =
                    "spray-link";

                link.textContent =
                    currentLanguage === "hi"
                        ? "स्प्रे की जानकारी देखें"
                        : "View Spray Information";

                card.appendChild(
                    link
                );
            }


            sprayList.appendChild(
                card
            );
        }
    );
}


// ============================================================
// ANALYZE IMAGE
// ============================================================

analyzeButton.addEventListener(
    "click",
    async function () {

        // ====================================================
        // CHECK SELECTED/CAPTURED IMAGE
        // ====================================================

        if (!selectedImageFile) {

            alert(
                "Please select or capture a tomato leaf image first."
            );

            return;
        }


        stopCamera();


        // ====================================================
        // LOADING
        // ====================================================

        analyzeButton.disabled =
            true;

        analyzeButton.textContent =
            "Analyzing...";

        loadingMessage.textContent =
            "AI is analyzing the tomato leaf...";


        // ====================================================
        // FORM DATA
        // ====================================================

        const formData =
            new FormData();

        formData.append(
            "file",
            selectedImageFile
        );


        try {

            // =================================================
            // SEND TO FASTAPI
            // =================================================

            const response =
                await fetch(
                    "  https://broke-easter-chapel-floppy.trycloudflare.com/upload",
                    {
                        method: "POST",
                        body: formData
                    }
                );


            const data =
                await response.json();


            console.log(
                "API RESPONSE:",
                data
            );


            // =================================================
            // API ERROR
            // =================================================

            if (
                !response.ok ||
                data.error
            ) {

                throw new Error(
                    data.error ||
                    data.detail ||
                    "Unable to analyze image."
                );
            }


            // =================================================
            // CHECK PREDICTION
            // =================================================

            if (
                data.prediction === undefined ||
                data.prediction === null
            ) {

                console.error(
                    "Prediction missing from API response:",
                    data
                );

                throw new Error(
                    "The API response does not contain a prediction."
                );
            }


            // =================================================
            // SAVE RESULT
            // =================================================

            latestResult =
                data;

            currentLanguage =
                "en";

            updateLanguageButtons();


            // =================================================
            // AFFECTED AREA
            // =================================================

            let affected =
                Number(
                    data.affected_area_percent
                );

            if (!Number.isFinite(affected)) {
                affected = 0;
            }


            // =================================================
            // HEALTH SCORE
            // =================================================

            let calculatedHealth;

            if (
                data.health_score_percent !== undefined &&
                data.health_score_percent !== null
            ) {

                calculatedHealth =
                    Number(
                        data.health_score_percent
                    );

            } else {

                calculatedHealth =
                    Math.max(
                        0,
                        Math.min(
                            100,
                            100 - affected
                        )
                    );
            }

            if (!Number.isFinite(calculatedHealth)) {
                calculatedHealth = 0;
            }


            // =================================================
            // MAIN RESULTS
            // =================================================

            const predictionText =
                String(
                    data.prediction || "Unknown"
                ).replace(
                    /_/g,
                    " "
                );

            disease.textContent =
                predictionText;


            const confidenceValue =
                Number(
                    data.confidence
                );

            confidence.textContent =
                Number.isFinite(confidenceValue)
                    ? `${confidenceValue.toFixed(2)}%`
                    : "--";


            affectedArea.textContent =
                `${affected.toFixed(2)}%`;


            healthScore.textContent =
                `${calculatedHealth.toFixed(2)}%`;


            healthBar.style.width =
                `${Math.max(
                    0,
                    Math.min(
                        100,
                        calculatedHealth
                    )
                )}%`;


            severity.textContent =
                data.severity || "--";


            status.textContent =
                data.status || "--";


            // =================================================
            // SEVERITY STYLE
            // =================================================

            severity.classList.remove(
                "severity-low",
                "severity-moderate",
                "severity-high"
            );


            const severityValue =
                String(
                    data.severity || ""
                ).toUpperCase();


            if (
                severityValue === "LOW" ||
                severityValue === "VERY LOW"
            ) {

                severity.classList.add(
                    "severity-low"
                );

            } else if (
                severityValue === "MODERATE"
            ) {

                severity.classList.add(
                    "severity-moderate"
                );

            } else if (
                severityValue === "HIGH"
            ) {

                severity.classList.add(
                    "severity-high"
                );
            }


            // =================================================
            // SUMMARY CARDS
            // =================================================

            const now =
                new Date();


            lastScan.textContent =
                now.toLocaleTimeString(
                    [],
                    {
                        hour: "2-digit",
                        minute: "2-digit"
                    }
                );


            plantStatus.textContent =
                data.status || "Analyzed";


            // =================================================
            // SHOW RESULTS
            // =================================================

            waitingResult.classList.add(
                "hidden"
            );


            resultContent.classList.remove(
                "hidden"
            );


            displayFarmerAlert();


            loadingMessage.textContent =
                "Analysis completed successfully.";
        }


        catch (error) {

            console.error(
                "ANALYSIS ERROR:",
                error
            );

            loadingMessage.textContent =
                `Error: ${error.message}`;

            alert(
                `Analysis failed.\n\n` +
                `Error name: ${error.name}\n` +
                `Error message: ${error.message}`
            );
        }


        finally {

            analyzeButton.disabled =
                false;

            analyzeButton.textContent =
                "Analyze Leaf";
        }
    }
);


// ============================================================
// STOP CAMERA WHEN PAGE CLOSES
// ============================================================

window.addEventListener(
    "beforeunload",
    function () {

        stopCamera();
    }
);