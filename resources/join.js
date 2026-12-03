
const joinButton = document.getElementById('join-button');
const accessCodeInput = document.getElementById('access-code');
const message = document.getElementById('message');

joinButton.addEventListener('click', function() {

    const accessCode = accessCodeInput.value.trim().toUpperCase();

    // Check if the student entered a code
    if (accessCode === "") {
        message.textContent = "Please enter an access code.";
        return;
    }

    // Show that the code is being checked
    message.textContent = "Checking access code...";
    joinButton.disabled = true;

    // Check the code with the server
    fetch('/videos/' + encodeURIComponent(accessCode))
        .then(response => {

            if (!response.ok) {
                throw new Error("Invalid access code.");
            }

            return response.json();
        })
        .then(data => {

            // Open the student lesson page
            window.location.href = "student.html?code=" + encodeURIComponent(accessCode);

        })
        .catch(error => {

            message.textContent = "Invalid access code. Please try again.";
            joinButton.disabled = false;

        });
});
