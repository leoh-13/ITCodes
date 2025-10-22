//------------------- Dark Mode Toggle------------------------------------------------>
const themeToggle = document.getElementById('themeToggle');
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const icon = themeToggle.querySelector('i');
    icon.classList.toggle('fa-moon');
    icon.classList.toggle('fa-sun');
});

//----------------------- Sidebar Toggle for Small Screens------------------------->
const sidebar = document.getElementById('sidebar');
const menuItems = document.querySelectorAll('.menu-item');
const sections = document.querySelectorAll('.content-section');
menuItems.forEach((item, index) => {
    item.addEventListener('click', () => {
        menuItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        sections.forEach(section => section.style.display = 'none');
        sections[index].style.display = 'block';
        if (sections[index].id === 'computer-section') {
            renderTable(roomSelect.value);
        }
        if (sections[index].id === 'users-section') {
            renderUserTable();
        }
        if (sections[index].id === 'dashboard-section') {
            updateStatsAndChart();
            updateTotalRegistered();
        }
    });
});

//-------------------------------Logout Confirmation / Profile Button -------------------------------------->
const userProfile = document.getElementById('userProfile');
const dropdownMenu = document.getElementById('dropdownMenu');
const logoutBtn = document.getElementById('logoutBtn');
userProfile.addEventListener('click', () => {
    const isVisible = dropdownMenu.style.display === 'flex';
    dropdownMenu.style.display = isVisible ? 'none' : 'flex';
});
document.addEventListener('click', (e) => {
    if (!userProfile.contains(e.target)) {
        dropdownMenu.style.display = 'none';
    }
});
logoutBtn.addEventListener('click', () => {
    const confirmLogout = confirm('Are you sure you want to log out?');
    if (confirmLogout) {
        sessionStorage.clear();
        localStorage.clear();
        window.location.href = 'Index.html';
    }
});

// ------------------------------------Usage Statistics Chart--------------------------->
const computerStatusChart = new Chart(document.getElementById('computerStatusChart'), {
    type: 'doughnut',
    data: {
        labels: ['Available', 'In Use', 'Under Maintenance', 'Out of Order'],
        datasets: [{
            data: [32, 10, 4, 2],
            backgroundColor: ['#22c55e', '#2563eb', '#f59e0b', '#e53e3e'],
            hoverOffset: 4
        }]
    },
    options: {
        responsive: true,
        plugins: {
            legend: { display: false },
            tooltip: {
                enabled: true,
                callbacks: {
                    label: function(context) {
                        const label = context.label || '';
                        const value = context.raw || 0;
                        return `${label}: ${value}`;
                    }
                }
            }
        }
    }
});

// -------------------Daily Active Computers Chart
const dailyUsageChart = new Chart(document.getElementById('dailyUsageChart'), {
    type: 'line',
    data: {
        labels: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        datasets: [{
            label: 'Active Computers',
            data: [14, 16, 20, 18, 24, 28, 30],
            fill: true,
            backgroundColor: 'rgba(37, 99, 235, 0.2)',
            borderColor: '#2563eb',
            tension: 0.4,
            pointBackgroundColor: '#2563eb',
            pointBorderWidth: 2,
            pointRadius: 4
        }]
    },
    options: {
        responsive: true,
        plugins: {
            legend: { display: false },
            tooltip: {
                enabled: true,
                callbacks: {
                    label: function(context) {
                        const day = context.label || '';
                        const value = context.raw || 0;
                        return `${day}: ${value} active computers`;
                    }
                }
            }
        },
        scales: {
            x: { ticks: { display: false }, grid: { display: false } },
            y: { ticks: { display: false }, grid: { display: false } }
        }
    }
});

// -------------------Monthly Registrations Chart
const registrationLineChart = new Chart(document.getElementById('registrationLineChart'), {
    type: 'line',
    data: {
        labels: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
        datasets: [{
            label: 'Registrations',
            data: [10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65],
            fill: true,
            backgroundColor: 'rgba(37, 99, 235, 0.2)',
            borderColor: '#2563eb',
            tension: 0.4,
            pointBackgroundColor: '#2563eb',
            pointBorderWidth: 2,
            pointRadius: 4
        }]
    },
    options: {
        responsive: true,
        plugins: {
            legend: { display: false },
            tooltip: {
                enabled: true,
                callbacks: {
                    label: function(context) {
                        const month = context.label || '';
                        const value = context.raw || 0;
                        return `${month}: ${value} registrations`;
                    }
                }
            }
        },
        scales: {
            x: { ticks: { display: false }, grid: { display: false } },
            y: { ticks: { display: false }, grid: { display: false } }
        }
    }
});
// --- Dynamic Admin Computer Requests Panel ---

