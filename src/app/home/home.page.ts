import { Component, OnDestroy } from '@angular/core';
import { Geolocation } from '@capacitor/geolocation';
import * as L from 'leaflet';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: false,
})
export class HomePage implements OnDestroy {
  private map!: L.Map;
  private marker!: L.Marker;
  private resizeObserver!: ResizeObserver;

  constructor() {}

  ionViewDidEnter() {
    this.initMap();
  }

  private initMap() {
    if (this.map) {
      this.map.remove();
    }

    // Inicializamos el mapa con los controles nativos limpios
    this.map = L.map('mapId', {
      zoomControl: false,
      attributionControl: false
    }).setView([4.60971, -74.08175], 12);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: ''
    }).addTo(this.map);

    // 🔥 SOLUCIÓN ESTRICTA 1: Forzar actualización inmediata
    this.map.invalidateSize();

    // 🔥 SOLUCIÓN ESTRICTA 2: Un tiempo de espera más holgado por si el dispositivo es lento
    setTimeout(() => {
      if (this.map) {
        this.map.invalidateSize();
      }
    }, 800);

    // 🔥 SOLUCIÓN ESTRICTA 3: Monitorear el contenedor en tiempo real
    const mapContainer = document.getElementById('mapId');
    if (mapContainer) {
      this.resizeObserver = new ResizeObserver(() => {
        if (this.map) {
          this.map.invalidateSize();
        }
      });
      this.resizeObserver.observe(mapContainer);
    }
  }

  async obtenerPunto() {
    try {
      let status = await Geolocation.checkPermissions();
      
      if (status.location === 'denied' || status.location === 'prompt' || status.location === 'prompt-with-rationale') {
        status = await Geolocation.requestPermissions({ permissions: ['location'] });
        if (status.location !== 'granted') {
          alert('Se requieren los permisos de ubicación para mostrar tu posición.');
          return;
        }
      }

      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000
      });
      
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;

      const customIcon = L.icon({
        iconUrl: 'assets/icon/marker-map.png',
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -40]
      });

      if (this.marker) {
        this.marker.setLatLng([lat, lng]);
      } else {
        this.marker = L.marker([lat, lng], { icon: customIcon }).addTo(this.map);
        this.marker.bindPopup('<b>¡Estás aquí!</b>').openPopup();
      }

      this.map.setView([lat, lng], 16);
      
      // Volvemos a asegurar el tamaño al centrar la ubicación
      this.map.invalidateSize();

    } catch (error) {
      console.error('Error al obtener ubicación:', error);
      alert('Asegúrate de tener el GPS encendido en tu dispositivo.');
    }
  }

  ngOnDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
    if (this.map) {
      this.map.remove();
    }
  }
}