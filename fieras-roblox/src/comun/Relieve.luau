--!strict
-- Forma del valle: todo sale de fórmulas, así el servidor y el cliente coinciden
local R = {}
R.MITAD = 768
R.PLAZA = 130
R.N = 360
R.ANCHO = 17
local ruido = math.noise
function R.camino(i: number): Vector3
	local a = (i % R.N) / R.N * math.pi * 2
	local r = 500 + 82 * math.sin(3 * a + 1) + 44 * math.sin(5 * a + .4)
	return Vector3.new(math.cos(a) * r, 20 + 12 * math.sin(2 * a) + 7 * math.sin(3 * a + 2), math.sin(a) * r)
end
R.puntos = {} :: { Vector3 }
for i = 0, R.N - 1 do R.puntos[i + 1] = R.camino(i) end
function R.punto(i: number): Vector3 return R.puntos[(math.floor(i) % R.N) + 1] end
function R.rumbo(i: number): Vector3 return ((R.punto(i + 1) - R.punto(i - 1)) * Vector3.new(1, 0, 1)).Unit end
function R.marco(i: number, lado: number, alto: number): CFrame
	local p, d = R.punto(i), R.rumbo(i)
	local q = p + Vector3.new(-d.Z, 0, d.X) * lado + Vector3.new(0, alto, 0)
	return CFrame.lookAt(q, q + d)
end
-- índice del punto más cercano del camino (por ángulo, luego afina)
function R.cerca(p: Vector3): (number, number)
	local i0 = math.floor(math.atan2(p.Z, p.X) / (2 * math.pi) * R.N + .5)
	local mi, md = i0, math.huge
	for i = i0 - 24, i0 + 24 do
		local q = R.punto(i)
		local d = (q.X - p.X) ^ 2 + (q.Z - p.Z) ^ 2
		if d < md then mi, md = i, d end
	end
	return mi % R.N, math.sqrt(md)
end
local function suave(a: number, b: number, x: number): number
	local t = math.clamp((x - a) / (b - a), 0, 1)
	return t * t * (3 - 2 * t)
end
R.suave = suave
-- biomas por rumbo: 1 bosque, 2 desierto, 3 nieve, 4 volcán
function R.bioma(x: number, z: number): number
	return math.floor(((math.atan2(z, x) + ruido(x / 170, z / 170, 5) * .25) / (2 * math.pi) % 1) * 4) + 1
end
-- d = distancia al camino, hc = altura del camino ahí
function R.altura(x: number, z: number, d: number, hc: number): number
	local r = math.sqrt(x * x + z * z)
	local b = R.bioma(x, z)
	local mont = ruido(x / 210, z / 210, 1) * 46 + ruido(x / 70, z / 70, 2) * 13
	if b == 2 then mont = math.abs(ruido(x / 95, z / 60, 3)) * 34 + ruido(x / 240, z / 240, 1) * 22 elseif b == 4 then mont = mont * 1.35 + math.abs(ruido(x / 40, z / 40, 4)) * 9 end
	local h = 20 + mont + ruido(x / 18, z / 18, 7) * 2.2
	h += suave(620, 760, math.max(math.abs(x), math.abs(z))) * 95 -- cordillera en la orilla
	h = h + (hc - h) * (1 - suave(R.ANCHO + 3, 62, d))
	h = h + (20 - h) * (1 - suave(R.PLAZA, R.PLAZA + 70, r))
	return math.max(h, 3)
end
return R
