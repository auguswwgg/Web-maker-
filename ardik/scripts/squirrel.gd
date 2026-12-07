extends CharacterBody3D
## La ardilla jugable de ARDIK.
## Parkour: correr, saltar, trepar paredes y árboles, salto de pared y planear.

enum Estado { SUELO, AIRE, TREPANDO, PLANEANDO }

# --- ajustes (cámbialos para que se sienta mejor) ---
const VEL_CAMINAR := 6.0
const VEL_CORRER := 10.0
const FUERZA_SALTO := 7.5
const GRAVEDAD := 22.0
const VEL_TREPAR := 5.0
const SALTO_PARED_EMPUJE := 7.0
const SALTO_PARED_ALTURA := 8.0
const PLANEO_CAIDA := 2.0          # qué tan lento cae al planear
const PLANEO_VELOCIDAD := 11.0
const SENSIBILIDAD_MOUSE := 0.003
const ENERGIA_MAX := 100.0

var estado: Estado = Estado.SUELO
var energia := ENERGIA_MAX
var normal_pared := Vector3.ZERO
var _salto_pared_bloqueo := 0.0   # evita volver a pegarse justo después de saltar

var primera_persona := true      # V cambia entre primera y tercera persona

var _pivote: Node3D
var _brazo: SpringArm3D
var _camara: Camera3D
var _modelo: Node3D
var _cola: Node3D


func _ready() -> void:
	_crear_cuerpo()
	_crear_camara()
	Input.mouse_mode = Input.MOUSE_MODE_CAPTURED


func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventMouseMotion and Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		_pivote.rotation.y -= event.relative.x * SENSIBILIDAD_MOUSE
		_pivote.rotation.x = clamp(_pivote.rotation.x - event.relative.y * SENSIBILIDAD_MOUSE, -1.3, 0.6)
	elif event is InputEventKey and event.pressed and not event.echo and event.keycode == KEY_V:
		_set_vista(not primera_persona)
	elif event is InputEventKey and event.pressed and event.keycode == KEY_ESCAPE:
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	elif event is InputEventMouseButton and event.pressed:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED


func _physics_process(delta: float) -> void:
	_salto_pared_bloqueo = max(0.0, _salto_pared_bloqueo - delta)
	var entrada := Input.get_vector("izquierda", "derecha", "adelante", "atras")
	# dirección relativa a la cámara
	var base := Basis(Vector3.UP, _pivote.rotation.y)
	var dir := (base * Vector3(entrada.x, 0, entrada.y)).normalized()

	match estado:
		Estado.SUELO, Estado.AIRE:
			_mover_normal(dir, delta)
		Estado.TREPANDO:
			_mover_trepando(entrada, delta)
		Estado.PLANEANDO:
			_mover_planeando(dir, delta)

	move_and_slide()
	_actualizar_estado(dir)
	_animar(dir, delta)

	# recuperar energía en el suelo
	if estado == Estado.SUELO:
		energia = min(ENERGIA_MAX, energia + 40.0 * delta)

	# si se cae del mapa, vuelve al inicio
	if global_position.y < -20:
		global_position = Vector3(0, 2, 0)
		velocity = Vector3.ZERO


# ---------- movimiento ----------
func _mover_normal(dir: Vector3, delta: float) -> void:
	var vel := VEL_CORRER if Input.is_action_pressed("correr") else VEL_CAMINAR
	var control := 1.0 if is_on_floor() else 0.35
	velocity.x = lerp(velocity.x, dir.x * vel, control * 12.0 * delta)
	velocity.z = lerp(velocity.z, dir.z * vel, control * 12.0 * delta)
	velocity.y -= GRAVEDAD * delta

	if Input.is_action_just_pressed("saltar") and is_on_floor():
		velocity.y = FUERZA_SALTO