function getAllPendingRequests() {
    // Gather all approval requests from localStorage
    const requests = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key.startsWith('approval_') && localStorage.getItem(key) === 'pending') {
            // Parse data from key: approval_PC-001_Room A
            const [, pc, room] = key.match(/^approval_(.+)_(.+)$/);
            requests.push({
                key,
                pc,
                room,
                // For demo purposes, you can add extra info (duration, user, etc) if you include that in the value.
                duration: 'N/A', // You can improve this by storing more info in request
                submittedAt: new Date(), // Or store submit time in value
            });
        }
    }
    return requests;
}

function renderRequests() {
    const list = document.getElementById('request-list');
    const countBadge = document.getElementById('pending-count');
    const requests = getAllPendingRequests();
    countBadge.innerHTML = `<i class="fas fa-bell"></i> ${requests.length} New`;
    if (requests.length === 0) {
        list.innerHTML = `<div class="request"><div class="request-content"><h4>No pending requests</h4></div></div>`;
        return;
    }
    list.innerHTML = '';
    requests.forEach(req => {
        const div = document.createElement('div');
        div.className = 'request';
        div.innerHTML = `
            <div class="request-icon yellow"><i class="fas fa-laptop"></i></div>
            <div class="request-content">
                <h4>${req.room} - ${req.pc}</h4>
                <p>Session Request</p>
                <div class="meta"><i class="far fa-calendar-alt"></i> Pending</div>
                <div class="request-actions">
                    <span class="status">Pending</span>
                    <div class="actions">
                        <button class="btn approve"><i class="fas fa-check"></i> Approve</button>
                        <button class="btn deny"><i class="fas fa-times"></i> Deny</button>
                    </div>
                </div>
            </div>
        `;
        // Approve/Deny button logic
        div.querySelector('.btn.approve').onclick = () => handleApprove(req.key);
        div.querySelector('.btn.deny').onclick = () => handleDeny(req.key);
        list.appendChild(div);
    });
}

function handleApprove(key) {
    localStorage.setItem(key, 'approved');
    renderRequests();
}

function handleDeny(key) {
    localStorage.setItem(key, 'denied');
    renderRequests();
}

// Auto-refresh requests in realtime (when user submits/cancels)
window.addEventListener('storage', function(e) {
    if (e.key && e.key.startsWith('approval_')) {
        renderRequests();
    }
});

// Initial render
document.addEventListener('DOMContentLoaded', renderRequests);

// Optional: Button to refresh activities (demo only)
const refreshBtn = document.getElementById('refresh-activities');
if (refreshBtn) {
    refreshBtn.addEventListener('click', function() {
        // refresh logic
    });
}
//-------------------------------------Recent Activities and Computer Request------------------------------------>
const refreshIcon = document.querySelector('.btn i.fa-sync-alt');
if (refreshIcon && refreshIcon.parentElement) {
    refreshIcon.parentElement.addEventListener('click', () => {
        alert('Refreshing the data...');
        location.reload();
    });
}
document.querySelectorAll('.approve').forEach(button => {
    button.addEventListener('click', () => {
        alert('Request Approved!');
    });
});
document.querySelectorAll('.deny').forEach(button => {
    button.addEventListener('click', () => {
        alert('Request Denied!');
    });
});

//-------------------------------------Computer Management Section-------------------------------------->

