//------------------- Dark Mode Toggle ------------------------------------------------>
const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const icon = themeToggle.querySelector('i');
        // guard icon before toggling classes
        if (icon) {
            icon.classList.toggle('fa-moon');
            icon.classList.toggle('fa-sun');
        }
    });
}

//----------------------- Sidebar Toggle for Small Screens ------------------------->
const sidebar = document.getElementById('sidebar');
const menuItems = document.querySelectorAll('.menu-item');
const sections = document.querySelectorAll('.content-section');
menuItems.forEach((item, index) => {
    item.addEventListener('click', () => {
        menuItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        sections.forEach(section => section.style.display = 'none');
        sections[index].style.display = 'block';

        // Render history section if opening History tab
        if (item.textContent.trim().toLowerCase().includes('history')) {
            renderUsageHistory();
        }
    });
});

// --- Utilities: Get/Save computers from localStorage ---
function getComputersFromStorage() {
    return JSON.parse(localStorage.getItem('computers')) || {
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
}
function saveComputersToStorage(computers) {
    localStorage.setItem('computers', JSON.stringify(computers));
}

// --- Render the computer status grid for Room A and Room B ---
function renderComputerStatusGrid() {
    const computers = getComputersFromStorage();
    const gridA = document.querySelector('.room[data-room="A"] .status-grid');
    const gridB = document.querySelector('.room[data-room="B"] .status-grid');
    if (!gridA || !gridB) return;
    gridA.innerHTML = '';
    gridB.innerHTML = '';
    computers.A.forEach(comp => {
        const item = document.createElement('div');
        item.className = 'status-item';
        item.setAttribute('data-room', 'A');
        item.innerHTML = `
            <i class="fas fa-desktop computer-icon ${comp.status.toLowerCase().replace(/ /g, '-')}"></i>
            <span class="computer-name">${comp.id}</span>
            <span class="computer-status ${comp.status.toLowerCase().replace(/ /g, '-')}">${comp.status}</span>
        `;
        gridA.appendChild(item);
    });
    computers.B.forEach(comp => {
        const item = document.createElement('div');
        item.className = 'status-item';
        item.setAttribute('data-room', 'B');
        item.innerHTML = `
            <i class="fas fa-desktop computer-icon ${comp.status.toLowerCase().replace(/ /g, '-')}"></i>
            <span class="computer-name">${comp.id}</span>
            <span class="computer-status ${comp.status.toLowerCase().replace(/ /g, '-')}">${comp.status}</span>
        `;
        gridB.appendChild(item);
    });
    updateStats();
}

// --- Helper: For today's date ---
function getTodayDateStr() {
    const now = new Date();
    return now.toISOString().slice(0, 10);
}

// --- Helper: Get/set daily usage in minutes per user ---
function getCurrentUser() {
    // Replace with dynamic user logic if needed
    return "Guilko-hash";
}
function getDailyUsage(user) {
    const key = `dailyUsage_${getTodayDateStr()}_${user}`;
    return parseInt(localStorage.getItem(key) || "0", 10);
}
function addToDailyUsage(user, minutes) {
    const key = `dailyUsage_${getTodayDateStr()}_${user}`;
    const current = getDailyUsage(user);
    localStorage.setItem(key, current + minutes);
}

// --- Update stats using localStorage not just the DOM! ---
function updateStats() {
    const computers = getComputersFromStorage();
    const allComputers = [...computers.A, ...computers.B];
    const total = allComputers.length;
    let available = 0, inUse = 0;
    allComputers.forEach(c => {
        if (c.status === 'Available') available++;
        if (c.status === 'In Use') inUse++;
    });

    const currentStatusIcon = document.getElementById('current-status-icon');
    const currentStatusText = document.getElementById('current-status-text');
    if (currentStatusText) {
        if (typeof currentSession !== 'undefined' && currentSession) {
            currentStatusText.textContent = 'Active';
            if (currentStatusIcon) currentStatusIcon.style.color = 'green';
        } else {
            currentStatusText.textContent = 'Inactive';
            if (currentStatusIcon) currentStatusIcon.style.color = 'gray';
        }
    }

    const totalEl = document.getElementById('total-computers');
    const availEl = document.getElementById('available-computers');
    const usageEl = document.getElementById('your-usage');

    if (totalEl) totalEl.textContent = total;
    if (availEl) availEl.textContent = available;

    const user = getCurrentUser();
    const dailyUsage = getDailyUsage(user);
    let yourUsage = dailyUsage >= 60 ? `${(dailyUsage / 60).toFixed(1)} hrs` : `${dailyUsage} mins`;
    if (usageEl) usageEl.textContent = yourUsage;
}

// --- Session State and Modal Elements ---
let currentSession = null;
let sessionTimer = null;
let sessionInterval = null;

const useComputerBtn = document.getElementById('use-computer-btn');
const useComputerModal = document.getElementById('use-computer-modal');
const closeModal = document.getElementById('close-modal');
const useComputerForm = document.getElementById('use-computer-form');
const extendSessionBtn = document.getElementById('extend-session-btn');
const endSessionBtn = document.getElementById('end-session-btn');
const currentPCElement = document.getElementById('current-pc');
const currentRoomElement = document.getElementById('current-room');
const durationElement = document.getElementById('session-duration');

const waitingApprovalModal = document.getElementById('waiting-approval-modal');
const cancelRequestBtn = document.getElementById('cancel-request-btn');

let approvalTimeout = null;
let approvalCheckInterval = null;

// --- Dynamic PC Dropdown (DISABLE non-Available PCs) ---
function updatePCDropdown(room) {
    const pcSelect = document.getElementById('pc');
    const computers = getComputersFromStorage();
    const roomKey = room === 'Room A' ? 'A' : 'B';

    // Clear old options
    pcSelect.innerHTML = '';

    computers[roomKey].forEach(comp => {
        const option = document.createElement('option');
        option.value = comp.id;
        option.textContent = comp.id + (comp.status !== 'Available' ? ` (${comp.status})` : '');
        if (comp.status !== 'Available') {
            option.disabled = true;
        }
        pcSelect.appendChild(option);
    });
}

// -- When opening modal, always update PC dropdown
if (useComputerBtn) {
    useComputerBtn.addEventListener('click', () => {
        updatePCDropdown(document.getElementById('room').value);
        useComputerModal.style.display = 'flex';
    });
}

// -- When changing room, update PCs shown
const roomElTop = document.getElementById('room');
if (roomElTop) {
    roomElTop.addEventListener('change', function() {
        updatePCDropdown(this.value);
    });
}

// -- On DOMContentLoaded, update PC dropdown for default room
document.addEventListener('DOMContentLoaded', function () {
  // DARK MODE
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('dark-mode');
      const icon = themeToggle.querySelector('i');
      if (icon) { icon.classList.toggle('fa-moon'); icon.classList.toggle('fa-sun'); }
    });
  }

  // Sidebar & sections safe init
  const menuItems = document.querySelectorAll('.menu-item');
  const sections = document.querySelectorAll('.content-section');
  if (menuItems.length && sections.length) {
    menuItems.forEach((item, index) => {
      item.addEventListener('click', () => {
        menuItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        sections.forEach(section => section.style.display = 'none');
        if (sections[index]) sections[index].style.display = 'block';
      });
    });
  }

  // safe calls to elements used later in the file:
  const roomEl = document.getElementById('room');
  if (roomEl) {
    roomEl.addEventListener('change', function() { updatePCDropdown(this.value); });
    updatePCDropdown(roomEl.value);
  }
  // call other initialization that expects DOM nodes:
  renderComputerStatusGrid();
  checkForApproval();
  renderUsageHistory();
});

