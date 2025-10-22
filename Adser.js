const addStudentForm = document.getElementById('add-student-form');
const addStudentMessage = document.getElementById('add-student-message');

addStudentForm.addEventListener('submit', function(e) {
  e.preventDefault();

  const formData = new FormData(addStudentForm);

  fetch('add_student.php', {
    method: 'POST',
    body: formData
  })
  .then(res => res.text())
  .then(data => {
    if (addStudentMessage) addStudentMessage.innerText = data;
    addStudentForm.reset();
  })
  .catch(err => {
    if (addStudentMessage) addStudentMessage.innerText = 'Error: ' + err;
    console.error('addStudent error', err);
  });
});

document.addEventListener('DOMContentLoaded', function () {
  // support both possible form ids (legacy or new)
  const addStudentForm = document.getElementById('add-student-form') || document.getElementById('create-student-form');
  const addStudentMessage = document.getElementById('add-student-message') || document.getElementById('create-student-message');

  if (!addStudentForm) return; // nothing to do on this page

  addStudentForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const formData = new FormData(addStudentForm);

    fetch('add_student.php', {
      method: 'POST',
      body: formData
    })
    .then(res => res.text())
    .then(data => {
      if (addStudentMessage) addStudentMessage.innerText = data;
      addStudentForm.reset();
    })
    .catch(err => {
      if (addStudentMessage) addStudentMessage.innerText = 'Error: ' + err;
      console.error('addStudent error', err);
    });
  });
});
