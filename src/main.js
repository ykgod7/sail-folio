import * as THREE from 'three'
import './style.css'
import { createWorld } from './world.js'

const canvas = document.querySelector('#scene')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
// 고해상도 폰은 devicePixelRatio가 3 이상이라 그대로 쓰면 픽셀 수가 9배가 된다. 2로 묶는다.
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

const scene = new THREE.Scene()
const world = createWorld(scene)

const camera = new THREE.PerspectiveCamera(45, 1, 0.5, 400)
camera.position.set(0, 16, 20)
camera.lookAt(0, 0, -5)

function resize() {
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  renderer.setSize(width, height, false)
  camera.aspect = width / height
  camera.updateProjectionMatrix()
}
window.addEventListener('resize', resize)
resize()

renderer.setAnimationLoop(() => {
  world.update(camera.position)
  renderer.render(scene, camera)
})
