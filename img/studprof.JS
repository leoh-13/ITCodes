document.addEventListener("DOMContentLoaded", () => {
    const editButton = document.querySelector(".edit");
    const cancelEditButton = document.querySelector(".cancel-edit");
    const saveButton = document.getElementById("save-profile");
    const changePasswordButton = document.querySelector(".change-password");
    const profilePic = document.getElementById("profile-pic");
    const fileInput = document.getElementById("file-input");
    const profilePicButtons = document.getElementById("profile-pic-buttons");
    const savePicButton = document.getElementById("save-pic");
    const cancelPicButton = document.getElementById("cancel-pic");
    const modal = document.getElementById("password-modal");
    const closeModal = document.querySelector(".close");
    const cancelPasswordButton = document.getElementById("cancel-password");

    let tempProfilePic = null;

    // Edit Profile
    editButton.addEventListener("click", () => {
        const editableFields = document.querySelectorAll(".editable");
        editableFields.forEach(field => {
            const input = document.createElement("input");
            input.type = "text";
            input.value = field.textContent;
            input.dataset.field = field.dataset.field;
            field.replaceWith(input);
        });
        editButton.style.display = "none";
        cancelEditButton.style.display = "inline-block";
        saveButton.style.display = "inline-block";
    });

    // Cancel Edit Profile
    cancelEditButton.addEventListener("click", () => {
        const inputs = document.querySelectorAll("input[data-field]");
        inputs.forEach(input => {
            const span = document.createElement("span");
            span.className = "editable";
            span.dataset.field = input.dataset.field;
            span.textContent = input.value;
            input.replaceWith(span);
        });
        cancelEditButton.style.display = "none";
        saveButton.style.display = "none";
        editButton.style.display = "inline-block";
    });

    // Save Profile
    saveButton.addEventListener("click", () => {
        const inputs = document.querySelectorAll("input[data-field]");
        inputs.forEach(input => {
            const span = document.createElement("span");
            span.className = "editable";
            span.dataset.field = input.dataset.field;
            span.textContent = input.value;
            input.replaceWith(span);
        });
        saveButton.style.display = "none";
        cancelEditButton.style.display = "none";
        editButton.style.display = "inline-block";
    });

    // Profile Picture Update
    profilePic.addEventListener("click", () => {
        fileInput.click();
    });

    fileInput.addEventListener("change", (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                tempProfilePic = profilePic.querySelector("img").src; // Save current pic temporarily
                profilePic.querySelector("img").src = e.target.result;
                profilePicButtons.style.display = "block";
            };
            reader.readAsDataURL(file);
        }
    });

    savePicButton.addEventListener("click", () => {
        profilePicButtons.style.display = "none";
        tempProfilePic = null; // Clear temp pic
    });

    cancelPicButton.addEventListener("click", () => {
        profilePic.querySelector("img").src = tempProfilePic; // Revert to original pic
        profilePicButtons.style.display = "none";
        tempProfilePic = null;
    });

    // Change Password
    changePasswordButton.addEventListener("click", () => {
        modal.style.display = "flex";
    });

    closeModal.addEventListener("click", () => {
        modal.style.display = "none";
    });

    cancelPasswordButton.addEventListener("click", () => {
        modal.style.display = "none";
    });
});