import { Sphere, Vector3, type Intersection, type Mesh, type Raycaster } from 'three'

const ball = new Sphere()
const size = new Vector3()
const hit = new Vector3()

/**
 * Finds taps on a round mesh by treating it as a perfect ball. Testing its
 * triangles one by one can miss a tap that lands exactly on the join between
 * two, and a ball's joins run right down its middle, where people aim. Expects
 * a geometry of radius 1. Give it to a mesh as its `raycast`.
 */
export function raycastAsBall(this: Mesh, raycaster: Raycaster, intersects: Intersection[]) {
  ball.center.setFromMatrixPosition(this.matrixWorld)
  ball.radius = size.setFromMatrixScale(this.matrixWorld).x
  if (!raycaster.ray.intersectSphere(ball, hit)) return
  const distance = raycaster.ray.origin.distanceTo(hit)
  if (distance < raycaster.near || distance > raycaster.far) return
  intersects.push({ distance, point: hit.clone(), object: this })
}
