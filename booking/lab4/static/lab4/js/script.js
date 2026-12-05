let currentRoomId = null;
let currentRoomName = '';

function getCsrfToken() {
    const cookie = document.cookie
        .split('; ')
        .find(row => row.startsWith('csrftoken='));
    return cookie ? decodeURIComponent(cookie.split('=')[1]) : null;
}

function loadRooms() {
    fetch('/db/api/rooms/')
        .then(response => response.json())
        .then(data => {
            const container = document.getElementById('rooms-container');
            container.innerHTML = '';

            data.rooms.forEach(room => {
                const roomDiv = document.createElement('div');
                roomDiv.className = 'room-card';

                const title = document.createElement('h3');
                title.textContent = room.name;

                const idText = document.createElement('p');
                idText.textContent = `ID: ${room.id}`;
                roomDiv.appendChild(idText);

                const ownerText = document.createElement('p');
                ownerText.textContent = `Владелец: ${room.owner__username || 'Неизвестен'}`;
                roomDiv.appendChild(ownerText);

                const capacity = document.createElement('p');
                capacity.textContent = `Вместимость: ${room.capacity}`;

                const delBtn = document.createElement('button');
                delBtn.textContent = 'Удалить';
                delBtn.onclick = () => deleteRoom(room.id);

                const editBtn = document.createElement('button');
                editBtn.textContent = 'Ред.';
                editBtn.style.marginRight = '5px';
                editBtn.onclick = () => editRoom(room.id, room.name);

                const bookingsBtn = document.createElement('button');
                bookingsBtn.textContent = 'Брони';
                bookingsBtn.style.marginRight = '5px';
                bookingsBtn.onclick = () => loadBookings(room.id, room.name);

                const btnContainer = document.createElement('div');
                btnContainer.appendChild(bookingsBtn);
                btnContainer.appendChild(editBtn);
                btnContainer.appendChild(delBtn);

                roomDiv.appendChild(title);
                roomDiv.appendChild(capacity);
                roomDiv.appendChild(btnContainer);

                container.appendChild(roomDiv);
            });
        })
        .catch(error => console.error("Ошибка загрузки:", error));
}

loadRooms();

document.getElementById('login-btn').addEventListener('click', function() {
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    const errorDisplay = document.getElementById('login-error');
    errorDisplay.textContent = '';

    fetch('/auth/login/bearer/', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username, password: password })
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(errData => {
                throw new Error(errData.error || 'Ошибка входа');
            });
        }
        return response.json();
    })
    .then(data => {
        document.getElementById('login-section').style.display = 'none';
        document.getElementById('auth-section').style.display = 'block';
    })
    .catch(error => {
        errorDisplay.textContent = error.message;
    });
});

document.getElementById('logout-btn').addEventListener('click', function() {
    fetch('/auth/logout/', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
            'X-CSRFToken': getCsrfToken()
        }
    })
    .then(() => {
        location.reload();
    });
});

document.getElementById('create-room-btn').addEventListener('click', function() {
    const name = document.getElementById('room-name').value;
    const capacityValue = document.getElementById('room-capacity').value;
    const capacity = parseInt(capacityValue, 10);
    const errorDisplay = document.getElementById('create-error');
    errorDisplay.textContent = '';

    fetch('/db/api/rooms/', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCsrfToken()
        },
        body: JSON.stringify({ name: name, capacity: capacity })
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(errData => {
                throw new Error(errData.error || 'Ошибка создания');
            });
        }
        return response.json();
    })
    .then(data => {
        document.getElementById('room-name').value = '';
        document.getElementById('room-capacity').value = '';
        loadRooms();
    })
    .catch(error => {
        errorDisplay.textContent = error.message;
    });
});

function deleteRoom(id) {
    if (!confirm('Вы уверены, что хотите удалить эту комнату?')) return;

    fetch(`/db/api/rooms/${id}/`, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: {
            'X-CSRFToken': getCsrfToken()
        }
    })
    .then(response => {
        if (response.status === 204) {
            loadRooms();
        } else {
            return response.json().then(errData => {
                throw new Error(errData.error || 'Ошибка удаления');
            });
        }
    })
    .catch(error => {
        alert(error.message);
    });
}


function editRoom(id, currentName) {
    const newName = prompt("Введите новое название комнаты:", currentName);
    if (newName && newName !== currentName) {
        fetch(`/db/api/rooms/${id}/`, {
            method: 'PATCH',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCsrfToken()
            },
            body: JSON.stringify({ name: newName })
        })
        .then(response => {
            if (!response.ok) {
                return response.json().then(err => { throw new Error(err.error); });
            }
            loadRooms();
        })
        .catch(error => alert(error.message));
    }
}

function loadBookings(roomId, roomName) {
    currentRoomId = roomId;
    currentRoomName = roomName;
    document.getElementById('current-room-name').textContent = `"${roomName}"`;
    document.getElementById('booking-error').textContent = '';
    const list = document.getElementById('bookings-list');
    list.innerHTML = '<li>Загрузка...</li>';
    document.getElementById('bookings-section').style.display = 'block';

    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    fetch(`/db/api/rooms/${roomId}/bookings/?tz=${encodeURIComponent(tz)}`)
        .then(res => res.json())
        .then(bookings => {
            list.innerHTML = '';
            if (bookings.length === 0) {
                list.innerHTML = '<li>Броней пока нет</li>';
                return;
            }
            bookings.forEach(b => {
                const li = document.createElement('li');
                li.textContent = `С ${new Date(b.start_datetime).toLocaleString()} по ${new Date(b.end_datetime).toLocaleString()}`;
                list.appendChild(li);
            });
        })
        .catch(err => {
            list.innerHTML = '<li>Ошибка загрузки броней</li>';
            console.error(err);
        });
}

document.getElementById('create-booking-btn').addEventListener('click', function() {
    if (!currentRoomId) return;
    const startVal = document.getElementById('booking-start').value;
    const endVal = document.getElementById('booking-end').value;
    const errorDisplay = document.getElementById('booking-error');
    errorDisplay.textContent = '';

    if (!startVal || !endVal) {
        errorDisplay.textContent = 'Укажите дату и время начала и конца брони';
        return;
    }

    fetch(`/db/api/rooms/${currentRoomId}/bookings/`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCsrfToken()
        },
        body: JSON.stringify({
            start_datetime: new Date(startVal).toISOString(),
            end_datetime: new Date(endVal).toISOString()
        })
    })
    .then(response => {
        if (!response.ok) {
            return response.json().then(errData => {
                throw new Error(errData.error || 'Ошибка создания брони');
            });
        }
        return response.json();
    })
    .then(() => {
        document.getElementById('booking-start').value = '';
        document.getElementById('booking-end').value = '';
        loadBookings(currentRoomId, currentRoomName);
    })
    .catch(error => {
        errorDisplay.textContent = error.message;
    });
});