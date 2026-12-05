from django.contrib import admin
from django.urls import path, include
from . import views

urlpatterns = [
    path('register/', views.RegisterUser.as_view(), name='register'),
    path('me/', views.AboutUser.as_view(), name='register'),
    path('login/bearer/', views.LoginUserBearer.as_view(), name='login_bearer'),
    path('logout/', views.LogoutUser.as_view()),
]
