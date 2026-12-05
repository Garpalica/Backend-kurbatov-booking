from django.shortcuts import render

def index(request):
    response = render(request, 'lab4/index.html')
    response['Content-Security-Policy'] = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';"
    return response
