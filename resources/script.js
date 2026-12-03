
const loadBtn = document.getElementById('load-url-button');
const videoContainer = document.getElementById('interactive-video');
const accessCodeDisplay = document.getElementById('access-code');
const passwordInput = document.getElementById('password-input');

loadBtn.addEventListener('click', function() {
    const pastedUrl = document.getElementById('url-input').value.trim();
    const password = passwordInput.value.trim();

    if (pastedUrl === "") {
        alert("Please paste a URL first!");
        return;
    }

    if (password === "") {
        alert("Please enter a password!");
        return;
    }

    let videoId = "";

    if (pastedUrl.includes("watch?v=")) {
        videoId = pastedUrl.split("watch?v=")[1].split("&")[0];
    }
    else if (pastedUrl.includes("youtu.be/")) {
        videoId = pastedUrl.split("youtu.be/")[1].split("?")[0];
    }
    else if (pastedUrl.includes("/embed/")) {
        videoId = pastedUrl.split("/embed/")[1].split("?")[0];
    }

    if (videoId) {
        videoContainer.src = "https://www.youtube.com/embed/" + videoId;
    }
    else {
        alert("Please enter a valid YouTube URL!");
        return;
    }

    fetch('/videos/create', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            videoUrl: pastedUrl,
            password: password
        })
    })
    .then(response => {
        if (!response.ok) {
            throw new Error("Could not create lesson.");
        }
        return response.json();
    })
    .then(data => {
        accessCodeDisplay.textContent = "Access Code: " + data.accessCode;
    })
    .catch(error => {
        alert("Couldn't create lesson. Please try again.");
        console.log(error);
    });

});
