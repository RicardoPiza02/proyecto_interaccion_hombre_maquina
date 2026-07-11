import { Component, ElementRef, AfterViewInit, ViewChild, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

@Component({
  selector: 'app-digital-twin',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="canvas-container" #rendererContainer></div>
  `,
  styles: [`
    .canvas-container {
      width: 100%;
      height: 100%;
      min-height: 500px;
      position: relative;
    }
  `]
})
export class DigitalTwinComponent implements OnInit, AfterViewInit {
  
  @ViewChild('rendererContainer', { static: true }) 
  public rendererContainer!: ElementRef<HTMLDivElement>;

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls!: OrbitControls;

  ngOnInit(): void {}

  ngAfterViewInit(): void {
    this.initThree();
    this.crearEstructuraMall();
    this.animate();
  }

  private initThree(): void {
    const container = this.rendererContainer.nativeElement;
    const width = container.clientWidth;
    const height = container.clientHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#1a1a1e');

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.set(100, 90, 140);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true; 
    this.controls.dampingFactor = 0.05;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.05;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(60, 120, 60);
    dirLight.castShadow = true;
    this.scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0x88bbff, 0.5);
    fillLight.position.set(-60, 50, -60);
    this.scene.add(fillLight);
  }

  private crearEstructuraMall(): void {
    // 1. TERRENO BASE GENERAL
    const floorGeo = new THREE.PlaneGeometry(240, 160);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1f, roughness: 0.8 });
    const mainFloor = new THREE.Mesh(floorGeo, floorMat);
    mainFloor.rotation.x = -Math.PI / 2;
    mainFloor.receiveShadow = true;
    this.scene.add(mainFloor);

    // MATERIALES ELEGANTES
    const pbrPasillo = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.08, metalness: 0.1 });
    const pbrPared = new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.5 });
    const pbrMetal = new THREE.MeshStandardMaterial({ color: 0xdcdde1, roughness: 0.2, metalness: 0.8 });
    const pbrCristal = new THREE.MeshStandardMaterial({ color: 0x74b9ff, transparent: true, opacity: 0.3, roughness: 0.05 });
    const marcoHuecoMat = new THREE.MeshStandardMaterial({ color: 0x2c3e50, roughness: 0.4 });

    // --- SUELOS ESTRUCTURALES: PISO 1 ---
    const sueloP1 = new THREE.Mesh(new THREE.BoxGeometry(170, 0.2, 90), pbrPasillo);
    sueloP1.receiveShadow = true;
    sueloP1.name = 'PISO_1_Suelo';
    this.scene.add(sueloP1);

    // --- SUELOS ESTRUCTURALES: PISO 2 (UNIFICADOS Y CONTINUOS) ---
    // Dos grandes plataformas continuas (Norte y Sur) para eliminar huecos ilógicos
    const tramosP2 = [
      { geo: [170, 0.2, 44], pos: [0, 6, -27.5], name: 'Ala_Norte_Continua' },
      { geo: [170, 0.2, 44], pos: [0, 6, 27.5], name: 'Ala_Sur_Continua' }
    ];

    tramosP2.forEach((t) => {
      const malla = new THREE.Mesh(new THREE.BoxGeometry(t.geo[0], t.geo[1], t.geo[2]), pbrPasillo);
      malla.position.set(t.pos[0], t.pos[1], t.pos[2]);
      malla.receiveShadow = true;
      malla.name = `PISO_2_Suelo_${t.name}`;
      this.scene.add(malla);

      // Barandillas del Piso 2 perimetrales al vacío central
      const barandillaGeo = new THREE.BoxGeometry(t.geo[0], 1.2, 0.1);
      const barandilla = new THREE.Mesh(barandillaGeo, pbrCristal);
      const desplazarZ = t.pos[2] > 0 ? - (t.geo[2] / 2) : (t.geo[2] / 2);
      barandilla.position.set(t.pos[0], 6.6, t.pos[2] + desplazarZ);
      barandilla.name = `PISO_2_Barandilla_${t.name}`;
      this.scene.add(barandilla);
    });

    // PASILLOS CONECTORES PARA EL ASCENSOR CENTRAL (NORTE Y SUR)
    const puenteAscensorNorte = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 20), pbrPasillo);
    puenteAscensorNorte.position.set(-5, 6, -10);
    puenteAscensorNorte.name = 'PISO_2_Puente_Ascensor_Norte';
    this.scene.add(puenteAscensorNorte);

    const puenteAscensorSur = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 20), pbrPasillo);
    puenteAscensorSur.position.set(-5, 6, 10);
    puenteAscensorSur.name = 'PISO_2_Puente_Ascensor_Sur';
    this.scene.add(puenteAscensorSur);

    const crearBarandillasPuente = (xCent: number, zCent: number) => {
      const bIzq = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.2, 20), pbrCristal);
      bIzq.position.set(xCent - 5, 6.6, zCent);
      bIzq.name = 'PISO_2_Barandilla_Puente_Izq';
      
      const bDer = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.2, 20), pbrCristal);
      bDer.position.set(xCent + 5, 6.6, zCent);
      bDer.name = 'PISO_2_Barandilla_Puente_Der';
      
      this.scene.add(bIzq, bDer);
    };
    crearBarandillasPuente(-5, -10);
    crearBarandillasPuente(-5, 10);

    // --- SUELOS ESTRUCTURALES: PISO 3 (UNIFICADO Y CONTINUO) ---
    const sueloP3_Unificado = new THREE.Mesh(new THREE.BoxGeometry(150, 0.2, 40), pbrPasillo);
    sueloP3_Unificado.position.set(10, 11.8, 30);
    sueloP3_Unificado.name = 'PISO_3_Suelo_Principal';
    this.scene.add(sueloP3_Unificado);

    const barandillaP3_Continua = new THREE.Mesh(new THREE.BoxGeometry(150, 1.2, 0.1), pbrCristal);
    barandillaP3_Continua.position.set(10, 12.6, 10);
    barandillaP3_Continua.name = 'PISO_3_Barandilla_Principal';
    this.scene.add(barandillaP3_Continua);

    // RECUADROS / MARCOS DE HUECOS DONDE COMPENETRAN LAS ESCALERAS
    const agregarMarcoHuecoEscalera = (x: number, y: number, z: number, ancho: number, prof: number) => {
      const grupoMarco = new THREE.Group();
      grupoMarco.name = `PISO_${y === 6 ? 2 : 3}_Marco_Escalera`;

      const grosorBorde = 0.4;
      const altoBorde = 0.25;

      const barraN = new THREE.Mesh(new THREE.BoxGeometry(ancho, altoBorde, grosorBorde), marcoHuecoMat);
      barraN.position.set(0, 0, -prof / 2);
      const barraS = new THREE.Mesh(new THREE.BoxGeometry(ancho, altoBorde, grosorBorde), marcoHuecoMat);
      barraS.position.set(0, 0, prof / 2);
      const barraI = new THREE.Mesh(new THREE.BoxGeometry(grosorBorde, altoBorde, prof), marcoHuecoMat);
      barraI.position.set(-ancho / 2, 0, 0);
      const barraD = new THREE.Mesh(new THREE.BoxGeometry(grosorBorde, altoBorde, prof), marcoHuecoMat);
      barraD.position.set(ancho / 2, 0, 0);

      grupoMarco.add(barraN, barraS, barraI, barraD);
      grupoMarco.position.set(x, y + 0.1, z);
      this.scene.add(grupoMarco);
    };

    agregarMarcoHuecoEscalera(-47.5, 6, 0, 6, 16); 
    agregarMarcoHuecoEscalera(37.5, 6, 0, 6, 16);  
    agregarMarcoHuecoEscalera(18, 6, 30, 6, 6);   
    agregarMarcoHuecoEscalera(19.5, 12, 20, 14, 6); 

    // --- FUNCIÓN INTERNA: CREACIÓN DE TIENDAS DETALLADAS ---
    const crearTiendaDetallada = (x: number, z: number, ancho: number, prof: number, piso: number, nombre: string, colorMarca: number) => {
      const alto = 5;
      const y = (piso - 1) * 6 + (alto / 2);
      const grupoTienda = new THREE.Group();
      grupoTienda.name = `PISO_${piso}_${nombre}`;

      const pTrasera = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, 0.5), pbrPared);
      pTrasera.position.set(0, 0, -prof / 2);
      grupoTienda.add(pTrasera);

      const pIzq = new THREE.Mesh(new THREE.BoxGeometry(0.5, alto, prof), pbrPared);
      pIzq.position.set(-ancho / 2, 0, 0);
      grupoTienda.add(pIzq);

      const pDer = new THREE.Mesh(new THREE.BoxGeometry(0.5, alto, prof), pbrPared);
      pDer.position.set(ancho / 2, 0, 0);
      grupoTienda.add(pDer);

      const letrero = new THREE.Mesh(new THREE.BoxGeometry(ancho, 1, 1), new THREE.MeshStandardMaterial({ color: colorMarca }));
      letrero.position.set(0, alto / 2 + 0.5, prof / 2);
      grupoTienda.add(letrero);

      for (let i = -ancho / 4; i <= ancho / 4; i += Math.max(ancho / 2, 5)) {
        const estante = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3), pbrMetal);
        estante.position.set(i, -1, 0);
        grupoTienda.add(estante);

        const ropa = new THREE.Mesh(new THREE.BoxGeometry(2, 1.5, 1), new THREE.MeshStandardMaterial({ color: colorMarca }));
        ropa.position.set(i, -0.5, 0);
        grupoTienda.add(ropa);
      }

      grupoTienda.position.set(x, y, z);
      this.scene.add(grupoTienda);
    };

    // --- LLAMADAS A LOCALES COMERCIALES ---
    crearTiendaDetallada(-65, -5, 20, 16, 1, 'Pycca', 0x1e3a8a);
    crearTiendaDetallada(-15, -42, 30, 12, 1, 'Locales_Norte_A', 0x374151);
    crearTiendaDetallada(15, -42, 25, 12, 1, 'Bebemundo_Zone', 0xd97706);
    crearTiendaDetallada(-20, 42, 25, 12, 1, 'Tuti', 0xdc2626);
    crearTiendaDetallada(5, 42, 20, 12, 1, 'Sweet_Coffee_P1', 0xb45309);

    crearTiendaDetallada(-65, -5, 20, 16, 2, 'Zara_Store', 0x1e293b);
    crearTiendaDetallada(-15, -42, 30, 12, 2, 'American_Eagle', 0xc2410c);
    crearTiendaDetallada(15, -42, 25, 12, 2, 'Apple_Store', 0x6b7280);
    crearTiendaDetallada(-20, 42, 25, 12, 2, 'HM_Store', 0x991b1b);
    crearTiendaDetallada(15, 42, 25, 12, 2, 'Marathon_Sports', 0x2563eb);

    crearTiendaDetallada(-70, -35, 25, 25, 1, 'Sukasa', 0x4b5563);
    crearTiendaDetallada(62, 0, 30, 80, 1, 'Megamaxi', 0x16a34a);

    // --- PATIO DE COMIDAS (PISO 3) ---
    const crearPatioComidas = (x: number, z: number, ancho: number, prof: number, piso: number) => {
      const y = (piso - 1) * 6;
      const grupoComedor = new THREE.Group();
      grupoComedor.name = `PISO_${piso}_Restaurante_Alta_SweetCoffee`;

      const base = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.1, prof), new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.6 }));
      grupoComedor.add(base);

      for (let mx = -ancho / 3; mx <= ancho / 3; mx += 10) {
        for (let mz = -prof / 3; mz <= prof / 3; mz += 8) {
          const tablero = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.1, 12), pbrPared);
          tablero.position.set(mx, 1.5, mz);
          const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.5), pbrMetal);
          pata.position.set(mx, 0.75, mz);
          grupoComedor.add(tablero, pata);

          const sillaMat = new THREE.MeshStandardMaterial({ color: 0x4a5568 });
          const silla1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), sillaMat);
          silla1.position.set(mx - 2, 0.4, mz);
          const silla2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), sillaMat);
          silla2.position.set(mx + 2, 0.4, mz);
          grupoComedor.add(silla1, silla2);
        }
      }
      grupoComedor.position.set(x, y, z);
      this.scene.add(grupoComedor);
    };

    crearPatioComidas(22, 42, 20, 12, 3);

    // Terraza P3
    const terrazaGeo = new THREE.BoxGeometry(30, 0.2, 30);
    const terrazaMesh = new THREE.Mesh(terrazaGeo, new THREE.MeshStandardMaterial({ color: 0x7f8c8d }));
    terrazaMesh.position.set(42.5, 12.1, 35); 
    terrazaMesh.name = 'PISO_3_Terraza_Esquina';
    this.scene.add(terrazaMesh);

    // --- ASCENSOR PANORÁMICO CENTRAL ---
    const grupoElevador = new THREE.Group();
    grupoElevador.name = 'PISO_ALL_Estructura_Ascensor_Completo';

    const torre = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 20, 16, 1, true), pbrCristal);
    torre.position.set(0, 10, 0);
    grupoElevador.add(torre);

    const anilloP1 = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.1, 0.5, 16), pbrMetal);
    anilloP1.position.set(0, 0.2, 0);
    const anilloP2 = new THREE.Mesh(new THREE.CylinderGeometry(4.1, 4.1, 0.5, 16), pbrMetal);
    anilloP2.position.set(0, 6.2, 0); 
    grupoElevador.add(anilloP1, anilloP2);

    const cabina = new THREE.Mesh(new THREE.BoxGeometry(4, 4.5, 4), new THREE.MeshStandardMaterial({ color: 0x10ac84, metalness: 0.5, roughness: 0.1 }));
    cabina.position.set(0, 6.2, 0); 
    grupoElevador.add(cabina);

    grupoElevador.position.set(-5, 0, 0);
    this.scene.add(grupoElevador);

    // --- ESCALERAS MECÁNICAS ---
    const agregarEscaleraDetallada = (x: number, y: number, z: number, rotX: number) => {
      const grupoEsc = new THREE.Group();
      grupoEsc.name = `PISO_${y === 3 ? 1 : 2}_Escalera_Mecanica`;
      
      const rampa = new THREE.Mesh(new THREE.BoxGeometry(4, 0.4, 15), pbrMetal);
      rampa.rotation.x = rotX;
      rampa.castShadow = true;
      grupoEsc.add(rampa);

      const lateralIzq = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1, 15), pbrCristal);
      lateralIzq.position.set(-2, 0.5, 0);
      lateralIzq.rotation.x = rotX;
      
      const lateralDer = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1, 15), pbrCristal);
      lateralDer.position.set(2, 0.5, 0);
      lateralDer.rotation.x = rotX;

      grupoEsc.add(lateralIzq, lateralDer);
      grupoEsc.position.set(x, y, z);
      this.scene.add(grupoEsc);
    };

    // Escaleras Piso 1 -> Piso 2
    agregarEscaleraDetallada(-47.5, 3, -8, Math.PI / 5);   
    agregarEscaleraDetallada(-47.5, 3, 8, -Math.PI / 5);
    agregarEscaleraDetallada(37.5, 3, -8, Math.PI / 5);     
    agregarEscaleraDetallada(37.5, 3, 8, -Math.PI / 5);
    
    // Escaleras Piso 2 -> Piso 3
    agregarEscaleraDetallada(16, 9, 25, Math.PI / 5.2);     
    agregarEscaleraDetallada(23, 9, 25, -Math.PI / 5.2);

    // --- PAREDES PERIMETRALES EXTERIORES (CIERRE TOTAL DEL MALL) ---
    const grupoParedesFachada = new THREE.Group();
    grupoParedesFachada.name = 'PISO_ALL_Fachada_Exterior';

    const altoEdificio = 15; 
    const yPared = altoEdificio / 2; 

    // Pared Posterior (Norte)
    const paredNorte = new THREE.Mesh(new THREE.BoxGeometry(175, altoEdificio, 0.5), pbrPared);
    paredNorte.position.set(0, yPared, -50);
    paredNorte.castShadow = true;
    paredNorte.receiveShadow = true;

    // Pared Frontal (Sur)
    const paredSur = new THREE.Mesh(new THREE.BoxGeometry(175, altoEdificio, 0.5), pbrPared);
    paredSur.position.set(0, yPared, 50);
    paredSur.castShadow = true;
    paredSur.receiveShadow = true;

    // Pared Lateral Izquierda (Oeste)
    const paredOeste = new THREE.Mesh(new THREE.BoxGeometry(0.5, altoEdificio, 100), pbrPared);
    paredOeste.position.set(-88, yPared, 0);
    paredOeste.castShadow = true;
    paredOeste.receiveShadow = true;

    // Pared Lateral Derecha (Este)
    const paredEste = new THREE.Mesh(new THREE.BoxGeometry(0.5, altoEdificio, 100), pbrPared);
    paredEste.position.set(88, yPared, 0);
    paredEste.castShadow = true;
    paredEste.receiveShadow = true;

    grupoParedesFachada.add(paredNorte, paredSur, paredOeste, paredEste);
    this.scene.add(grupoParedesFachada);
  }

  // --- FILTRADO DE PISOS 1 Y 2 FUNCIONAL ---
  public filtrarPiso(pisoSeleccionado: number): void {
    this.scene.traverse((objeto) => {
      // Validamos mallas y grupos
      if (objeto instanceof THREE.Mesh || objeto instanceof THREE.Group) {
        if (objeto.name && objeto.name.startsWith('PISO_')) {
          
          if (pisoSeleccionado === 0) {
            // Mostrar todo si es 0 (Vista general)
            objeto.visible = true;
          } else if (objeto.name.startsWith('PISO_ALL_')) {
            // Elementos estructurales globales (como el ascensor completo) se quedan siempre visibles
            objeto.visible = true;
          } else {
            // Muestra solo si el nombre contiene exactamente el número de piso (_1_ o _2_)
            objeto.visible = objeto.name.includes(`_${pisoSeleccionado}_`);
          }

        }
      }
    });
  }

  private animate(): void {
    requestAnimationFrame(() => this.animate());
    this.controls.update(); 
    this.renderer.render(this.scene, this.camera);
  }

  @HostListener('window:resize')
  public onResize(): void {
    const container = this.rendererContainer.nativeElement;
    this.camera.aspect = container.clientWidth / container.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(container.clientWidth, container.clientHeight);
  }
}