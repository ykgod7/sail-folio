import * as THREE from 'three'
import './style.css'
import { createWorld } from './world.js'
import { Boat } from './boat.js'
import { Input } from './input.js'
import { FollowCamera } from './followCamera.js'
import { DebugStats } from './debugStats.js'

// 탭이 백그라운드에 있다 돌아오면 프레임 간격이 몇 초가 될 수 있다. 한 프레임에 배가 순간이동하지 않게 묶는다.
const MAX_FRAME_SECONDS = 0.1

const canvas = document.querySelector('#scene')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
// 고해상도 폰은 devicePixelRatio가 3 이상이라 그대로 쓰면 픽셀 수가 9배가 된다. 2로 묶는다.
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))

const scene = new THREE.Scene()
const world = createWorld(scene)
const boat = new Boat()
scene.add(boat.mesh)

const camera = new THREE.PerspectiveCamera(45, 1, 0.5, 400)
const followCamera = new FollowCamera(camera, boat)
const input = new Input(canvas)
const debugStats = new URLSearchParams(location.search).has('debug') ? new DebugStats(renderer) : null

function resize() {
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  renderer.setSize(width, height, false)
  camera.aspect = width / height
  camera.updateProjectionMatrix()
}
window.addEventListener('resize', resize)
resize()

let lastTime = null
renderer.setAnimationLoop((time) => {
  const dt = lastTime === null ? 0 : Math.min((time - lastTime) / 1000, MAX_FRAME_SECONDS)
  lastTime = time

  boat.update(dt, input.state)
  world.update(boat.position)
  followCamera.update(dt)
  renderer.render(scene, camera)
  debugStats?.update()
})
