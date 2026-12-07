extends CanvasLayer
## Muestra la energía, el estado de la ardilla y los controles.

var player
var _barra: ProgressBar
var _texto: Label


func _ready() -> void:
	_barra = ProgressBar.new()
	_barra.position = Vector2(20, 20)
	_barra.size = Vector2(220, 18)
	_barra.max_value = 100
	_barra.show_percentage = false
	add_child(_barra)

	_texto = Label.new()
	_texto.position = Vector2(20, 44)
	add_child(_texto)

	var ayuda := Label.new()
	ayuda.text = "WASD mover · Shift correr · Espacio saltar\nEmpuja contra pared/árbol en el aire = trepar · Espacio en pared = salto de pared\nMantén Espacio cayendo = planear · Ctrl = soltarse · Esc = soltar mouse"
	ayuda.position = Vector2(20, 640)
	ayuda.modulate = Color(1, 1, 1, 0.7)
	add_child(ayuda)


func _process(_d: float) -> void:
	if player == null:
		return
	_barra.value = player.energia
	_texto.text = ["En el suelo", "En el aire", "Trepando", "Planeando"][player.estado]
