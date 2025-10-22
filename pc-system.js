// ============================================
// PC IDENTIFIER SYSTEM
// This identifies which PC the student is on
// ============================================

// Get or create PC ID for this browser/computer
function getPCIdentifier() {
    let pcId = localStorage.getItem('pc_identifier');
    
    // If no PC ID exists, let user choose/set it
    if (!pcId) {
        pcId = prompt('Please enter this PC number (e.g., PC-001, PC-002):');
        if (pcId) {
            // Format it properly
            pcId = pcId.toUpperCase().trim();
            if (!pcId.startsWith('PC-')) {
                pcId = 'PC-' + pcId.padStart(3, '0');
            }
            localStorage.setItem('pc_identifier', pcId);
        } else {
            // Default if user cancels
            pcId = 'PC-' + String(Math.floor(Math.random() * 999) + 1).padStart(3, '0');
            localStorage.setItem('pc_identifier', pcId);
        }
    }
    
    return pcId;
}

// Get or create Room identifier
function getRoomIdentifier() {
    let room = localStorage.getItem('room_identifier');
    
    if (!room) {
        room = prompt('Please enter room (A or B):');
        if (room) {
            room = room.toUpperCase().trim();
            if (room !== 'A' && room !== 'B') {
                room = 'A'; // default
            }
            localStorage.setItem('room_identifier', room);
        } else {
            room = 'A'; // default
        }
    }
    
    return room;
}

// Reset PC identifier (for testing/switching PCs)
function resetPCIdentifier() {
    localStorage.removeItem('pc_identifier');
    localStorage.removeItem('room_identifier');
    alert('PC identifier reset. Reload page to set new PC.');
}

// Display current PC info (useful for debugging)
function showPCInfo() {
    const pcId = getPCIdentifier();
    const room = getRoomIdentifier();
    console.log(`This browser is configured as: ${pcId} in Room ${room}`);
    return { pcId, room };
}

// Export functions
window.PCSystem = {
    getPCId: getPCIdentifier,
    getRoom: getRoomIdentifier,
    reset: resetPCIdentifier,
    showInfo: showPCInfo
};