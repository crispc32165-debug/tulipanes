/**
 * Sinfonía de Tulipanes - Realismo Fotográfico & Cámara Profesional
 * Motor de simulación optimizado
 */

const FLOWER_COLORS = [
    { main: 0xd7263d, sub: 0xff4d6d, name: 'Deep Red' }, // Rojo terciopelo
    { main: 0xf49cbb, sub: 0xffc2d1, name: 'Soft Pink' }, // Rosa satén
    { main: 0xffb703, sub: 0xffd000, name: 'Golden Sun' }, // Amarillo cálido
    { main: 0xffffff, sub: 0xf8f9fa, name: 'Pure White' }, // Blanco puro
    { main: 0x8338ec, sub: 0x9d4edd, name: 'Royal Silk' }  // Violeta elegante
];

class TulipSimulator {
    constructor() {
        this.container = document.getElementById('canvas-container');
        this.tulips = [];
        this.isStarted = false;

        // Estado de Interacción (Suavizado)
        this.mouse = new THREE.Vector2(0, 0);
        this.targetMouse = new THREE.Vector2(0, 0);

        // Estado de Cámara (Simulador Profesional)
        this.cameraBasePos = new THREE.Vector3(0, 5, 20);
        this.cameraTarget = new THREE.Vector3(0, 1.5, 0);
        this.cameraSmoothTarget = new THREE.Vector3(0, 1.5, 0);

        this.init();
    }

    init() {
        // Escena: Ambiente Cinematográfico
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x010204);
        this.scene.fog = new THREE.FogExp2(0x010204, 0.04);

        // Cámara: Lente de 50mm (Cinematográfico)
        this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.camera.position.copy(this.cameraBasePos);

