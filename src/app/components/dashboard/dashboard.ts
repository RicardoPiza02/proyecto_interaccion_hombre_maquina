import { Component, ViewChild } from '@angular/core';
import { Alerts } from "../widgets/alerts/alerts";
import { Chat } from "../widgets/chat/chat";
import { DigitalTwinComponent } from '../digital-twin/digital-twin.component';

@Component({
  selector: 'app-dashboard',
  imports: [Alerts, Chat, DigitalTwinComponent],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  
  // 1. Capturamos la referencia del componente del gemelo digital que está en tu HTML
  @ViewChild(DigitalTwinComponent) digitalTwin!: DigitalTwinComponent;

  // 2. Agregamos la función que los botones del HTML están llamando al hacer click
  public cambiarPisoFiltrado(pisoSeleccionado: number): void {
    
    // Si el componente 3D existe, le ordenamos ejecutar su lógica de filtrado
    if (this.digitalTwin) {
      this.digitalTwin.filtrarPiso(pisoSeleccionado);
    }

    // 3. Cambiamos las clases visuales de los botones usando JS nativo 
    // Esto evita que Angular altere el DOM y arruine el canvas de Three.js
    const botones = ['btn-piso-3', 'btn-piso-2', 'btn-piso-1', 'btn-piso-0'];

    botones.forEach(id => {
      const boton = document.getElementById(id);
      if (!boton) return;

      if (id === `btn-piso-${pisoSeleccionado}`) {
        // Estilo activo (Azul iluminado de Tailwind)
        boton.className = "w-8 h-8 rounded text-sm bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-600/50 transition-all";
      } else {
        // Estilo inactivo (Gris)
        boton.className = id === 'btn-piso-0' 
          ? "w-8 h-8 rounded text-xs text-slate-400 hover:bg-slate-700 transition-all"
          : "w-8 h-8 rounded text-sm text-slate-400 hover:bg-slate-700 transition-all";
      }
    });
  }
}