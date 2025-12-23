// Generate hours from 6am to 9pm
const hours = [];
for (let hour = 6; hour <= 21; hour++) {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    hours.push({
        value: hour,
        display: `${displayHour}:00 ${period}`,
        key: `hour_${hour}`
    });
}

// Load saved data from localStorage for a specific mode
function loadSavedData(mode) {
    const key = mode === 'on-school' ? 'lonelinessPerDayOnSchool' : 'lonelinessPerDayOffSchool';
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : {};
}

// Save data to localStorage for a specific mode
function saveData(data, mode) {
    const key = mode === 'on-school' ? 'lonelinessPerDayOnSchool' : 'lonelinessPerDayOffSchool';
    localStorage.setItem(key, JSON.stringify(data));
}

// Load saved mode from localStorage
function loadMode() {
    const saved = localStorage.getItem('lonelinessPerDayMode');
    return saved === 'on-school' ? 'on-school' : 'off-school';
}

// Save mode to localStorage
function saveMode(mode) {
    localStorage.setItem('lonelinessPerDayMode', mode);
}

// Render hour blocks for the current mode
function renderHourBlocks(mode) {
    const hoursGrid = document.getElementById('hoursGrid');
    if (!hoursGrid) return;
    
    // Clear existing blocks
    hoursGrid.innerHTML = '';
    
    // Load data for this mode
    const savedData = loadSavedData(mode);
    
    // Create hour blocks
    hours.forEach((hour, index) => {
        const hourKey = `${mode}_${hour.key}`;
        const hourBlock = createHourBlock(hour, savedData[hour.key] || '', mode);
        hoursGrid.appendChild(hourBlock);
    });
}

// Apply mode to the page
function applyMode(mode) {
    const body = document.body;
    const modeToggle = document.getElementById('modeToggle');
    const priorityText = document.getElementById('priorityText');
    const modeLabel = document.getElementById('modeLabel');
    const modeLabel2 = document.getElementById('modeLabel2');
    
    // Remove existing mode classes
    body.classList.remove('mode-off-school', 'mode-on-school');
    
    if (mode === 'on-school') {
        body.classList.add('mode-on-school');
        if (modeToggle) modeToggle.checked = true;
        if (priorityText) priorityText.textContent = 'Priority: Strictly Schoolwork';
        if (modeLabel) modeLabel.classList.remove('active');
        if (modeLabel2) modeLabel2.classList.add('active');
    } else {
        body.classList.add('mode-off-school');
        if (modeToggle) modeToggle.checked = false;
        if (priorityText) priorityText.textContent = 'Priority: Strictly Testosterone';
        if (modeLabel) modeLabel.classList.add('active');
        if (modeLabel2) modeLabel2.classList.remove('active');
    }
    
    // Render the hour blocks for this mode
    renderHourBlocks(mode);
    
    saveMode(mode);
}

// Initialize the planner
function initPlanner() {
    // Initialize mode toggle
    const currentMode = loadMode();
    applyMode(currentMode);
    
    const modeToggle = document.getElementById('modeToggle');
    if (modeToggle) {
        modeToggle.addEventListener('change', (e) => {
            const newMode = e.target.checked ? 'on-school' : 'off-school';
            applyMode(newMode);
        });
    }

    // Clear all button functionality
    const clearBtn = document.getElementById('clearAll');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            const currentMode = loadMode();
            if (confirm('Are you sure you want to clear all activities for ' + (currentMode === 'on-school' ? 'On School' : 'Off School') + ' mode?')) {
                const key = currentMode === 'on-school' ? 'lonelinessPerDayOnSchool' : 'lonelinessPerDayOffSchool';
                localStorage.removeItem(key);
                renderHourBlocks(currentMode);
            }
        });
    }
}

