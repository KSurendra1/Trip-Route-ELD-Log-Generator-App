from django.urls import path
from . import views

urlpatterns = [
    path('route/', views.calculate_route, name='calculate_route'),
    path('generate-output/', views.generate_output, name='generate_output'),
]