const roomSelect = document.getElementById('roomSelect');
const searchInput = document.getElementById('searchComputer');
const searchBtn = document.getElementById('searchBtn');
const computerTableBody = document.getElementById('computer-table-body');
const addComputerBtn = document.getElementById('addComputerBtn');
const addComputerModal = document.getElementById('addComputerModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const addComputerForm = document.getElementById('addComputerForm');

let editing = { room: null, id: null };

// --- Initialization: Set up default computers if not present
function initializeComputers() {
    let current = null;
    try {
        current = JSON.parse(localStorage.getItem('computers'));
    } catch (e) {}
    if (
        !current ||
        !current.A || !Array.isArray(current.A) ||
        !current.B || !Array.isArray(current.B)
    ) {
        const initialComputers = {
            A: Array.from({ length: 12 }, (_, i) => ({
                id: `PC-${String(i + 1).padStart(3, '0')}`,
                room: 'A',
                status: 'Available',
                user: '------',
                lastActivity: '------',
            })),
            B: Array.from({ length: 12 }, (_, i) => ({
                id: `PC-${String(i + 1).padStart(3, '0')}`,
                room: 'B',
                status: 'Available',
                user: '------',
                lastActivity: '------',
            })),
        };
        localStorage.setItem('computers', JSON.stringify(initialComputers));
    }
}
initializeComputers();

function getComputersFromStorage() {
    let computers;
    try {
        computers = JSON.parse(localStorage.getItem('computers'));
    } catch (e) {
        computers = null;
    }
    if (!computers || !computers.A || !computers.B) {
        initializeComputers();
        computers = JSON.parse(localStorage.getItem('computers'));
    }
    return computers;
}
function saveComputersToStorage(computers) {
    localStorage.setItem('computers', JSON.stringify(computers));
}
function updateStatsAndChart() {
    const computers = getComputersFromStorage();
    const allComputers = [...computers.A, ...computers.B];
    const total = allComputers.length;
    const available = allComputers.filter(c => c.status === 'Available').length;
    const inUse = allComputers.filter(c => c.status === 'In Use').length;
    const maintenance = allComputers.filter(c => c.status === 'Maintenance').length;
    const outOfOrder = allComputers.filter(c => c.status === 'Out of Order').length;

    if (document.getElementById('total-computers')) document.getElementById('total-computers').textContent = total;
    if (document.getElementById('available-computers')) document.getElementById('available-computers').textContent = available;
    if (document.getElementById('under-maintenance')) document.getElementById('under-maintenance').textContent = maintenance;
    if (document.getElementById('out-of-order')) document.getElementById('out-of-order').textContent = outOfOrder;

    if (typeof computerStatusChart !== 'undefined') {
        computerStatusChart.data.datasets[0].data = [available, inUse, maintenance, outOfOrder];
        computerStatusChart.update();
    }
}

function renderTable(room, searchVal = "") {
    const computers = getComputersFromStorage();
    computerTableBody.innerHTML = '';
    let list = computers[room];
    if (!list) return;
    let displayList = [];
    for (let i = 1; i <= Math.max(12, list.length); i++) {
        const pcId = `PC-${String(i).padStart(3, '0')}`;
        let found = list.find(c => c.id === pcId);
        if (found) displayList.push(found);
        else displayList.push({
            id: pcId,
            room: room,
            status: 'Available',
            user: '------',
            lastActivity: '------'
        });
    }
    if (list.length > 12) {
        for (let i = 12; i < list.length; i++) {
            displayList.push(list[i]);
        }
    }
    if (searchVal) {
        displayList = displayList.filter(c => c.id.toLowerCase().includes(searchVal));
    }
    displayList.forEach((computer) => {
        const statusClass = `status-${computer.status.toLowerCase().replace(/ /g, '-')}`;
        let statusCell;
        if (editing.room === room && editing.id === computer.id) {
            statusCell = `
                <select class="edit-status-select" data-pcid="${computer.id}" data-room="${room}">
                    <option value="Available" ${computer.status==="Available"?"selected":""}>Available</option>
                    <option value="In Use" ${computer.status==="In Use"?"selected":""}>In Use</option>
                    <option value="Maintenance" ${computer.status==="Maintenance"?"selected":""}>Maintenance</option>
                    <option value="Out of Order" ${computer.status==="Out of Order"?"selected":""}>Out of Order</option>
                </select>
                <button class="edit-save-btn" data-pcid="${computer.id}" data-room="${room}">Save</button>
                <button class="edit-cancel-btn" data-pcid="${computer.id}" data-room="${room}">Cancel</button>
            `;
        } else {
            statusCell = `<span class="no-select ${statusClass}">${computer.status}</span>`;
        }
        const row = `
    <tr>
        <td>${computer.id}</td>
        <td>${computer.room}</td>
        <td>${statusCell}</td>

<td>
    <img src="${computer.avatar ? computer.avatar : 'https://via.placeholder.com/24'}" alt="User" style="border-radius: 50%; margin-right: 8px; width:24px; height:24px;">
    ${computer.user}
</td>

        <td>
            <div class="action-dropdown">
                <button class="btn" type="button">Action</button>
                <div class="action-dropdown-content">
                    <button type="button" class="edit-btn" data-pcid="${computer.id}" data-room="${room}">Edit</button>
                    <button type="button" class="remove-btn" data-pcid="${computer.id}" data-room="${room}">Remove</button>
                </div>
            </div>
        </td>
    </tr>
`;
        computerTableBody.innerHTML += row;
    });
    addEditListeners();
    updateStatsAndChart();
}

function addEditListeners() {
    // Edit button
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            editing = { room: btn.getAttribute('data-room'), id: btn.getAttribute('data-pcid') };
            renderTable(roomSelect.value, searchInput.value.toLowerCase());
        });
    });
    // Remove button
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const computers = getComputersFromStorage();
            const room = btn.getAttribute('data-room');
            const pcid = btn.getAttribute('data-pcid');
            let idx = computers[room].findIndex(c => c.id === pcid);
            if (idx > -1) {
                if (idx < 12) {
                    computers[room][idx] = {
                        id: pcid,
                        room: room,
                        status: 'Available',
                        user: '------',
                        lastActivity: '------'
                    };
                } else {
                    computers[room].splice(idx, 1);
                }
                saveComputersToStorage(computers);
            }
            editing = {room: null, id: null};
            renderTable(roomSelect.value, searchInput.value.toLowerCase());
        });
    });
    // Save status
    document.querySelectorAll('.edit-save-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const computers = getComputersFromStorage();
            const room = btn.getAttribute('data-room');
            const pcid = btn.getAttribute('data-pcid');
            const sel = document.querySelector(`.edit-status-select[data-pcid="${pcid}"][data-room="${room}"]`);
            const newStatus = sel.value;
            let comp = computers[room].find(c => c.id === pcid);
            if (comp) comp.status = newStatus;
            saveComputersToStorage(computers);
            editing = {room: null, id: null};
            renderTable(roomSelect.value, searchInput.value.toLowerCase());
        });
    });
    // Cancel edit
    document.querySelectorAll('.edit-cancel-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            editing = {room: null, id: null};
            renderTable(roomSelect.value, searchInput.value.toLowerCase());
        });
    });
}