// Create an hour block element
function createHourBlock(hour, savedActivity, mode) {
    const hourBlock = document.createElement('div');
    hourBlock.className = 'hour-block';
    hourBlock.id = `${mode}_${hour.key}`;

    const isEditing = !savedActivity;
    const hasContent = savedActivity && savedActivity.trim() !== '';

    if (hasContent) {
        hourBlock.classList.add('has-content');
    }

    const hourHeader = document.createElement('div');
    hourHeader.className = 'hour-header';

    const hourLabel = document.createElement('div');
    hourLabel.className = 'hour-label';
    hourLabel.innerHTML = `
        <span class="time-icon">${hour.value}</span>
        <span>${hour.display}</span>
    `;

    hourHeader.appendChild(hourLabel);

    const hourContent = document.createElement('div');
    hourContent.className = 'hour-content';

    if (isEditing || !hasContent) {
        // Show input field
        const input = document.createElement('textarea');
        input.className = 'hour-input';
        input.placeholder = `What will you do at ${hour.display}?`;
        input.value = savedActivity || '';
        input.rows = 2;

        const saveBtn = document.createElement('button');
        saveBtn.className = 'save-btn';
        saveBtn.textContent = 'Save';
        saveBtn.addEventListener('click', () => {
            const activity = input.value.trim();
            const currentMode = loadMode();
            if (activity) {
                saveActivity(hour.key, activity, currentMode);
                hourBlock.classList.add('has-content');
                renderActivityDisplay(hourBlock, hour, activity, currentMode);
            } else {
                removeActivity(hour.key, currentMode);
                hourBlock.classList.remove('has-content');
                renderActivityDisplay(hourBlock, hour, '', currentMode);
            }
        });

        // Allow Enter+Shift for new line, Enter alone to save
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                saveBtn.click();
            }
        });

        hourContent.appendChild(input);
        hourContent.appendChild(saveBtn);
    } else {
        // Show saved activity
        renderActivityDisplay(hourBlock, hour, savedActivity, mode);
    }

    hourBlock.appendChild(hourHeader);
    hourBlock.appendChild(hourContent);

    return hourBlock;
}

// Render activity display
function renderActivityDisplay(hourBlock, hour, activity, mode) {
    const hourContent = hourBlock.querySelector('.hour-content');
    hourContent.innerHTML = '';

    const activityDisplay = document.createElement('div');
    activityDisplay.className = 'activity-display';
    if (!activity || activity.trim() === '') {
        activityDisplay.classList.add('empty');
        activityDisplay.textContent = `No activity planned for ${hour.display}`;
    } else {
        activityDisplay.textContent = activity;
    }

    const editBtn = document.createElement('button');
    editBtn.className = 'edit-btn';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => {
        // Switch to edit mode
        const input = document.createElement('textarea');
        input.className = 'hour-input';
        input.placeholder = `What will you do at ${hour.display}?`;
        input.value = activity || '';
        input.rows = 2;

        const saveBtn = document.createElement('button');
        saveBtn.className = 'save-btn';
        saveBtn.textContent = 'Save';
        saveBtn.addEventListener('click', () => {
            const newActivity = input.value.trim();
            const currentMode = loadMode();
            if (newActivity) {
                saveActivity(hour.key, newActivity, currentMode);
                hourBlock.classList.add('has-content');
                renderActivityDisplay(hourBlock, hour, newActivity, currentMode);
            } else {
                removeActivity(hour.key, currentMode);
                hourBlock.classList.remove('has-content');
                renderActivityDisplay(hourBlock, hour, '', currentMode);
            }
        });

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                saveBtn.click();
            }
        });

        hourContent.innerHTML = '';
        hourContent.appendChild(input);
        hourContent.appendChild(saveBtn);
        input.focus();
    });

    hourContent.appendChild(activityDisplay);
    hourContent.appendChild(editBtn);
}

// Save activity to localStorage
function saveActivity(key, activity, mode) {
    const data = loadSavedData(mode);
    data[key] = activity;
    saveData(data, mode);
}

// Remove activity from localStorage
function removeActivity(key, mode) {
    const data = loadSavedData(mode);
    delete data[key];
    saveData(data, mode);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initPlanner);

