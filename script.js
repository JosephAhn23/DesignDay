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

// Load saved data from localStorage
function loadSavedData() {
    const saved = localStorage.getItem('lonelinessPerDay');
    return saved ? JSON.parse(saved) : {};
}

// Save data to localStorage
function saveData(data) {
    localStorage.setItem('lonelinessPerDay', JSON.stringify(data));
}

// Initialize the planner
function initPlanner() {
    const hoursGrid = document.getElementById('hoursGrid');
    const savedData = loadSavedData();

    hours.forEach((hour, index) => {
        const hourBlock = createHourBlock(hour, savedData[hour.key] || '');
        hoursGrid.appendChild(hourBlock);
    });

    // Clear all button functionality
    document.getElementById('clearAll').addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all activities?')) {
            localStorage.removeItem('lonelinessPerDay');
            location.reload();
        }
    });
}

// Create an hour block element
function createHourBlock(hour, savedActivity) {
    const hourBlock = document.createElement('div');
    hourBlock.className = 'hour-block';
    hourBlock.id = hour.key;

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
            if (activity) {
                saveActivity(hour.key, activity);
                hourBlock.classList.add('has-content');
                renderActivityDisplay(hourBlock, hour, activity);
            } else {
                removeActivity(hour.key);
                hourBlock.classList.remove('has-content');
                renderActivityDisplay(hourBlock, hour, '');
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
        renderActivityDisplay(hourBlock, hour, savedActivity);
    }

    hourBlock.appendChild(hourHeader);
    hourBlock.appendChild(hourContent);

    return hourBlock;
}

// Render activity display
function renderActivityDisplay(hourBlock, hour, activity) {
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
            if (newActivity) {
                saveActivity(hour.key, newActivity);
                hourBlock.classList.add('has-content');
                renderActivityDisplay(hourBlock, hour, newActivity);
            } else {
                removeActivity(hour.key);
                hourBlock.classList.remove('has-content');
                renderActivityDisplay(hourBlock, hour, '');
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
function saveActivity(key, activity) {
    const data = loadSavedData();
    data[key] = activity;
    saveData(data);
}

// Remove activity from localStorage
function removeActivity(key) {
    const data = loadSavedData();
    delete data[key];
    saveData(data);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initPlanner);

