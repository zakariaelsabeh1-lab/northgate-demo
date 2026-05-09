import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function HeroCanvas() {
  const mountRef = useRef(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let W = el.clientWidth || window.innerWidth;
    let H = el.clientHeight || window.innerHeight;

    // ── renderer ──
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0a0c, 0.019);

    const camera = new THREE.PerspectiveCamera(58, W / H, 0.1, 600);
    camera.position.set(0, 14, 52);
    camera.lookAt(0, 2, 0);

    // ── lights ──
    scene.add(new THREE.AmbientLight(0x223355, 1.4));

    const amberPt = new THREE.PointLight(0xc8891f, 90, 150);
    amberPt.position.set(12, 30, 16);
    scene.add(amberPt);

    const bluePt = new THREE.PointLight(0x1a3a5c, 50, 100);
    bluePt.position.set(-30, 5, 4);
    scene.add(bluePt);

    const rimPt = new THREE.PointLight(0xff8800, 30, 60);
    rimPt.position.set(25, 5, -10);
    scene.add(rimPt);

    // ── ground grid ──
    const gridGeo = new THREE.PlaneGeometry(220, 220, 55, 55);
    const gridMesh = new THREE.Mesh(gridGeo,
      new THREE.MeshBasicMaterial({ color: 0xc8891f, wireframe: true, transparent: true, opacity: 0.07 })
    );
    gridMesh.rotation.x = -Math.PI / 2;
    gridMesh.position.y = -12;
    scene.add(gridMesh);

    // ── mountain terrain — vertices in world XZ, Y = height ──
    const COLS = 80, ROWS = 30;
    const mverts = [];
    const midx = [];
    for (let r = 0; r <= ROWS; r++) {
      for (let c = 0; c <= COLS; c++) {
        const x = (c / COLS - 0.5) * 170;
        const z = (r / ROWS) * 70 - 88;
        const y =
          Math.sin(x * 0.036) * 11 +
          Math.sin(x * 0.088 + 1.0) * 6.5 +
          Math.sin(x * 0.019 - 0.7) * 17 +
          Math.cos(z * 0.11) * 2.8 +
          Math.sin((x + z) * 0.025) * 3 - 12;
        mverts.push(x, y, z);
      }
    }
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const a = r * (COLS + 1) + c;
        const b = a + 1, d = a + (COLS + 1), e = d + 1;
        midx.push(a, b, d, b, e, d);
      }
    }
    const mtGeo = new THREE.BufferGeometry();
    mtGeo.setAttribute('position', new THREE.Float32BufferAttribute(mverts, 3));
    mtGeo.setIndex(midx);
    mtGeo.computeVertexNormals();

    scene.add(new THREE.Mesh(mtGeo,
      new THREE.MeshStandardMaterial({ color: 0x0e0e14, roughness: 1, metalness: 0 })
    ));
    const mtWire = new THREE.Mesh(mtGeo,
      new THREE.MeshBasicMaterial({ color: 0x25253a, wireframe: true, transparent: true, opacity: 0.4 })
    );
    mtWire.position.y = 0.08;
    scene.add(mtWire);

    // ── edge-box helper ──
    function edgeBox(w, h, d, color) {
      const g = new THREE.BoxGeometry(w, h, d);
      const ls = new THREE.LineSegments(new THREE.EdgesGeometry(g), new THREE.LineBasicMaterial({ color }));
      g.dispose();
      return ls;
    }

    // ── main scaffold ──
    const scaffold = new THREE.Group();

    const tower = edgeBox(9, 26, 9, 0xc8891f);
    tower.position.set(0, 5, 0);
    scaffold.add(tower);

    for (let i = 0; i < 6; i++) {
      const fl = edgeBox(9, 0.06, 9, 0x3a3832);
      fl.position.y = -8 + i * 4.5;
      scaffold.add(fl);
    }

    // cross-bracing
    [-4, 4].forEach(xOff => {
      for (let i = 0; i < 5; i++) {
        const b = edgeBox(0.06, 6.2, 0.06, 0x2a2a32);
        b.position.set(xOff, -5.5 + i * 4.5, 4.5);
        b.rotation.z = xOff > 0 ? Math.PI / 4 : -Math.PI / 4;
        scaffold.add(b);
      }
    });

    // crane
    const craneArm = edgeBox(26, 0.35, 0.35, 0xe8a832);
    craneArm.position.set(13, 19, 0);
    scaffold.add(craneArm);

    const craneMast = edgeBox(0.35, 8, 0.35, 0xe8a832);
    craneMast.position.set(24, 13, 0);
    scaffold.add(craneMast);

    // glowing cable (simulated with line)
    const cablePts = [new THREE.Vector3(13, 19, 0), new THREE.Vector3(24, 5, 0)];
    const cableGeo = new THREE.BufferGeometry().setFromPoints(cablePts);
    const cable = new THREE.Line(cableGeo, new THREE.LineBasicMaterial({ color: 0xffcc44 }));
    scaffold.add(cable);

    // wing building
    const wing = edgeBox(13, 18, 9, 0x1e1e2a);
    wing.position.set(-11, -1, 0);
    scaffold.add(wing);
    [0, 6, 12].forEach(y => {
      const wf = edgeBox(13, 0.06, 9, 0x282830);
      wf.position.set(-11, -9 + y, 0);
      scaffold.add(wf);
    });

    scaffold.position.set(-2, 0, -4);
    scene.add(scaffold);

    // ── bg buildings ──
    [
      { p: [-28, -7, -20], s: [5, 12, 4] },
      { p: [-15, -5, -24], s: [4, 16, 4] },
      { p: [20,  -4, -22], s: [7, 20, 5] },
      { p: [32,  -3, -16], s: [5, 10, 4] },
      { p: [-38, -8, -28], s: [6,  8, 4] },
    ].forEach(({ p, s }) => {
      const b = edgeBox(...s, 0x1e1e28);
      b.position.set(...p);
      scene.add(b);
    });

    // ── ambient glow sprite at crane tip ──
    const spriteMat = new THREE.SpriteMaterial({ color: 0xff9900, transparent: true, opacity: 0.7 });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.scale.set(3, 3, 1);
    sprite.position.set(23, 5, -4);
    scene.add(sprite);

    // ── particles ──
    const COUNT = 360;
    const pArr = new Float32Array(COUNT * 3);
    const spds = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      pArr[i * 3]     = (Math.random() - 0.5) * 100;
      pArr[i * 3 + 1] = (Math.random() - 0.5) * 50;
      pArr[i * 3 + 2] = (Math.random() - 0.5) * 80 - 8;
      spds[i] = 0.004 + Math.random() * 0.014;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pArr, 3));
    const pMesh = new THREE.Points(pGeo,
      new THREE.PointsMaterial({ color: 0xd4a84b, size: 0.22, transparent: true, opacity: 0.65, sizeAttenuation: true })
    );
    scene.add(pMesh);

    // ── resize ──
    const onResize = () => {
      W = el.clientWidth; H = el.clientHeight;
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H);
    };
    window.addEventListener('resize', onResize);

    // ── mouse parallax ──
    let mx = 0, my = 0;
    const onMouse = (e) => {
      mx = (e.clientX / window.innerWidth  - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', onMouse);

    let t = 0, raf;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      t += 0.005;

      // drift particles
      for (let i = 0; i < COUNT; i++) {
        pArr[i * 3 + 1] += spds[i];
        if (pArr[i * 3 + 1] > 28) pArr[i * 3 + 1] = -28;
      }
      pGeo.attributes.position.needsUpdate = true;

      scaffold.rotation.y = Math.sin(t * 0.26) * 0.013;
      amberPt.intensity = 80 + Math.sin(t * 2.1) * 24;
      sprite.material.opacity = 0.5 + Math.sin(t * 3) * 0.3;
      gridMesh.rotation.z += 0.001;

      camera.position.x += (mx * 5 - camera.position.x) * 0.026;
      camera.position.y += (-my * 2.2 + 14 - camera.position.y) * 0.026;
      camera.lookAt(0, 2, 0);

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouse);
      renderer.dispose();
      mtGeo.dispose();
      gridGeo.dispose();
      pGeo.dispose();
      cableGeo.dispose();
      if (el.contains(renderer.domElement)) el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ position: 'absolute', inset: 0, zIndex: 0 }} />;
}