        // Renderer: Alta Fidelidad
        this.renderer = new THREE.WebGLRenderer({
            antialias: true,
            alpha: true,
            powerPreference: "high-performance"
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // Post-procesado físico (Tone Mapping)
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.VSMShadowMap; // Sombras más suaves
        this.container.appendChild(this.renderer.domElement);

        this.setupLighting();
        this.createEnvironment();
        this.setupEvents();

        // Animación de entrada de cámara
        gsap.to(this.camera.position, {
            y: 7,
            z: 18,
            duration: 4,
            ease: "expo.out"
        });

        this.animate();
    }

    setupLighting() {
        // Luz de ambiente para rellenar sombras
        const ambient = new THREE.AmbientLight(0xffffff, 0.2);
        this.scene.add(ambient);

        // Luz de hemisferio para tono de cielo/suelo
        const hemi = new THREE.HemisphereLight(0x010204, 0x111111, 0.4);
        this.scene.add(hemi);

        // Luz Clave (Key Light): Simula el sol o foco de estudio
        this.keyLight = new THREE.SpotLight(0xffffff, 1500);
        this.keyLight.position.set(10, 25, 15);
        this.keyLight.angle = 0.4;
        this.keyLight.penumbra = 0.8;
        this.keyLight.castShadow = true;
        this.keyLight.shadow.bias = -0.0001;
        this.keyLight.shadow.mapSize.width = 2048;
        this.keyLight.shadow.mapSize.height = 2048;
        this.scene.add(this.keyLight);

        // Luz de Contorno (Rim Light): Crucial para el realismo
        const rimLight = new THREE.DirectionalLight(0xffffff, 3);
        rimLight.position.set(-10, 10, -10);
        this.scene.add(rimLight);
    }

    createEnvironment() {
        // Suelo con reflejos sutiles
        const geo = new THREE.PlaneGeometry(300, 300);
        const mat = new THREE.MeshStandardMaterial({
            color: 0x011111,
            roughness: 0.8,
            metalness: 0.2
        });
        const ground = new THREE.Mesh(geo, mat);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);

        // Partículas atmosféricas (Dust motes)
        const pCount = 200;
        const pGeo = new THREE.BufferGeometry();
        const pPos = new Float32Array(pCount * 3);
        for (let i = 0; i < pCount; i++) {
            pPos[i * 3] = (Math.random() - 0.5) * 40;
            pPos[i * 3 + 1] = Math.random() * 20;
            pPos[i * 3 + 2] = (Math.random() - 0.5) * 40;
        }
        pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
        this.particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.05,
            transparent: true,
            opacity: 0.3,
            blending: THREE.AdditiveBlending
        }));
        this.scene.add(this.particles);
    }

    createRealisticTulip() {
        const group = new THREE.Group();

        // Tallo: Curvatura natural mejorada
        const height = 3.5 + Math.random() * 1.5;
        const curve = new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(Math.random() * 0.5 - 0.25, height * 0.4, 0),
            new THREE.Vector3(0, height, 0)
        );
        const stemGeo = new THREE.TubeGeometry(curve, 40, 0.045, 12, false);
        const stemMat = new THREE.MeshStandardMaterial({
            color: 0x1d3a1d,
            roughness: 0.9
        });
        const stem = new THREE.Mesh(stemGeo, stemMat);
        stem.castShadow = true;
        group.add(stem);

        // Hojas
        const leafMat = new THREE.MeshStandardMaterial({
            color: 0x224422,
            roughness: 0.8,
            side: THREE.DoubleSide
        });
        for (let i = 0; i < 2; i++) {
            const leafShape = new THREE.Shape();
            leafShape.moveTo(0, 0);
            leafShape.bezierCurveTo(0.7, 0.4, 0.9, 1.5, 0, 2.8);
            leafShape.bezierCurveTo(-0.9, 1.5, -0.7, 0.4, 0, 0);

            const leafGeo = new THREE.ShapeGeometry(leafShape);
            const leaf = new THREE.Mesh(leafGeo, leafMat);
            leaf.position.y = 0.3 + i * 1.1;
            leaf.rotation.y = Math.random() * Math.PI * 2;
            leaf.rotation.x = 0.5 + Math.random() * 0.5;
            leaf.scale.set(0.6, 0.6, 0.6);
            leaf.castShadow = true;
            group.add(leaf);
        }

        // Cabeza del Tulipán: Ultra realista
        const head = new THREE.Group();
        head.position.y = height;
        const colorSet = FLOWER_COLORS[Math.floor(Math.random() * FLOWER_COLORS.length)];

        const petalMat = new THREE.MeshStandardMaterial({
            color: colorSet.main,
            emissive: colorSet.sub,
            emissiveIntensity: 0.15,
            roughness: 0.4,
            metalness: 0.05,
            side: THREE.DoubleSide
        });

        for (let i = 0; i < 3; i++) {
            const p = this.createPetal(petalMat, 0.65, 1.2, 0.12);
            p.rotation.y = (i / 3) * Math.PI * 2;
            head.add(p);
        }
        for (let i = 0; i < 3; i++) {
            const p = this.createPetal(petalMat, 0.75, 1.4, 0.22);
            p.rotation.y = ((i / 3) * Math.PI * 2) + Math.PI / 3;
            p.rotation.x = -0.05;
            head.add(p);
        }

        group.add(head);

        group.scale.set(0, 0, 0);
        gsap.to(group.scale, {
            x: 1, y: 1, z: 1,
            duration: 4,
            delay: Math.random() * 3,
            ease: "expo.out"
        });

        return { group, head, offset: Math.random() * Math.PI * 2, speed: 0.3 + Math.random() * 0.2 };
    }

    createPetal(material, width, height, radius) {
        const shape = new THREE.Shape();
        shape.moveTo(0, 0);
        shape.bezierCurveTo(width, 0.1, width, height * 0.7, 0, height);
        shape.bezierCurveTo(-width, height * 0.7, -width, 0.1, 0, 0);

        const geo = new THREE.ShapeGeometry(shape);
        const mesh = new THREE.Mesh(geo, material);
        const pivot = new THREE.Group();
        mesh.position.z = radius;
        mesh.rotation.x = -0.15;
        pivot.add(mesh);
        return pivot;
    }

    spawnGarden() {
        const isMobile = window.innerWidth < 768;
        const count = isMobile ? 45 : 90;

        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 3 + Math.random() * (isMobile ? 14 : 22);
            const x = Math.cos(angle) * dist;
            const z = Math.sin(angle) * dist;

            const tulip = this.createRealisticTulip();
            tulip.group.position.set(x, 0, z);
            this.scene.add(tulip.group);
            this.tulips.push(tulip);
        }
    }

    start() {
        if (this.isStarted) return;
        this.isStarted = true;

        document.getElementById('landing').classList.add('hidden');
        document.getElementById('romantic-msg').classList.add('visible');

        this.spawnGarden();

        setTimeout(() => {
            document.getElementById('romantic-msg').classList.remove('visible');
        }, 9000);

        const isMobile = window.innerWidth < 768;
        gsap.to(this.cameraBasePos, {
            y: isMobile ? 4 : 2,
            z: isMobile ? 12 : 8.5,
            duration: 12,
            ease: "expo.inOut"
        });
    }

    setupEvents() {
        window.addEventListener('mousemove', (e) => {
            this.targetMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.targetMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        });

        window.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                this.targetMouse.x = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
                this.targetMouse.y = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
            }
        }, { passive: false });

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        document.getElementById('btn-start').addEventListener('click', () => this.start());
    }

    updateCamera(time) {
        // AMORTIGUACIÓN DE MOUSE (Lento y pesado como cámara de cine)
        this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.05;
        this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.05;

        // CÁMARA: Movimiento de "Gimbal" (Paneo y profundidad)
        // La cámara orbita ligeramente y cambia su altura basándose en el mouse
        const orbitOffset = this.mouse.x * 5;
        const heightOffset = this.mouse.y * 3;

        this.camera.position.x += (this.cameraBasePos.x + orbitOffset - this.camera.position.x) * 0.04;
        this.camera.position.y += (this.cameraBasePos.y + heightOffset - this.camera.position.y) * 0.04;
        this.camera.position.z += (this.cameraBasePos.z + (Math.abs(this.mouse.x) * 3) - this.camera.position.z) * 0.04;

        // LOOK AT: La cámara siempre mira hacia un punto central que también se mueve con inercia
        const lookAtTarget = new THREE.Vector3(
            this.mouse.x * 2.5,
            1.5 + this.mouse.y,
            0
        );
        this.cameraSmoothTarget.lerp(lookAtTarget, 0.05);
        this.camera.lookAt(this.cameraSmoothTarget);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        const time = performance.now() * 0.001;

        if (this.isStarted) {
            // Los tulipanes ahora solo tienen un balanceo de viento muy sutil y natural
            this.tulips.forEach(t => {
                const sway = Math.sin(time * t.speed + t.offset) * 0.015;
                t.group.rotation.z = sway;
                t.group.rotation.x = sway * 0.5;
            });

            this.updateCamera(time);
        }

        this.renderer.render(this.scene, this.camera);
    }
}

// Inicialización
window.onload = () => {
    new TulipSimulator();
};
