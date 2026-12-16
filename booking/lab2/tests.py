import json
from django.contrib.auth import get_user_model
from django.test import TestCase


class RoomsApiTests(TestCase):
    def setUp(self):
        User = get_user_model()
        self.user = User.objects.create_user(username='testuser', password='password123')

    def test_create_room_success(self):
        self.client.force_login(self.user)
        response = self.client.post(
            '/db/api/rooms/',
            data=json.dumps({'name': 'CI-Room-1', 'capacity': 10}),
            content_type='application/json',
        )
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()['name'], 'CI-Room-1')

    def test_get_room_not_found(self):
        response = self.client.get('/db/api/rooms/99999/')
        self.assertEqual(response.status_code, 404)

    def test_create_room_unauthorized(self):
        response = self.client.post(
            '/db/api/rooms/',
            data=json.dumps({'name': 'NoAuth-Room', 'capacity': 5}),
            content_type='application/json',
        )
        self.assertEqual(response.status_code, 401)