func _mover_trepando(entrada: Vector2, delta: float) -> void:
	energia -= 18.0 * delta
	# "arriba" en la pared = adelante en el control
	var lado := normal_pared.cross(Vector3.UP).normalized()
	velocity = Vector3.UP * -entrada.y * VEL_TREPAR + lado * -entrada.x * VEL_TREPAR
	velocity += -normal_pared * 1.0  # mantenerse pegada

	if Input.is_action_just_pressed("saltar"):
		# salto de pared: empuja lejos de la pared y hacia arriba
		velocity = normal_pared * SALTO_PARED_EMPUJE + Vector3.UP * SALTO_PARED_ALTURA
		_salto_pared_bloqueo = 0.25
		estado = Estado.AIRE
	elif Input.is_action_just_pressed("soltar") or energia <= 0.0:
		velocity = normal_pared * 2.0
		_salto_pared_bloqueo = 0.4
		estado = Estado.AIRE


func _mover_planeando(dir: Vector3, delta: float) -> void:
	energia -= 8.0 * delta
	var adelante := -_modelo.global_transform.basis.z
	if dir != Vector3.ZERO:
		adelante = adelante.slerp(dir, 2.0 * delta).normalized()
	velocity.x = lerp(velocity.x, adelante.x * PLANEO_VELOCIDAD, 3.0 * delta)
	velocity.z = lerp(velocity.z, adelante.z * PLANEO_VELOCIDAD, 3.0 * delta)
	velocity.y = max(velocity.y - GRAVEDAD * delta, -PLANEO_CAIDA)


func _actualizar_estado(dir: Vector3) -> void:
	if is_on_floor():
		estado = Estado.SUELO
		return

	# ¿pegarse a una pared? (estar tocándola y empujar hacia ella)
	if estado != Estado.TREPANDO and _salto_pared_bloqueo <= 0.0 and is_on_wall() and energia > 10.0:
		var n := get_wall_normal()
		if dir.dot(-n) > 0.5:
			normal_pared = n
			estado = Estado.TREPANDO
			return

	if estado == Estado.TREPANDO:
		if not is_on_wall() and not _hay_pared_enfrente():
			# llegó arriba: pequeño impulso para subirse a la orilla
			velocity = Vector3.UP * 5.0 - normal_pared * 3.0
			estado = Estado.AIRE
		return

	# planear: en el aire, cayendo y manteniendo saltar
	if Input.is_action_pressed("saltar") and velocity.y < 0.0 and energia > 0.0:
		estado = Estado.PLANEANDO
	else:
		estado = Estado.AIRE


func _hay_pared_enfrente() -> bool:
	var espacio := get_world_3d().direct_space_state
	var q := PhysicsRayQueryParameters3D.create(global_position, global_position - normal_pared * 0.9)
	q.exclude = [get_rid()]
	return not espacio.intersect_ray(q).is_empty()


# ---------- animación sencilla del modelo ----------
func _animar(dir: Vector3, delta: float) -> void:
	var mirar := dir
	if primera_persona:
		mirar = -Basis(Vector3.UP, _pivote.rotation.y).z
	if estado == Estado.TREPANDO:
		mirar = -normal_pared
	if mirar.length() > 0.1:
		var objetivo := atan2(-mirar.x, -mirar.z)
		_modelo.rotation.y = lerp_angle(_modelo.rotation.y, objetivo, 12.0 * delta)

	var t := Time.get_ticks_msec() / 1000.0
	match estado:
		Estado.TREPANDO:
			_modelo.rotation.x = lerp(_modelo.rotation.x, -1.3, 10.0 * delta)
		Estado.PLANEANDO:
			_modelo.rotation.x = lerp(_modelo.rotation.x, 0.6, 6.0 * delta)
			_modelo.scale = _modelo.scale.lerp(Vector3(1.6, 0.7, 1.0), 8.0 * delta)
		_:
			_modelo.rotation.x = lerp(_modelo.rotation.x, 0.0, 10.0 * delta)
	if estado != Estado.PLANEANDO:
		_modelo.scale = _modelo.scale.lerp(Vector3.ONE, 8.0 * delta)
	_cola.rotation.x = 0.6 + sin(t * 8.0) * 0.15 * (velocity.length() / VEL_CORRER + 0.3)