roomSelect.addEventListener('change', (e) => {
    searchInput.value = "";
    editing = {room: null, id: null};
    renderTable(e.target.value);
});
searchBtn.addEventListener('click', () => {
    const searchValue = searchInput.value.toLowerCase();
    const selectedRoom = roomSelect.value;
    editing = {room: null, id: null};
    renderTable(selectedRoom, searchValue);
});
searchInput.addEventListener('keydown', function(e) {
    if (e.key === "Enter") searchBtn.click();
});
addComputerBtn.addEventListener('click', () => {
    addComputerModal.style.display = 'flex';
});
closeModalBtn.addEventListener('click', () => {
    addComputerModal.style.display = 'none';
});
addComputerForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);

    fetch('add_computer.php', {
        method: 'POST',
        body: formData
    })
    .then(response => response.text())
    .then(data => {
        if (data.trim() === 'success') {
            alert('Computer added successfully!');
            form.reset();
            addComputerModal.style.display = 'none';
            loadComputers(); // <-- Refresh the table here
        } else {
            alert('Error: ' + data);
        }
    })
    .catch(error => {
        alert('Error: ' + error);
    });
});
window.addEventListener('storage', function(e) {
    if (e.key === 'computers') {
        renderTable(roomSelect.value, searchInput.value ? searchInput.value.toLowerCase() : "");
        updateStatsAndChart();
    }
});
renderTable(roomSelect.value);

