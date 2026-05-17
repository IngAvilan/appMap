import { Component, OnInit, OnDestroy } from '@angular/core';
import { Geolocation } from '@capacitor/geolocation';
import * as L from 'leaflet';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
  
})
export class HomePage implements OnInit, OnDestroy {
  private map!: L.Map;
  private marker!: L.Marker;

  constructor() {}

  ngOnInit() {
    // Inicializamos el mapa en una ubicación por defecto (ej. Bogotá, Colombia) 
    // hasta que el usuario decida localizarse.
    this.initMap();
  }

  private initMap() {
    this.map = L.map('mapId', {
      zoomControl: false // Ocultamos los botones +/- por defecto para una interfaz más limpia
    }).setView([4.60971, -74.08175], 12); 

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(this.map);

    // Agregamos el control de zoom en una esquina más accesible si lo deseas
    L.control.zoom({ position: 'topright' }).addTo(this.map);
  }

  async obtenerPunto() {
    try {
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true
      });
      
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      // Icono personalizado apuntando a la imagen que vas a guardar
      const customIcon = L.icon({
        iconUrl: 'assets/icon/marker-map.png',
        iconSize: [45, 45],
        iconAnchor: [22, 45], // El punto de anclaje debe ser la base inferior central del pin
        popupAnchor: [0, -40]
      });

      // Si el marcador ya existe, solo le movemos la posición. Si no, lo creamos.
      if (this.marker) {
        this.marker.setLatLng([lat, lng]);
      } else {
        this.marker = L.marker([lat, lng], { icon: customIcon }).addTo(this.map);
        this.marker.bindPopup('<b>¡Estás aquí!</b>').openPopup();
      }

      // Animación suave hacia la ubicación actual con un zoom de 16
      this.map.setView([lat, lng], 16);

    } catch (error) {
      console.error('Error al obtener la ubicación', error);
    }
  }

  // Buena práctica: Destruir el mapa al salir de la vista para liberar memoria
  ngOnDestroy() {
    if (this.map) {
      this.map.remove();
    }
  }
}