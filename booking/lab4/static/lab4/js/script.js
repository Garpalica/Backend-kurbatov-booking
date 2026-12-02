let authToken = null;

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

                roomDiv.appendChild(title);
                roomDiv.appendChild(capacity);
                roomDiv.appendChild(delBtn);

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
        authToken = data.access_token;
        console.log("Токен получен:", authToken);

        document.getElementById('login-section').style.display = 'none';
        document.getElementById('auth-section').style.display = 'block';
    })
    .catch(error => {
        errorDisplay.textContent = error.message;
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
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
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
        headers: {
            'Authorization': `Bearer ${authToken}`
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