//------------------- User Management Section ------------------>
/// Utility functions
function getUsersFromStorage() {
    return JSON.parse(localStorage.getItem('users')) || [];
}
function saveUsersToStorage(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

// Render user table (profile picture and status are displayed, but NOT editable here)
function renderUserTable(filteredUsers = null) {
    const users = filteredUsers || getUsersFromStorage();
    const tbody = document.getElementById("user-table-body");
    tbody.innerHTML = "";
    users.forEach((user, idx) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${user.id || ''}</td>
            <td>
                <img src="${user.avatar || 'https://randomuser.me/api/portraits/lego/1.jpg'}" alt="Profile">
            </td>
            <td>${user.firstName || ''} ${user.lastName || ''}</td>
            <td>${user.course || ''}</td>
            <td>${user.contact || ''}</td>
            <td>${user.address || ''}</td>
            <td>${user.gender || ''}</td>
            <td>
                <span class="status-pill ${user.status && user.status.toLowerCase()==="inactive" ? 'inactive' : 'active'}">
                    ${user.status || 'Active'}
                </span>
            </td>
            <td class="actions">
                <button class="action-btn edit" title="Edit" onclick="openEditModal(${idx})"><i class="fas fa-edit"></i></button>
                <button class="action-btn delete" title="Delete" onclick="deleteUser(${idx})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// Clear modal fields for fresh input
function clearUserModal() {
    document.getElementById('modal-user-index').value = '';
    document.getElementById('user-id').value = '';
    document.getElementById('first-name').value = '';
    document.getElementById('last-name').value = '';
    document.getElementById('course').value = '';
    document.getElementById('contact').value = '';
    document.getElementById('address').value = '';
    document.getElementById('gender').value = '';
}

// Fill modal fields with user data for editing (status & avatar are not editable)
function fillUserModal(user, idx) {
    document.getElementById('modal-user-index').value = idx;
    document.getElementById('user-id').value = user.id || '';
    document.getElementById('first-name').value = user.firstName || '';
    document.getElementById('last-name').value = user.lastName || '';
    document.getElementById('course').value = user.course || '';
    document.getElementById('contact').value = user.contact || '';
    document.getElementById('address').value = user.address || '';
    document.getElementById('gender').value = user.gender || '';
}

// Registration modal (for admin adding a user)
function openRegistrationModal() {
    document.getElementById('modal-title').textContent = 'Register User';
    clearUserModal();
    document.getElementById('user-modal').style.display = 'flex';
}

// Edit modal (admin can edit user info except profile picture/status)
function openEditModal(idx) {
    const users = getUsersFromStorage();
    const user = users[idx];
    document.getElementById('modal-title').textContent = 'Edit User';
    fillUserModal(user, idx);
    document.getElementById('user-modal').style.display = 'flex';
}

// Close modal
function closeUserModal() {
    document.getElementById('user-modal').style.display = 'none';
    clearUserModal();
}

// Delete user with confirm
function deleteUser(idx) {
    if (!confirm("Are you sure you want to delete this user?")) return;
    const users = getUsersFromStorage();
    users.splice(idx, 1);
    saveUsersToStorage(users);
    renderUserTable();
}

// Button listeners
document.getElementById('add-user-btn').addEventListener('click', openRegistrationModal);
document.getElementById('user-modal-close').addEventListener('click', closeUserModal);
document.getElementById('cancel-user-btn').addEventListener('click', closeUserModal);

// Save/Register/Edit user from modal (profile pic & status NOT editable in admin)
document.getElementById('user-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const idx = document.getElementById('modal-user-index').value;
    const id = document.getElementById('user-id').value.trim();
    const firstName = document.getElementById('first-name').value.trim();
    const lastName = document.getElementById('last-name').value.trim();
    const course = document.getElementById('course').value.trim();
    const contact = document.getElementById('contact').value.trim();
    const address = document.getElementById('address').value.trim();
    const gender = document.getElementById('gender').value;

    if (!id || !firstName || !lastName) { 
        alert("User ID, First Name, Last Name are required."); 
        return; 
    }

    const users = getUsersFromStorage();
    // For edit: keep original status and avatar; for register: default values
    const userData = {
        id, 
        firstName, 
        lastName, 
        course, 
        contact, 
        address, 
        gender,
        status: users[idx] ? users[idx].status : "Active",
        avatar: users[idx] ? users[idx].avatar : "https://randomuser.me/api/portraits/lego/1.jpg"
    };

    if (idx === '' || idx === null || isNaN(Number(idx))) {
        users.push(userData);
    } else {
        users[idx] = { ...users[idx], ...userData };
    }
    saveUsersToStorage(users);
    renderUserTable();
    closeUserModal();
});

// Search filter
document.getElementById('searchUser').addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    const users = getUsersFromStorage();
    const filtered = users.filter(user =>
        (user.firstName && user.firstName.toLowerCase().includes(query)) ||
        (user.lastName && user.lastName.toLowerCase().includes(query)) ||
        (user.course && user.course.toLowerCase().includes(query)) ||
        (user.id && user.id.toLowerCase().includes(query))
    );
    renderUserTable(filtered);
});