// --- Modal Logic ---
if (closeModal) {
    closeModal.addEventListener('click', () => {
        useComputerModal.style.display = 'none';
    });
}

// --- Use Computer Form Submission (with approval flow, validation for Available only) ---
if (useComputerForm) {
    useComputerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (currentSession) {
            alert('You can only use one computer at a time. Please end your current session first.');
            useComputerModal.style.display = 'none';
            return;
        }
        const room = document.getElementById('room').value;
        const pc = document.getElementById('pc').value;
        const durationValue = document.getElementById('duration').value;
        const durationMinutes = parseInt(durationValue);
        if (isNaN(durationMinutes) || durationMinutes <= 0) {
            alert('Please enter a valid duration in minutes (greater than 0).');
            return;
        }
        const computers = getComputersFromStorage();
        const roomKey = room === 'Room A' ? 'A' : 'B';
        const foundPC = computers[roomKey].find(c => c.id === pc);
        // -- STRICT: Only allow Available
        if (!foundPC || foundPC.status !== 'Available') {
            alert('This computer is not available for use. Please select another.');
            return;
        }
        // Start approval flow
        const requestKey = `approval_${pc}_${room}`;
        localStorage.setItem(requestKey, 'pending');
        // Save pending request for robust approval (even if page refreshes)
        localStorage.setItem('myPendingRequest', JSON.stringify({ pc, room, durationMinutes, requestKey }));
        useComputerModal.style.display = 'none';
        waitingApprovalModal.style.display = 'flex';
    });
}

