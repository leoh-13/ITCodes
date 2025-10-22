// Index.js - Student Login with PC Identifier and Database Integration

// Initialize PC identifier on page load
document.addEventListener('DOMContentLoaded', function() {
    // Show which PC this is
    const pcId = window.PCSystem ? window.PCSystem.getPCId() : 'PC-001';
    const room = window.PCSystem ? window.PCSystem.getRoom() : 'A';
    console.log(`This browser is: ${pcId} in Room ${room}`);
    
    // Optional: Display PC info on login page
    const loginContainer = document.querySelector('.login-container');
    if (loginContainer) {
        const pcInfo = document.createElement('div');
        pcInfo.style.cssText = 'text-align:center; margin-top:10px; color:#666; font-size:12px;';
        pcInfo.innerHTML = `<i class="fas fa-desktop"></i> ${pcId} - Room ${room}`;
        loginContainer.appendChild(pcInfo);
    }
});

// Using shared PC identifier functions from pc-system.js via window.PCSystem

// Login form handler
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const email = document.getElementById('student-id').value;
        const password = document.getElementById('student-password').value;
        const pcId = window.PCSystem ? window.PCSystem.getPCId() : 'PC-001';
        const room = window.PCSystem ? window.PCSystem.getRoom() : 'A';
        
        const formData = new FormData();
        formData.append('email', email);
        formData.append('password', password);
        formData.append('pc_id', pcId);
        formData.append('room', room);
        
        try {
            const response = await fetch('student_login.php', {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Save request ID and show waiting modal
                sessionStorage.setItem('request_id', data.request_id);
                sessionStorage.setItem('student_name', data.student_name);
                sessionStorage.setItem('pc_id', pcId);
                sessionStorage.setItem('room', room);
                
                alert(data.message);
                
                // Start polling for approval
                startApprovalPolling(data.request_id);
            } else {
                alert('Login failed: ' + (data.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Login error:', error);
            alert('Login request failed. Please try again.');
        }
    });
}

// Polling for admin approval
let pollingInterval = null;

function startApprovalPolling(requestId) {
    console.log('Waiting for admin approval...');
    
    // Show waiting message
    document.querySelector('.login-container').innerHTML = `
        <div style="text-align:center; padding:40px;">
            <i class="fas fa-spinner fa-spin" style="font-size:48px; color:#4CAF50; margin-bottom:20px;"></i>
            <h2>Waiting for Admin Approval...</h2>
            <p>Please wait while the administrator approves your login request.</p>
            <p style="margin-top:20px; color:#666;">Request ID: ${requestId}</p>
            <button onclick="cancelRequest()" class="btn" style="margin-top:20px; background:#f44336;">Cancel</button>
        </div>
    `;
    
    // Poll every 2 seconds
    pollingInterval = setInterval(async () => {
        try {
            const response = await fetch(`check_approval.php?request_id=${requestId}`);
            const data = await response.json();
            
            if (data.status === 'approved') {
                // Some DBs may take a moment to populate session row; wait until session_id is present
                if (!data.session_id) {
                    return; // keep polling until we receive a real session_id
                }
                clearInterval(pollingInterval);

                // Save session data
                sessionStorage.setItem('session_id', data.session_id);
                sessionStorage.setItem('end_time', data.end_time || '');

                // Also persist identifiers for fallback checks
                const pcId = sessionStorage.getItem('pc_id') || (window.PCSystem ? window.PCSystem.getPCId() : '');
                const room = sessionStorage.getItem('room') || (window.PCSystem ? window.PCSystem.getRoom() : '');
                if (pcId) sessionStorage.setItem('pc_id', pcId);
                if (room) sessionStorage.setItem('room', room);

                alert('✅ Approved! Redirecting to dashboard...');
                window.location.href = 'Userform.html';
                
            } else if (data.status === 'denied') {
                clearInterval(pollingInterval);
                alert('❌ Your request was denied by the administrator.');
                location.reload();
                
            } else if (data.status === 'not_found') {
                clearInterval(pollingInterval);
                alert('Request not found. Please try logging in again.');
                location.reload();
            }
            // else: still pending, keep polling
            
        } catch (error) {
            console.error('Polling error:', error);
        }
    }, 2000); // Check every 2 seconds
}

function cancelRequest() {
    if (pollingInterval) {
        clearInterval(pollingInterval);
    }
    location.reload();
}

// Check if already logged in
window.addEventListener('DOMContentLoaded', function() {
    const sessionId = sessionStorage.getItem('session_id');
    if (sessionId) {
        // Already logged in, redirect to dashboard
        window.location.href = 'Userform.html';
    }
});