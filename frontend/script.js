const socket = io('http://localhost:5000');
let editingCourseId = null;

// ✅ Register
function register() {
  const name = document.getElementById('reg-name').value;
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;

  fetch('http://localhost:5000/api/users/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  })
    .then(res => res.json())
    .then(console.log);
}

// ✅ Login
function login() {
  const email = document.getElementById('log-email').value;
  const password = document.getElementById('log-password').value;

  fetch('http://localhost:5000/api/users/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  })
    .then(res => res.json())
    .then(data => {
      console.log(data);
      localStorage.setItem('token', data.token);
      localStorage.setItem('userRole', data.user.role);
      localStorage.setItem('userId', data.user._id);
      location.reload(); // refresh page to show instructor features
    });
}

// ✅ Add / Update Course
window.addCourse = function () {
  const title = document.getElementById('courseTitle').value;
  const description = document.getElementById('courseDesc').value;
  const instructor = document.getElementById('instructor').value;

  const courseData = { title, description, instructor };

  const url = editingCourseId
    ? `http://localhost:5000/api/courses/update/${editingCourseId}`
    : 'http://localhost:5000/api/courses/add';

  const method = editingCourseId ? 'PUT' : 'POST';

  fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': localStorage.getItem('token')
    },
    body: JSON.stringify(courseData)
  })
    .then(res => res.json())
    .then(data => {
      console.log(editingCourseId ? '✅ Updated' : '✅ Added', data);
      fetchCourses();
      document.getElementById('courseTitle').value = '';
      document.getElementById('courseDesc').value = '';
      document.getElementById('instructor').value = '';
      editingCourseId = null;
    });
};

// ✅ Fetch Courses
window.fetchCourses = function () {
  fetch('http://localhost:5000/api/courses/all')
    .then(res => res.json())
    .then(courses => {
      const role = localStorage.getItem('userRole');
      const list = document.getElementById('courseList');
      list.innerHTML = '';

      courses.forEach(c => {
        const div = document.createElement('div');
        div.innerHTML = `
          <strong>${c.title}</strong><br>
          ${c.description}<br>
          <i>Instructor: ${c.instructor}</i><br><br>
          ${role === 'instructor' ? `
            <button onclick="editCourse('${c._id}', \`${c.title}\`, \`${c.description}\`, \`${c.instructor}\`)">✏️ Edit</button>
            <button onclick="deleteCourse('${c._id}')">🗑️ Delete</button>
          ` : ''}
          <hr>
        `;
        list.appendChild(div);
      });
    });
};

// ✅ Edit
window.editCourse = function (id, title, desc, instructor) {
  document.getElementById('courseTitle').value = title;
  document.getElementById('courseDesc').value = desc;
  document.getElementById('instructor').value = instructor;
  editingCourseId = id;
};

// ✅ Delete
window.deleteCourse = function (id) {
  fetch(`http://localhost:5000/api/courses/delete/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': localStorage.getItem('token')
    }
  })
    .then(res => res.json())
    .then(data => {
      console.log('✅ Deleted:', data);
      fetchCourses();
    });
};

// ✅ Auto Show Course Form if Instructor
window.onload = function () {
  const role = localStorage.getItem('userRole');
  if (role === 'instructor') {
    const panel = document.getElementById('instructor-panel');
    if (panel) panel.style.display = 'block';
  }
  fetchCourses();
};

// ✅ Chat
function sendMessage() {
  const username = document.getElementById('chat-username').value;
  const message = document.getElementById('chat-message').value;
  socket.emit('message', { username, message });
}

socket.on('message', (data) => {
  const box = document.getElementById('chat-box');
  const msg = document.createElement('div');
  msg.textContent = `${data.username}: ${data.message}`;
  box.appendChild(msg);
  async function loadUserProfile() {
  const token = localStorage.getItem('token');
  const res = await fetch('/api/users/profile', {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  const data = await res.json();

  // Display the profile info (adjust as needed)
  document.getElementById('profileName').textContent = data.name;
  document.getElementById('profileEmail').textContent = data.email;
  document.getElementById('profileRole').textContent = data.role;
  document.getElementById('profileCourses').innerHTML =
    data.enrolledCourses.map(c => `<li>${c.title}</li>`).join('');
}
async function enrollCourse(courseId) {
  const token = localStorage.getItem('token');

  if (!token) {
    alert('Please login to enroll.');
    return;
  }

  try {
    const res = await fetch(`/api/courses/pay-enroll/${courseId}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();

    if (res.ok) {
      alert('Enrolled successfully!');
    } else {
      alert(data.message || 'Enrollment failed');
    }
  } catch (err) {
    alert('Error enrolling: ' + err.message);
  }
}


});
