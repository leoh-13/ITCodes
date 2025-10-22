//---------------History------------


//----------------------Feedback-----------

document.getElementById("submitFeedback").addEventListener("click", function () {


    const feedbackMessage = document.getElementById("feedbackMessage").value.trim();
    const feedbackResponse = document.getElementById("feedbackResponse");

    // Clear previous messages
    feedbackResponse.style.display = "none";
    feedbackResponse.textContent = "";

    if (feedbackMessage === "") {
        // Show error message if textarea is empty
        feedbackResponse.style.display = "block";
        feedbackResponse.style.color = "red";
        feedbackResponse.textContent = "Please enter your feedback before submitting.";
    } else {
        // Show success message
        feedbackResponse.style.display = "block";
        feedbackResponse.style.color = "green";
        feedbackResponse.textContent = "Thank you for your feedback!";
        
        // Clear the textarea
        document.getElementById("feedbackMessage").value = "";

        // Optional: Send feedback to the server (if backend is implemented)
        // Example: Use fetch() or XMLHttpRequest to send data to the server
    }
});