# ---------- construir ardilla (formas simples, luego se cambia por un modelo 3D) ----------
func _crear_cuerpo() -> void:
	var col := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.35
	cap.height = 1.0
	col.shape = cap
	col.position.y = 0.5
	add_child(col)

	_modelo = Node3D.new()
	_modelo.position.y = 0.5
	add_child(_modelo)
	var cafe := Color(0.55, 0.3, 0.15)
	var crema := Color(0.9, 0.8, 0.65)

	_parte(SphereMesh.new(), Vector3(0, 0, 0), Vector3(0.7, 0.8, 0.7), cafe)            # cuerpo
	_parte(SphereMesh.new(), Vector3(0, -0.05, -0.2), Vector3(0.45, 0.55, 0.4), crema)  # panza
	_parte(SphereMesh.new(), Vector3(0, 0.5, -0.1), Vector3(0.5, 0.45, 0.5), cafe)      # cabeza
	_parte(SphereMesh.new(), Vector3(-0.15, 0.78, -0.05), Vector3(0.12, 0.2, 0.08), cafe) # oreja
	_parte(SphereMesh.new(), Vector3(0.15, 0.78, -0.05), Vector3(0.12, 0.2, 0.08), cafe)  # oreja
	_parte(SphereMesh.new(), Vector3(-0.1, 0.55, -0.33), Vector3(0.1, 0.12, 0.08), Color.BLACK) # ojo
	_parte(SphereMesh.new(), Vector3(0.1, 0.55, -0.33), Vector3(0.1, 0.12, 0.08), Color.BLACK)  # ojo
	_parte(SphereMesh.new(), Vector3(0, 0.42, -0.36), Vector3(0.08, 0.06, 0.06), Color(0.2, 0.1, 0.1)) # nariz

	# cola grande y esponjada
	_cola = Node3D.new()
	_cola.position = Vector3(0, -0.15, 0.3)
	_modelo.add_child(_cola)
	var c1 := _parte(SphereMesh.new(), Vector3(0, 0.35, 0.2), Vector3(0.4, 0.8, 0.4), cafe.lightened(0.1))
	var c2 := _parte(SphereMesh.new(), Vector3(0, 0.85, 0.1), Vector3(0.45, 0.5, 0.45), cafe.lightened(0.15))
	for c in [c1, c2]:
		c.reparent(_cola, false)


func _parte(mesh: PrimitiveMesh, pos: Vector3, escala: Vector3, color: Color) -> MeshInstance3D:
	var m := MeshInstance3D.new()
	m.mesh = mesh
	m.position = pos
	m.scale = escala
	var mat := StandardMaterial3D.new()
	mat.albedo_color = color
	mat.roughness = 1.0
	m.material_override = mat
	_modelo.add_child(m)
	return m


func _crear_camara() -> void:
	_pivote = Node3D.new()
	_pivote.position.y = 1.0
	_pivote.top_level = false
	add_child(_pivote)
	_brazo = SpringArm3D.new()
	_brazo.margin = 0.3
	_brazo.add_excluded_object(get_rid())
	_pivote.add_child(_brazo)
	_camara = Camera3D.new()
	_camara.fov = 80
	_camara.near = 0.05
	_brazo.add_child(_camara)
	_set_vista(primera_persona)


func _set_vista(primera: bool) -> void:
	primera_persona = primera
	if primera:
		_pivote.position.y = 1.05          # a la altura de los ojos
		_brazo.spring_length = 0.0
		_modelo.visible = false            # no ver tu propio cuerpo por dentro
	else:
		_pivote.position.y = 1.0
		_brazo.spring_length = 4.5
		_modelo.visible = true
