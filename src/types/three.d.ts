declare module 'three' {
  export class Scene {
    add(object: Object3D): this
    remove(object: Object3D): this
    children: Object3D[]
    rotation: Euler
  }

  export class Object3D {
    position: Vector3
    rotation: Euler
    scale: Vector3
    add(object: Object3D): this
    remove(object: Object3D): this
    userData: Record<string, any>
  }

  export class PerspectiveCamera extends Camera {
    constructor(fov?: number, aspect?: number, near?: number, far?: number)
    fov: number
    aspect: number
    near: number
    far: number
    position: Vector3
    lookAt(target: Vector3 | number, y?: number, z?: number): void
    updateProjectionMatrix(): void
  }

  export class Camera extends Object3D {}

  export class WebGLRenderer {
    constructor(parameters?: { antialias?: boolean; alpha?: boolean })
    setSize(width: number, height: number): void
    setClearColor(color: number, alpha?: number): void
    render(scene: Scene, camera: Camera): void
    domElement: HTMLCanvasElement
    dispose(): void
  }

  export class Vector3 {
    constructor(x?: number, y?: number, z?: number)
    x: number
    y: number
    z: number
    set(x: number, y: number, z: number): this
    copy(v: Vector3): this
  }

  export class Euler {
    constructor(x?: number, y?: number, z?: number, order?: string)
    x: number
    y: number
    z: number
    set(x: number, y: number, z: number, order?: string): this
  }

  export class BufferGeometry {
    setAttribute(name: string, attribute: BufferAttribute): this
    attributes: Record<string, BufferAttribute>
    dispose(): void
  }

  export class BufferAttribute {
    constructor(array: ArrayLike<number>, itemSize: number)
    array: ArrayLike<number>
    itemSize: number
  }

  export class PointsMaterial {
    constructor(parameters?: {
      size?: number
      color?: number
      vertexColors?: boolean
      sizeAttenuation?: boolean
      transparent?: boolean
      opacity?: number
    })
    size: number
    color: Color
    dispose(): void
  }

  export class Points extends Object3D {
    constructor(geometry?: BufferGeometry, material?: PointsMaterial)
    geometry: BufferGeometry
    material: PointsMaterial
  }

  export class LineBasicMaterial {
    constructor(parameters?: {
      color?: number
      linewidth?: number
      transparent?: boolean
      opacity?: number
    })
    color: Color
    dispose(): void
  }

  export class LineSegments extends Object3D {
    constructor(geometry?: BufferGeometry, material?: LineBasicMaterial)
    geometry: BufferGeometry
    material: LineBasicMaterial
  }

  export class Line extends Object3D {
    constructor(geometry?: BufferGeometry, material?: LineBasicMaterial)
    geometry: BufferGeometry
    material: LineBasicMaterial
  }

  export class SphereGeometry extends BufferGeometry {
    constructor(radius?: number, widthSegments?: number, heightSegments?: number)
  }

  export class MeshBasicMaterial {
    constructor(parameters?: {
      color?: number
      transparent?: boolean
      opacity?: number
    })
    color: Color
    dispose(): void
  }

  export class Mesh extends Object3D {
    constructor(geometry?: BufferGeometry, material?: MeshBasicMaterial)
    geometry: BufferGeometry
    material: MeshBasicMaterial
  }

  export class CanvasTexture {
    constructor(canvas: HTMLCanvasElement)
    dispose(): void
  }

  export class SpriteMaterial {
    constructor(parameters?: {
      map?: CanvasTexture
      transparent?: boolean
      opacity?: number
    })
    map: CanvasTexture | null
    dispose(): void
  }

  export class Sprite extends Object3D {
    constructor(material?: SpriteMaterial)
    material: SpriteMaterial
  }

  export class Color {
    constructor(color?: number | string)
    r: number
    g: number
    b: number
  }
}
