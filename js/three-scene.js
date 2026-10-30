/* =========================================================
   KJCTECH — Three.js hero sculpture
   Chrome torus knot, environment reflections, pointer + scroll response
   ========================================================= */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('hero-canvas');

if (canvas) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer = null;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch (error) {
    canvas.style.display = 'none';
  }

  if (renderer) {
    /* ---------- renderer ---------- */
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    /* ---------- scene / camera ---------- */
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0, 6.8);

    /* ---------- lighting ---------- */
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;

    const rimLight = new THREE.PointLight(0xccff00, 26, 26, 2);
    rimLight.position.set(3.6, 2.2, 3.2);
    scene.add(rimLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(-4, 3, 5);
    scene.add(keyLight);

    /* ---------- sculpture ---------- */
    const group = new THREE.Group();
    scene.add(group);

    const geometry = new THREE.TorusKnotGeometry(1.2, 0.36, 220, 32, 2, 3);
    const material = new THREE.MeshPhysicalMaterial({
      color: 0xe8ebef,
      metalness: 1,
      roughness: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.6,
    });

    const knot = new THREE.Mesh(geometry, material);
    knot.rotation.z = 0.5;
    group.add(knot);

    pmrem.dispose();

    /* ---------- pointer + scroll input ---------- */
    const pointer = { x: 0, y: 0 };
    const smooth = { x: 0, y: 0 };
    let scrollProgress = 0;

    window.addEventListener(
      'pointermove',
      (event) => {
        pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
        pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
      },
      { passive: true }
    );

    const updateScroll = () => {
      scrollProgress = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1);
    };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });

    /* ---------- responsive layout ---------- */
    let wide = true;
    let hiddenBySpace = false;
    let copyTopAtRest = null;
    const base = { x: 2.2, y: 0.05 };
    /* torus knot projects beyond radius + tube (~2.16) */
    const GEOMETRY_RADIUS = 2.16;

    function resize() {
      const width = canvas.clientWidth || window.innerWidth;
      const height = canvas.clientHeight || window.innerHeight;

      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      wide = width >= 900;

      if (wide) {
        hiddenBySpace = false;
        canvas.style.opacity = '1';
        base.x = 2.2;
        base.y = 0.05;
        group.scale.setScalar(width < 1100 ? 0.66 : 0.75);
      } else {
        /* fit the sculpture into the empty space above the hero copy */
        const halfHeight =
          Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
        const pxPerWorld = height / (halfHeight * 2);
        const copy = document.querySelector('.hero-copy');
        const measuredTop = copy ? copy.getBoundingClientRect().top : height * 0.42;

        /* a resize can fire mid-scroll (mobile browser chrome);
           remember the at-rest position so we don't misjudge the space */
        if (window.scrollY < 40) copyTopAtRest = measuredTop;
        const copyTop = window.scrollY < 40 ? measuredTop : copyTopAtRest ?? measuredTop;
        const safeTop = 88;
        const available = copyTop - 18 - safeTop;

        hiddenBySpace = available < 110;
        canvas.style.opacity = hiddenBySpace ? '0' : '1';

        if (!hiddenBySpace) {
          const diameter = Math.min(available * 0.96, height * 0.46);
          const radiusWorld = diameter / 2 / pxPerWorld;
          const scale = Math.min(0.6, radiusWorld / GEOMETRY_RADIUS);
          const centerPx = safeTop + available / 2;

          base.x = 0;
          base.y = (height / 2 - centerPx) / pxPerWorld;
          group.scale.setScalar(scale);
        }
      }

      if (!hiddenBySpace) {
        group.position.x = base.x;
        group.position.y = base.y;
      }

      if (prefersReduced) renderer.render(scene, camera);
    }

    /* ---------- render loop ---------- */
    const clock = new THREE.Clock();
    let spin = 0;
    let visible = true;

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          visible = entries.some((entry) => entry.isIntersecting);
        },
        { rootMargin: '120px' }
      );
      observer.observe(canvas);
    }

    function frame() {
      requestAnimationFrame(frame);
      if (!visible || hiddenBySpace || document.hidden) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      spin += delta * 0.35;
      smooth.x += (pointer.x - smooth.x) * 0.055;
      smooth.y += (pointer.y - smooth.y) * 0.055;

      group.rotation.y = spin + smooth.x * 0.45 + scrollProgress * 1.6;
      group.rotation.x = smooth.y * 0.3 + scrollProgress * 0.9;
      group.position.y = base.y + Math.sin(elapsed * 0.7) * 0.09;

      renderer.render(scene, camera);
    }

    resize();
    window.addEventListener('resize', resize);

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (window.scrollY < 40) resize();
      });
    }

    if (prefersReduced) {
      group.rotation.set(0.12, 0.65, 0);
      renderer.render(scene, camera);
    } else {
      frame();
    }
  }
}
