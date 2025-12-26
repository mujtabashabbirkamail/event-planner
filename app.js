let events = JSON.parse(localStorage.getItem('eventPlanner')) || [];
let currentFilter = 'all';
let currentSort = 'date';
let editEventId = null;
let editStatus = 'planning';


const eventTitleInput = document.getElementById('event-title');
const eventTypeSelect = document.getElementById('event-type');
const eventDateInput = document.getElementById('event-date');
const eventLocationInput = document.getElementById('event-location');
const eventGuestsInput = document.getElementById('event-guests');
const eventBudgetInput = document.getElementById('event-budget');
const eventNotesInput = document.getElementById('event-notes');
const statusButtons = document.querySelectorAll('.status-btn');
const addEventBtn = document.getElementById('add-event-btn');
const searchEventInput = document.getElementById('search-event');
const filterButtons = document.querySelectorAll('.filter-btn');
const sortSelect = document.getElementById('sort-events');
const eventsContainer = document.getElementById('events-container');
const completedCount = document.getElementById('completed-count');
const upcomingCount = document.getElementById('upcoming-count');
const totalGuests = document.getElementById('total-guests');
const totalEvents = document.getElementById('total-events');


function init() {
    const now = new Date();
    const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    eventDateInput.value = today;
    eventDateInput.min = today;
    

    statusButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            statusButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    addEventBtn.addEventListener('click', addEvent);
    searchEventInput.addEventListener('input', filterAndSortEvents);
    
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            filterButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentFilter = this.dataset.filter;
            filterAndSortEvents();
        });
    });
    
    sortSelect.addEventListener('change', function() {
        currentSort = this.value;
        filterAndSortEvents();
    });
    
    loadEvents();
    updateStats();
    filterAndSortEvents();
}

function addEvent() {
    const title = eventTitleInput.value.trim();
    const type = eventTypeSelect.value;
    const date = eventDateInput.value;
    const location = eventLocationInput.value.trim();
    const guests = parseInt(eventGuestsInput.value);
    const budget = parseFloat(eventBudgetInput.value);
    const notes = eventNotesInput.value.trim();
    const status = document.querySelector('.status-btn.active').dataset.status;
    
    if (!title) {
        showMessage('Please enter event title', 'error');
        return;
    }
    
    if (!date) {
        showMessage('Please select date and time', 'error');
        return;
    }
    
    const event = {
        id: Date.now(),
        title: title,
        type: type,
        date: date,
        location: location,
        guests: guests || 0,
        budget: budget || 0,
        notes: notes,
        status: status,
        addedDate: new Date().toISOString()
    };
    
    events.push(event);
    localStorage.setItem('eventPlanner', JSON.stringify(events));
    
    // Clear form
    eventTitleInput.value = '';
    eventLocationInput.value = '';
    eventGuestsInput.value = '';
    eventBudgetInput.value = '';
    eventNotesInput.value = '';
    
    updateStats();
    filterAndSortEvents();
    showMessage(`"${title}" added successfully!`, 'success');
}

function loadEvents() {
    eventsContainer.innerHTML = '';
    
    if (events.length === 0) {
        eventsContainer.innerHTML = `
            <div class="empty-events">
                <div class="empty-icon">
                    <i class="fas fa-calendar"></i>
                </div>
                <h3>No events planned yet</h3>
                <p>Plan your first event using the form on the left!</p>
            </div>
        `;
        return;
    }
}

function filterAndSortEvents() {
    let filteredEvents = [...events];
    
    if (currentFilter !== 'all') {
        if (['planning', 'upcoming', 'completed'].includes(currentFilter)) {
            filteredEvents = filteredEvents.filter(event => event.status === currentFilter);
        } else {
            filteredEvents = filteredEvents.filter(event => event.type === currentFilter);
        }
    }
    
    const searchText = searchEventInput.value.toLowerCase();
    if (searchText) {
        filteredEvents = filteredEvents.filter(event => 
            event.title.toLowerCase().includes(searchText) || 
            event.location.toLowerCase().includes(searchText)
        );
    }
    
    filteredEvents.sort((a, b) => {
        switch (currentSort) {
            case 'guests':
                return b.guests - a.guests;
            case 'budget':
                return b.budget - a.budget;
            case 'title':
                return a.title.localeCompare(b.title);
            default:
                return new Date(a.date) - new Date(b.date);
        }
    });
    
    displayEvents(filteredEvents);
}

function displayEvents(eventList) {
    eventsContainer.innerHTML = '';
    
    if (eventList.length === 0) {
        eventsContainer.innerHTML = `
            <div class="empty-events">
                <i class="fas fa-search"></i>
                <h3>No events found</h3>
                <p>Try changing your search or filter</p>
            </div>
        `;
        return;
    }
    
    eventList.forEach((event, index) => {
        const eventElement = document.createElement('div');
        eventElement.className = `event-card ${event.status}`;
        eventElement.innerHTML = `
            <div class="event-header">
                <div class="event-title">${event.title}</div>
                <div class="event-date">${new Date(event.date).toLocaleString()}</div>
            </div>
            <div class="event-meta">
                <div class="event-type">${event.type}</div>
                <div class="event-location">📍 ${event.location}</div>
                <div class="event-guests">👥 ${event.guests}</div>
                <div class="event-budget">💰 $${event.budget}</div>
                <div class="event-status">${event.status}</div>
            </div>
            <div class="event-notes">${event.notes}</div>
            <div class="event-actions">
                <button class="event-btn edit-btn" onclick="openEditModal(${event.id})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="event-btn toggle-btn" onclick="toggleEventStatus(${event.id})">
                    <i class="fas fa-sync-alt"></i> Change Status
                </button>
                <button class="event-btn delete-btn" onclick="deleteEvent(${event.id})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;
        eventsContainer.appendChild(eventElement);
    });
}

function updateStats() {
    const completedEvents = events.filter(event => event.status === 'completed');
    const upcomingEvents = events.filter(event => event.status === 'upcoming');
    const totalGuestsCount = events.reduce((sum, event) => sum + (event.guests || 0), 0);
    
    completedCount.textContent = completedEvents.length;
    upcomingCount.textContent = upcomingEvents.length;
    totalGuests.textContent = totalGuestsCount;
    totalEvents.textContent = events.length;
}

function showMessage(text, type) {
    const message = document.createElement('div');
    message.className = `message-toast ${type}`;
    message.textContent = text;
    document.body.appendChild(message);
    
    setTimeout(() => {
        message.remove();
    }, 3000);
}

document.addEventListener('DOMContentLoaded', init);