// --- Approval Polling (robust, works after refresh/reload) ---
function checkForApproval() {
    const myRequestStr = localStorage.getItem('myPendingRequest');
    if (!myRequestStr) return;
    const { pc, room, durationMinutes, requestKey } = JSON.parse(myRequestStr);
    const status = localStorage.getItem(requestKey);
    if (status === 'approved') {
        startUserSession(pc, room, durationMinutes);
        localStorage.removeItem('myPendingRequest');
        localStorage.removeItem(requestKey);
        if (waitingApprovalModal) waitingApprovalModal.style.display = 'none';
    } else if (status === 'denied') {
        alert('Your request was denied by the admin.');
        localStorage.removeItem('myPendingRequest');
        localStorage.removeItem(requestKey);
        if (waitingApprovalModal) waitingApprovalModal.style.display = 'none';
    } else {
        // Show the waiting modal if pending
        if (waitingApprovalModal) waitingApprovalModal.style.display = 'flex';
    }
}
setInterval(checkForApproval, 1000);

// Cancel request handler
if (cancelRequestBtn) {
    cancelRequestBtn.addEventListener('click', () => {
        const myRequestStr = localStorage.getItem('myPendingRequest');
        if (myRequestStr) {
            const { requestKey } = JSON.parse(myRequestStr);
            localStorage.removeItem(requestKey);
            localStorage.removeItem('myPendingRequest');
        }
        clearApprovalFlow();
        if (waitingApprovalModal) waitingApprovalModal.style.display = 'none';
        alert('Request cancelled.');
    });
}

function clearApprovalFlow() {
    if (approvalTimeout) clearTimeout(approvalTimeout);
    if (approvalCheckInterval) clearInterval(approvalCheckInterval);
    approvalTimeout = null;
    approvalCheckInterval = null;
}

// --- Start Session Function ---

function startUserSession(pc, room, durationMinutes) {
    const now = new Date();
    const end = new Date(now.getTime() + durationMinutes * 60000);
    currentSession = {
        room,
        pc,
        start: now,
        end,
        durationMinutes
    };
    currentPCElement.textContent = pc;
    currentRoomElement.textContent = room;
    durationElement.textContent = formatDuration(durationMinutes);

    // --- UPDATE COMPUTER'S CURRENT USER NAME AND AVATAR ---
    const computers = getComputersFromStorage();
    const key = room === 'Room A' ? 'A' : 'B';
    let comp = computers[key].find(c => c.id === pc);
    if (comp) {
        const email = sessionStorage.getItem('loggedInEmail');
        const users = JSON.parse(localStorage.getItem('users')) || [];
        const user = users.find(u => u.email === email);
        comp.user = user ? `${user.firstName} ${user.lastName}` : 'Unknown';
        comp.avatar = user ? user.avatar : ''; // <--- ADD THIS LINE
        comp.status = 'In Use';
        saveComputersToStorage(computers);
    }

    endSessionBtn.disabled = false;
    extendSessionBtn.disabled = false;
    if (sessionTimer) clearTimeout(sessionTimer);
    sessionTimer = setTimeout(() => {
        endSession();
        alert('Session time is up! Computer is now available.');
    }, durationMinutes * 60000);
    if (sessionInterval) clearInterval(sessionInterval);
    sessionInterval = setInterval(updateSessionCountdown, 1000);
    renderComputerStatusGrid();
    updateStats();
}


