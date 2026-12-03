
// Get the elements from teacher.html
const sessionContainer = document.getElementById('sessionContainer');
const video = document.getElementById('interactive-video');
const message = document.getElementById('message');

// Create the access code input and button
sessionContainer.innerHTML = `
    <h2>Load a Lesson</h2>
    <input type="text" id="access-code" placeholder="Enter Access Code">
    <button id="load-button">Load Lesson</button>
`;

// Get the input and button
const accessCodeInput = document.getElementById('access-code');
const loadButton = document.getElementById('load-button');

// Run this code when the teacher clicks Load Lesson
loadButton.addEventListener('click', function() {

    // Get the access code entered by the teacher
    const accessCode = accessCodeInput.value.trim().toUpperCase();

    // Make sure the teacher entered something
    if (accessCode === "") {
        message.textContent = "Please enter an access code.";
        return;
    }

    // Ask the server to find the video for this access code
    fetch('/videos/' + accessCode)
        .then(response => {

            // Check if the server found the video
            if (!response.ok) {
                throw new Error("Lesson not found");
            }

            return response.json();
        })

        // Get the video URL from the server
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

            // Load the video if we found an ID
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
            message.textContent = "Could not find this lesson. Check the access code.";
        });
});
