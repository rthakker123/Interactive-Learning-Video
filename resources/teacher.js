
// Get the elements from teacher.html
const video = document.getElementById('interactive-video');
const message = document.getElementById('message');

const accessCodeInput = document.getElementById('access-code');
const passwordInput = document.getElementById('teacher-password');
const loadButton = document.getElementById('load-button');

// Run this code when the teacher clicks Load Lesson
loadButton.addEventListener('click', function() {

    // Get the access code and password
    const accessCode = accessCodeInput.value.trim().toUpperCase();
    const password = passwordInput.value;

    // Make sure both fields are filled in
    if (accessCode === "" || password === "") {
        message.textContent = "Enter your access code and password.";
        return;
    }

    message.textContent = "Checking password...";

    // Verify the teacher's password
    fetch('/videos/verify-teacher', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            accessCode: accessCode,
            password: password
        })
    })

    .then(response => {

        if (!response.ok) {
            throw new Error("Incorrect access code or password.");
        }

        return response.json();
    })

    // If the password is correct, load the lesson
    .then(data => {

        message.textContent = "Password accepted! Loading lesson...";

        return fetch('/videos/' + encodeURIComponent(accessCode));
    })

    .then(response => {

        if (!response.ok) {
            throw new Error("Lesson not found.");
        }

        return response.json();
    })

    // Get the video URL
    .then(data => {

        const videoUrl = data.videoUrl;
        let videoId = "";

        // Find the YouTube video ID
        if (videoUrl.includes("watch?v=")) {
            videoId = videoUrl.split("watch?v=")[1].split("&")[0];
        }
        else if (videoUrl.includes("youtu.be/")) {
            videoId = videoUrl.split("youtu.be/")[1].split("?")[0];
        }
        else if (videoUrl.includes("/embed/")) {
            videoId = videoUrl.split("/embed/")[1].split("?")[0];
        }

        // Load the video
        if (videoId !== "") {

            video.src = "https://www.youtube.com/embed/" + videoId;

            message.textContent = "Lesson loaded successfully!";

            document.getElementById('videoUrlContainer').textContent =
                "Access Code: " + accessCode;

        }
        else {
            message.textContent = "Invalid YouTube URL.";
        }

    })

    // Show an error if something goes wrong
    .catch(error => {
        message.textContent = error.message;
    });

});