// --- Session Actions ---
if (extendSessionBtn) {
    extendSessionBtn.addEventListener('click', () => {
        if (!currentSession) return;
        const additionalMinutes = parseInt(prompt('Enter additional time in minutes:'));
        if (isNaN(additionalMinutes) || additionalMinutes <= 0) {
            alert('Invalid input. Please enter a valid number.');
            return;
        }
        currentSession.durationMinutes += additionalMinutes;
        currentSession.end = new Date(currentSession.end.getTime() + additionalMinutes * 60000);
        durationElement.textContent = formatDuration(
            Math.round((currentSession.end - currentSession.start) / 60000)
        );
        if (sessionTimer) clearTimeout(sessionTimer);
        sessionTimer = setTimeout(() => {
            endSession();
            alert('Session time is up! Computer is now available.');
        }, (currentSession.end - new Date()));
        if (sessionInterval) clearInterval(sessionInterval);
        sessionInterval = setInterval(updateSessionCountdown, 1000);
        alert(`Session extended by ${additionalMinutes} minutes!`);
        updateStats();
    });
}
if (endSessionBtn) {
    endSessionBtn.addEventListener('click', () => {
        if (!currentSession) return;
        const confirmEnd = confirm('Are you sure you want to end the session?');
        if (confirmEnd) {
            endSession();
            alert('Session ended successfully!');
            renderComputerStatusGrid();
        }
    });
}

// --- Helper: Format duration (ONE COPY ONLY) ----
function formatDuration(minutes) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    let str = '';
    if (h > 0) str += `${h} hour${h > 1 ? 's' : ''} `;
    str += `${m} minute${m !== 1 ? 's' : ''}`;
    return str.trim();
}

// --- Save usage history (PER USER) ----
function saveUsageHistory(pc, room, durationMinutes, endDateObj) {
    const user = getCurrentUser();
    const history = JSON.parse(localStorage.getItem('usageHistory') || '[]');
    history.unshift({
        user,
        pc,
        room,
        duration: formatDuration(durationMinutes),
        date: endDateObj.toISOString().slice(0, 10)
    });
    if (history.length > 30) history.length = 30;
    localStorage.setItem('usageHistory', JSON.stringify(history));
}

