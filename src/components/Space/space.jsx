import React, { useEffect, useRef } from "react";
import * as THREE from "three";

// The page's backdrop: a 3D star field with a ringed planet.
// Scrolling flies the camera forward past the planet and out through the
// stars; the mouse adds a little parallax. With reduced motion turned on,
// the scene renders once and stays still.

const STAR_COUNT = 7000;
const DEPTH = 420;
const TRAVEL = 300;

function bandTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d");
  const bands = ["#1B2747", "#2A3A63", "#B89A62", "#3B4F80", "#D8C29A", "#22305A", "#8FA6D8", "#2A3A63", "#4A5F92", "#1B2747", "#3B4F80"];
  let y = 0;
  while (y < c.height) {
    const h = 6 + Math.random() * 26;
    g.fillStyle = bands[Math.floor(Math.random() * bands.length)];
    g.globalAlpha = 0.5 + Math.random() * 0.4;
    g.fillRect(0, y, c.width, h);
    y += h;
  }
  // soften the bands
  g.globalAlpha = 1;
  g.filter = "blur(6px)";
  g.drawImage(c, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function ringTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 16;
  const g = c.getContext("2d");
  for (let x = 0; x < c.width; x++) {
    const a = (0.06 + 0.32 * Math.abs(Math.sin(x * 0.05) * Math.sin(x * 0.017))) * (x > 40 ? 1 : x / 40) * (x < 470 ? 1 : (512 - x) / 42);
    g.fillStyle = `rgba(230, 205, 150, ${a.toFixed(3)})`;
    g.fillRect(x, 0, 1, c.height);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function starSprite() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.25, "rgba(255,255,255,0.8)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

const Space = () => {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch (e) {
      return undefined; // no WebGL: the page's plain navy background shows instead
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b1120, 0.0035);
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 0, 12);

    // Stars
    const positions = new Float32Array(STAR_COUNT * 3);
    const colors = new Float32Array(STAR_COUNT * 3);
    const palette = [new THREE.Color("#FFFFFF"), new THREE.Color("#DCE6FF"), new THREE.Color("#FFE9C4"), new THREE.Color("#BFD1FF")];
    for (let i = 0; i < STAR_COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 260;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 180;
      positions[i * 3 + 2] = 20 - Math.random() * DEPTH;
      const col = palette[Math.floor(Math.random() * palette.length)];
      colors.set([col.r, col.g, col.b], i * 3);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.55,
      map: starSprite(),
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Planet with rings and a small moon
    const system = new THREE.Group();
    scene.add(system);

    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(3.4, 96, 96),
      new THREE.MeshStandardMaterial({ map: bandTexture(), roughness: 0.9, metalness: 0 })
    );
    planet.rotation.z = 0.32;
    system.add(planet);


    const ringGeo = new THREE.RingGeometry(4.6, 7.6, 160, 1);
    // map the texture radially across the ring
    const pos = ringGeo.attributes.position;
    const uv = ringGeo.attributes.uv;
    const v3 = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v3.fromBufferAttribute(pos, i);
      uv.setXY(i, (v3.length() - 4.6) / 3.0, 0.5);
    }
    const ring = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({ map: ringTexture(), transparent: true, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2 + 0.38;
    ring.rotation.y = 0.32;
    system.add(ring);

    const moonPivot = new THREE.Group();
    system.add(moonPivot);
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 32, 32),
      new THREE.MeshStandardMaterial({ color: 0xd9d3c4, roughness: 1 })
    );
    moon.position.set(10, 0.8, 0);
    moonPivot.add(moon);
    moonPivot.rotation.z = 0.18;

    // Further along the route: an ice world, then a nebula, so every section has a view.
    const ice = new THREE.Mesh(
      new THREE.SphereGeometry(2.2, 64, 64),
      new THREE.MeshStandardMaterial({ color: 0x9fc0ff, roughness: 0.6, metalness: 0.05, transparent: true, opacity: 0 })
    );
    ice.position.set(-14, -3, -95);
    scene.add(ice);

    const nebula = new THREE.Group();
    const puff = starSprite();
    const tints = [0x3b4f9a, 0x6a4f9a, 0xb98e4c, 0x2f6f8f];
    for (let i = 0; i < 26; i++) {
      const m = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: puff, color: tints[i % tints.length], transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending })
      );
      const r = 14 + Math.random() * 22;
      m.scale.set(r, r, 1);
      m.position.set(10 + (Math.random() - 0.5) * 40, 4 + (Math.random() - 0.5) * 24, -200 + (Math.random() - 0.5) * 40);
      nebula.add(m);
    }
    scene.add(nebula);

    const sun = new THREE.DirectionalLight(0xffe2b0, 2.4);
    sun.position.set(-12, 6, 10);
    scene.add(sun);
    scene.add(new THREE.AmbientLight(0x4a5a8a, 0.35));

    const placeSystem = () => {
      const narrow = window.innerWidth < 1024;
      if (narrow) {
        system.position.set(3.2, 8.5, -20);
        system.scale.setScalar(0.6);
      } else {
        system.position.set(11, 0.6, -12);
        system.scale.setScalar(0.95);
      }
    };
    placeSystem();

    // Inputs
    const pointer = { x: 0, y: 0 };
    const eased = { x: 0, y: 0, z: 12 };
    const onPointer = (e) => {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    };
    const scrollProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    };

    const clock = new THREE.Clock();
    let frame;
    const render = () => {
      const t = clock.getElapsedTime();
      const targetZ = 12 - scrollProgress() * TRAVEL;
      if (reduceMotion) {
        eased.z = targetZ;
      } else {
        eased.x += (pointer.x * 2.4 - eased.x) * 0.04;
        eased.y += (-pointer.y * 1.6 - eased.y) * 0.04;
        eased.z += (targetZ - eased.z) * 0.06;
        planet.rotation.y = t * 0.05;
        moonPivot.rotation.y = t * 0.12;
        ice.rotation.y = t * 0.03;
        nebula.rotation.z = t * 0.003;
        stars.rotation.z = t * 0.004;
      }
      camera.position.set(eased.x, eased.y, eased.z);
      // Distant landmarks fade in as the camera approaches, so they never sit behind the hero text.
      const near = (z, far, full) => Math.min(Math.max((far - (eased.z - z)) / (far - full), 0), 1);
      ice.material.opacity = near(ice.position.z, 80, 45);
      const neb = near(-200, 110, 60);
      nebula.children.forEach((m) => { m.material.opacity = 0.12 * neb; });
      camera.lookAt(eased.x * 0.4, eased.y * 0.4, eased.z - 30);
      renderer.render(scene, camera);
      if (!reduceMotion) frame = requestAnimationFrame(render);
    };
    render();

    const onScroll = () => {
      if (reduceMotion) render();
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      placeSystem();
      if (reduceMotion) render();
    };

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (o.material.map) o.material.map.dispose();
          o.material.dispose();
        }
      });
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />;
};

export default Space;