// ESC closes modal
document.addEventListener('keydown', function(e) {
    if(e.key === 'Escape') closeUserModal();
});

// Initial render
renderUserTable();

//-------------------------------------Report and analytics-------------------------------------->
// ...existing code...

function renderSupportReports() {
    const tbody = document.querySelector('.report-table-container tbody');
    if (!tbody) return;
    const reports = JSON.parse(localStorage.getItem('supportReports') || '[]');
    tbody.innerHTML = '';
    if (reports.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6">No reports found.</td></tr>`;
    }
    let total = 0, resolved = 0, pending = 0;
    reports.forEach((rep, idx) => {
        total++;
        if (rep.status === 'Resolved') resolved++;
        if (rep.status === 'Pending') pending++;
        tbody.innerHTML += `
            <tr>
                <td>${rep.date ? new Date(rep.date).toLocaleDateString() : ''}</td>
                <td>${rep.computer || '-'}</td>
                <td><span class="report-status ${rep.status === 'Resolved' ? 'resolved' : 'unresolved'}">${rep.issueType}${rep.urgent ? ' <span style="color:red;font-weight:bold;">[URGENT]</span>' : ''}</span></td>
                <td>
                    <img src="${rep.avatar ? rep.avatar : 'https://via.placeholder.com/32'}" alt="${rep.reportedBy}" class="report-avatar">
                    ${rep.reportedBy}
                </td>
                <td><span class="report-status ${rep.status === 'Resolved' ? 'resolved' : 'pending'}">${rep.status}</span></td>
                <td class="report-actions">
                    <button title="View Issue" onclick="alert('Message: ${rep.message.replace(/'/g, "\\'")}')"><i class="fas fa-eye"></i></button>
                    ${rep.status === 'Pending' ? `<button title="Resolve Issue" onclick="resolveReport(${idx})"><i class="fas fa-check"></i></button>` : ''}
                </td>
            </tr>
        `;
    });

    // Update stat cards
    document.querySelector('.stat-card2 .value').textContent = total;
    document.querySelector('.stat-card2.green .value').textContent = resolved;
    document.querySelector('.stat-card2.yellow .value').textContent = pending;
}

// Resolve report function
window.resolveReport = function(idx) {
    const reports = JSON.parse(localStorage.getItem('supportReports') || '[]');
    if (reports[idx]) {
        reports[idx].status = 'Resolved';
        localStorage.setItem('supportReports', JSON.stringify(reports));
        renderSupportReports();
    }
}

// Call on page load and on storage change
document.addEventListener('DOMContentLoaded', renderSupportReports);
window.addEventListener('storage', function(e) {
    if (!e.key || e.key === 'supportReports') renderSupportReports();
});

function loadComputers() {
    fetch('get_computers.php')
        .then(response => response.json())
        .then(data => {
            const tbody = document.getElementById('computer-table-body');
            tbody.innerHTML = '';
            data.forEach(computer => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${computer.pc_number}</td>
                    <td>${computer.room}</td>
                    <td style="color:${computer.status === 'Available' ? 'green' : (computer.status === 'In Use' ? 'orange' : (computer.status === 'Maintenance' ? 'goldenrod' : 'red'))};">${computer.status}</td>
                    <td><img src="/LAB_Website3/img/cedpic.jpg" alt="User" class="report-avatar"> ------</td>
                    <td><button class="btn">Action</button></td>
                `;
                tbody.appendChild(row);
            });
            // ------------------- Add Student Functionality -------------------
document.addEventListener('DOMContentLoaded', () => {
    const addStudentForm = document.getElementById('add-student-form');
    const messageDiv = document.getElementById('add-student-message');

    if (!addStudentForm) return; // only run on the Add Student page/section

    addStudentForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const formData = new FormData(addStudentForm);

        fetch('add_student.php', {
            method: 'POST',
            body: formData
        })
        .then(res => res.text())
        .then(data => {
            messageDiv.textContent = data;
            if (data.trim() === 'Student added successfully!') {
                addStudentForm.reset();
                messageDiv.style.color = 'green';
            } else {
                messageDiv.style.color = 'red';
            }
        })
        .catch(err => {
            messageDiv.textContent = 'Error: ' + err;
            messageDiv.style.color = 'red';
        });
    });
});

        });
}

window.addEventListener('DOMContentLoaded', loadComputers);