// --- Render usage history table (PER USER) with NULL CHECK ----
async function renderUsageHistory() {
    const tbody = document.getElementById('usageHistoryBody');
    const noHistoryMsg = document.getElementById('noHistoryMessage');
    
    // ✅ NULL CHECK - if elements don't exist, skip this function
    if (!tbody) {
        console.log('usageHistoryBody not found - skipping renderUsageHistory');
        return;
    }
    
    // Show loading state
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">Loading...</td></tr>';
    
    try {
        const sessionId = sessionStorage.getItem('session_id');
        if (!sessionId) {
            throw new Error('No active session');
        }
        
        const response = await fetch(`get_student_history.php?session_id=${encodeURIComponent(sessionId)}`);
        const data = await response.json();
        
        tbody.innerHTML = '';
        
        if (data.success && data.history && data.history.length > 0) {
            if (noHistoryMsg) noHistoryMsg.style.display = 'none';
            
            data.history.forEach(entry => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${entry.computer_id}</td>
                    <td>${entry.room}</td>
                    <td>${entry.duration}</td>
                    <td>${entry.date}</td>
                `;
                tbody.appendChild(tr);
            });
        } else {
            if (noHistoryMsg) noHistoryMsg.style.display = 'block';
        }
    } catch (error) {
        console.error('Error loading history:', error);
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; color:red;">Error loading history</td></tr>';
    }
}

// --- FINAL COPY: endSession with saveUsageHistory inside and daily usage update ---

function endSession() {
    if (!currentSession) return;
    // SAVE HISTORY ON SESSION END
    saveUsageHistory(
        currentSession.pc,
        currentSession.room,
        currentSession.durationMinutes,
        new Date()
    );
    // ADD TO DAILY USAGE
    const user = getCurrentUser();
    addToDailyUsage(user, currentSession.durationMinutes);

    currentPCElement.textContent = '------';
    currentRoomElement.textContent = '------';
    durationElement.textContent = '------';

    // --- CLEAR COMPUTER'S CURRENT USER AND AVATAR ---
    const computers = getComputersFromStorage();
    const key = currentSession.room === 'Room A' ? 'A' : 'B';
    let comp = computers[key].find(c => c.id === currentSession.pc);
    if (comp) {
        comp.status = 'Available';
        comp.user = '------';
        comp.avatar = ''; // <--- ADD THIS LINE
        saveComputersToStorage(computers);
    }

    endSessionBtn.disabled = true;
    extendSessionBtn.disabled = true;
    currentSession = null;
    if (sessionTimer) clearTimeout(sessionTimer);
    sessionTimer = null;
    if (sessionInterval) clearInterval(sessionInterval);
    sessionInterval = null;
    updateStats();
}

function updateSessionCountdown() {
    if (!currentSession) return;
    const now = new Date();
    const remainingMs = currentSession.end - now;
    if (remainingMs <= 0) {
        durationElement.textContent = '0 minutes';
        endSession();
        alert('Session time is up! Computer is now available.');
        return;
    }
    const remainingMinutes = Math.ceil(remainingMs / 60000);
    durationElement.textContent = formatDuration(remainingMinutes);
    updateStats();
}

function updateComputerStatusInStorage(pc, status, room) {
    const computers = getComputersFromStorage();
    const key = room === 'Room A' ? 'A' : 'B';
    let comp = computers[key].find(c => c.id === pc);
    if (comp) {
        comp.status = status;
        saveComputersToStorage(computers);
        renderComputerStatusGrid();
    }
}

// --- Optional: Refresh Button Logic ---
const refreshBtn = document.getElementById('refresh-btn');
if (refreshBtn) {
    refreshBtn.addEventListener('click', () => {
        const computers = getComputersFromStorage();
        ['A', 'B'].forEach(roomKey => {
            computers[roomKey].forEach(comp => comp.status = 'Available');
        });
        saveComputersToStorage(computers);
        endSession();
        alert('Computer statuses refreshed!');
        renderComputerStatusGrid();
    });
}
window.addEventListener('storage', function(e) {
    if (e.key === 'computers') {
        renderComputerStatusGrid();
        updateStats();

        // --- FORCE END SESSION if Admin changed PC status ---
        if (currentSession) {
            const computers = getComputersFromStorage();
            const roomKey = currentSession.room === 'Room A' ? 'A' : 'B';
            const comp = computers[roomKey].find(pcObj => pcObj.id === currentSession.pc);

            // KAHIT ano pang status (basta hindi na 'In Use'), end session!
            if (comp && comp.status !== 'In Use') {
                endSession();
                alert("Your session has been ended by the admin. The status of your computer was changed.");
            }
        }
    }
    // Listen for approval status changes (for multi-tab or admin changes)
    if (e.key && e.key.startsWith('approval_')) {
        checkForApproval();
    }
});

// ==== Clear History Button ====
const clearHistoryBtn = document.getElementById('clearHistoryBtn');
if (clearHistoryBtn) {
    clearHistoryBtn.addEventListener('click', async function() {
        if (confirm('Are you sure you want to clear your usage history? This action cannot be undone.')) {
            const sessionId = sessionStorage.getItem('session_id');
            if (!sessionId) {
                alert('No active session found');
                return;
            }
            
            try {
                const response = await fetch('clear_student_history.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: `session_id=${encodeURIComponent(sessionId)}`
                });
                
                const data = await response.json();
                if (data.success) {
                    alert('History cleared successfully!');
                    renderUsageHistory(); // Refresh the table
                } else {
                    alert('Failed to clear history: ' + (data.error || 'Unknown error'));
                }
            } catch (error) {
                console.error('Clear history error:', error);
                alert('Failed to clear history. Please try again.');
            }
        }
    });
}

// ==== Optional: Table filtering ====
function filterTable() {
    const input = document.getElementById("searchInput");
    const filter = input.value.toUpperCase();
    const table = document.getElementById("usageTable");
    const tr = table.getElementsByTagName("tr");
    for (let i = 1; i < tr.length; i++) { // skip header row
        let show = false;
        let tds = tr[i].getElementsByTagName("td");
        for (let j = 0; j < tds.length; j++) {
            if (tds[j] && tds[j].innerText.toUpperCase().indexOf(filter) > -1) {
                show = true;
            }
        }
        tr[i].style.display = show ? "" : "none";
    }
}
function updateLaboratoryStatus() {
    const valueElem = document.getElementById('lab-status-value');
    const changeElem = document.getElementById('lab-status-change');
    if (!valueElem || !changeElem) return;

    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();

    let status = '';
    let icon = '';
    let iconClass = '';
    let cardClass = '';

    // Lunch break: 11:30AM-12:59PM
    if ((hours === 11 && minutes >= 30) || (hours === 12)) {
        status = 'Lunch break';
        icon = 'fa-utensils';
        iconClass = 'neutral'; // You may want to style this
        cardClass = 'lunch';
    }
    // Closed: before 7AM or after/equal 5PM
    else if (hours < 7 || hours >= 17) {
        status = 'Closed';
        icon = 'fa-times-circle';
        iconClass = 'negative'; // You may want to style this
        cardClass = 'closed';
    }
    // Opened: 7AM-11:29AM and 1PM-4:59PM
    else {
        status = 'Opened';
        icon = 'fa-check-circle';
        iconClass = 'positive'; // You may want to style this
        cardClass = 'opened';
    }

    valueElem.textContent = status;
    changeElem.innerHTML = `<i class="fas ${icon}"></i>`;
    changeElem.className = `stat-change ${iconClass}`; // Optional: for coloring

    // Optional: Change card color based on status
    valueElem.parentElement.classList.remove('opened', 'closed', 'lunch');
    valueElem.parentElement.classList.add(cardClass);
}

// Call once at page load, and then every minute to keep status updated
updateLaboratoryStatus(); // Initial call
setInterval(updateLaboratoryStatus, 60 * 1000);
//-------------------------------------------------Profile Section-------------------------------->

// Load current user's profile info
function loadUserProfile() {
    const userId = sessionStorage.getItem('loggedInUserId');
    const sessionId = sessionStorage.getItem('session_id');
    
    // Use session_id if available, otherwise try userId
    if (!sessionId && !userId) {
        console.log('No session data found, skipping profile load');
        return;
    }

    fetch(`get_user_profile.php?user_id=${encodeURIComponent(userId)}`)
        .then(response => response.json())
        .then(user => {
            if (user.error) {
                alert(user.error);
                return;
            }
            document.getElementById('firstName').textContent = user.first_name || '';
            document.getElementById('middleName').textContent = user.middle_name || '';
            document.getElementById('lastName').textContent = user.last_name || '';
            document.getElementById('profileName').textContent =
    `${user.first_name || ''} ${user.middle_name || ''} ${user.last_name || ''}`.replace(/\s+/g, ' ').trim();
    `${user.course || ''} | ${user.year_level || ''}`.replace(/^\s*\|\s*$/, '');


            document.getElementById('gender').textContent = user.gender || '';
            document.getElementById('dob').textContent = user.dob || '';
            document.getElementById('age').textContent = user.age || '';
            document.getElementById('address').textContent = user.address || '';
            document.getElementById('phone').textContent = user.contact || '';
            document.getElementById('email').textContent = user.email || '';
            document.getElementById('course').textContent = user.course || '';
            document.getElementById('yearLevel').textContent = user.year_level || '';
        })
        .catch((error) => {
            console.log('Profile load failed:', error);
            // Don't show alert, just log the error
        });
}
document.addEventListener('DOMContentLoaded', loadUserProfile);

// Example: Change password (user-side only)
const changePasswordForm = document.getElementById('changePasswordForm');
if (changePasswordForm) {
    changePasswordForm.onsubmit = function(e) {
        e.preventDefault();
        // ...change password logic here...
        alert('Password changed!');
        document.getElementById('changePasswordModal').style.display = 'none';
    };
}

// --- Calendar Render Logic -------------------------------------------------

// Get today's date as default
let today = new Date();
let currentMonth = today.getMonth();
let currentYear = today.getFullYear();

const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

const daysContainer = document.getElementById('daysContainer');
const monthYear = document.getElementById('monthYear');
const prevMonthBtn = document.getElementById('prevMonthBtn');
const nextMonthBtn = document.getElementById('nextMonthBtn');

// Render the calendar for selected month/year
function renderCalendar(month, year) {
    daysContainer.innerHTML = "";

    // Set header
    monthYear.textContent = `${monthNames[month]} ${year}`;

    // First day of the month (0=Sun)
    const firstDay = new Date(year, month, 1).getDay();

    // Number of days in month
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Previous month's last day
    const prevMonthLastDay = new Date(year, month, 0).getDate();

    // Fill blanks for previous month's trailing days (optional, else just blanks)
    for (let i = 0; i < firstDay; i++) {
        const blank = document.createElement('div');
        blank.className = 'calendar-day';
        blank.style.background = "none";
        blank.style.cursor = "default";
        daysContainer.appendChild(blank);
    }

    // Fill days of month
    for (let day = 1; day <= daysInMonth; day++) {
        const dayDiv = document.createElement('div');
        dayDiv.className = 'calendar-day';

        // Highlight today
        if (
            day === today.getDate() &&
            month === today.getMonth() &&
            year === today.getFullYear()
        ) {
            dayDiv.classList.add('today');
        }

        dayDiv.textContent = day;
        daysContainer.appendChild(dayDiv);
    }
}

// Handle month navigation
prevMonthBtn.addEventListener('click', function() {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    renderCalendar(currentMonth, currentYear);
});
nextMonthBtn.addEventListener('click', function() {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    renderCalendar(currentMonth, currentYear);
});

// Initial render
renderCalendar(currentMonth, currentYear);
//-------------------------------Logout Confirmation / Profile Button -------------------------------------->
const userProfile = document.getElementById('userProfile');
const dropdownMenu = document.getElementById('dropdownMenu');
const myProfileBtn = document.getElementById('myProfileBtn');
const logoutBtn = document.getElementById('logoutBtn');

// Toggle dropdown menu on click
if (userProfile && dropdownMenu) {
    userProfile.addEventListener('click', () => {
        const isVisible = dropdownMenu.style.display === 'flex';
        dropdownMenu.style.display = isVisible ? 'none' : 'flex';
    });
    // Close dropdown menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!userProfile.contains(e.target)) {
            dropdownMenu.style.display = 'none';
        }
    });
}

// My Profile button functionality
if (myProfileBtn) {
    myProfileBtn.addEventListener('click', () => {
        dropdownMenu.style.display = 'none';
        const profileSection = document.getElementById('profile-section');
        const allSections = document.querySelectorAll('.content-section');
        allSections.forEach(section => section.style.display = 'none');
        profileSection.style.display = 'block';
        profileSection.scrollIntoView({ behavior: 'smooth' });
    });
}

// Logout button functionality (with prevention if session is active)
if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
        // Check if may active session
        if (typeof currentSession !== "undefined" && currentSession) {
            alert("You cannot logout while your computer session is still active. Please end your session first.");
            // Optional: focus the End Session button if it exists
            const endBtn = document.getElementById('end-session-btn');
            if (endBtn) endBtn.focus();
            return;
        }
        const confirmLogout = confirm('Are you sure you want to log out?');
        if (confirmLogout) {
            const loggedInEmail = sessionStorage.getItem('loggedInEmail');
            if (loggedInEmail) {
                const users = JSON.parse(localStorage.getItem('users')) || [];
                const userIndex = users.findIndex(u => u.email === loggedInEmail);
                if (userIndex !== -1) {
                    users[userIndex].status = 'Inactive';
                    localStorage.setItem('users', JSON.stringify(users));
                }
            }
            sessionStorage.clear();
            window.location.href = 'Index.html';
        }
    });
}

document.addEventListener('DOMContentLoaded', loadUserProfile);