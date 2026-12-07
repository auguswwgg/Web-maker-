extends Node3D
## Escena de prueba de ARDIK: arma un mapa de práctica de parkour
## (piso, árboles, paredes, plataformas) y pone a la ardilla.

const Squirrel := preload("res://scripts/squirrel.gd")

func _ready() -> void:
	_setup_input()
	_setup_world()
	_build_test_map()

	var player := Squirrel.new()
	player.name = "Ardilla"
	player.position = Vector3(0, 2, 0)
	add_child(player)

	var hud := preload("res://scripts/hud.gd").new()
	hud.player = player
	add_child(hud)


# ---------- controles ----------
func _setup_input() -> void:
	var keys := {
		"adelante": [KEY_W, KEY_UP],
		"atras": [KEY_S, KEY_DOWN],
		"izquierda": [KEY_A, KEY_LEFT],
		"derecha": [KEY_D, KEY_RIGHT],
		"saltar": [KEY_SPACE],
		"correr": [KEY_SHIFT],
		"soltar": [KEY_CTRL],
	}
	for action in keys:
		if InputMap.has_action(action):
			continue
		InputMap.add_action(action)
		for k in keys[action]:
			var ev := InputEventKey.new()
			ev.physical_keycode = k
			InputMap.action_add_event(action, ev)


# ---------- luz y ambiente (bosque con niebla) ----------
func _setup_world() -> void:
	var env := Environment.new()
	env.background_mode = Environment.BG_COLOR
	env.background_color = Color(0.05, 0.07, 0.06)
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.35, 0.4, 0.38)
	env.fog_enabled = true
	env.fog_light_color = Color(0.12, 0.16, 0.14)
	env.fog_density = 0.025
	var we := WorldEnvironment.new()
	we.environment = env
	add_child(we)

	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-55, 30, 0)
	sun.light_energy = 0.6
	sun.light_color = Color(0.8, 0.85, 1.0)
	sun.shadow_enabled = true
	add_child(sun)


# ---------- mapa de práctica ----------
func _build_test_map() -> void:
	# piso
	_box(Vector3(0, -0.5, 0), Vector3(80, 1, 80), Color(0.18, 0.22, 0.12))

	# árboles para trepar
	var rng := RandomNumberGenerator.new()
	rng.seed = 7
	for i in 18:
		var p := Vector3(rng.randf_range(-30, 30), 0, rng.randf_range(-30, 30))
		if p.length() < 5 or not _libre(p):
			continue
		var h := rng.randf_range(8, 16)
		_tree(p, h, rng.randf_range(0.6, 1.1))

	# pared alta para salto de pared
	_box(Vector3(8, 4, 0), Vector3(1, 8, 10), Color(0.35, 0.3, 0.25))
	_box(Vector3(11, 4, 0), Vector3(1, 8, 10), Color(0.35, 0.3, 0.25))

	# escalera de plataformas
	for i in 8:
		_box(Vector3(-6 - i * 2.5, 1 + i * 1.2, -6 + sin(i) * 2), Vector3(2, 0.4, 2), Color(0.45, 0.32, 0.2))

	# torre para planear desde arriba
	_box(Vector3(0, 7, -20), Vector3(4, 14, 4), Color(0.3, 0.3, 0.33))


# no poner árboles encima de las paredes, la escalera o la torre
func _libre(p: Vector3) -> bool:
	if p.x > 3 and p.x < 16 and abs(p.z) < 9:
		return false
	if p.x > -28 and p.x < -2 and p.z > -12 and p.z < 0:
		return false
	return Vector2(p.x, p.z + 20).length() > 6


func _box(pos: Vector3, size: Vector3, color: Color) -> void:
	var body := StaticBody3D.new()
	body.position = pos
	var mesh := MeshInstance3D.new()
	var bm := BoxMesh.new()
	bm.size = size
	mesh.mesh = bm
	mesh.material_override = _mat(color)
	body.add_child(mesh)
	var col := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = size
	col.shape = shape
	body.add_child(col)
	add_child(body)


func _tree(pos: Vector3, height: float, radius: float) -> void:
	var body := StaticBody3D.new()
	body.position = pos + Vector3(0, height / 2, 0)
	var mesh := MeshInstance3D.new()
	var cm := CylinderMesh.new()
	cm.top_radius = radius * 0.8
	cm.bottom_radius = radius
	cm.height = height
	mesh.mesh = cm
	mesh.material_override = _mat(Color(0.3, 0.2, 0.12))
	body.add_child(mesh)
	var col := CollisionShape3D.new()
	var shape := CylinderShape3D.new()
	shape.radius = radius
	shape.height = height
	col.shape = shape
	body.add_child(col)

	# ramas (plataformas para saltar)
	for j in 3:
		var a := j * 2.1
		var branch := MeshInstance3D.new()
		var b := BoxMesh.new()
		b.size = Vector3(3, 0.3, 0.5)
		branch.mesh = b
		branch.material_override = _mat(Color(0.28, 0.19, 0.11))
		branch.position = Vector3(cos(a) * 1.8, -height / 2 + 3 + j * 3, sin(a) * 1.8)
		branch.rotation.y = -a
		body.add_child(branch)
		var bc := CollisionShape3D.new()
		var bs := BoxShape3D.new()
		bs.size = b.size
		bc.shape = bs
		bc.position = branch.position
		bc.rotation = branch.rotation
		body.add_child(bc)

	# copa
	var top := MeshInstance3D.new()
	var sm := SphereMesh.new()
	sm.radius = radius * 4
	sm.height = radius * 6
	top.mesh = sm
	top.position.y = height / 2 + 1
	top.material_override = _mat(Color(0.1, 0.2, 0.1))
	body.add_child(top)
	add_child(body)


func _mat(c: Color) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = c
	m.roughness = 0.9
	return m
