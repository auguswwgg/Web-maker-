--!strict
-- Arma coches, accesorios y monstruos con piezas. Se usa en el servidor (coche real) y en el cliente (vista previa).
local C = require(script.Parent.Catalogo)
local M = {}
local rad, sin, cos, pi = math.rad, math.sin, math.cos, math.pi
local V, CF, A = Vector3.new, CFrame.new, CFrame.Angles
local NEGRO, VIDRIO, CROMO = Color3.fromHex("15171b"), Color3.fromHex("1c2733"), Color3.fromHex("aeb5bd")
local function hex(h: string) return Color3.fromHex(h) end
local mat = Enum.Material :: any

local function pieza(padre: any, base: CFrame, nombre: string, tam: Vector3, cf: CFrame, color: Color3, material: string?, clase: string?): any
	local p: any = Instance.new(clase == "cuna" and "WedgePart" or "Part")
	p.Name = nombre
	p.Size = tam
	if clase == "bola" then p.Shape = Enum.PartType.Ball elseif clase == "cil" then p.Shape = Enum.PartType.Cylinder end
	p.CFrame = base * cf
	p.Color = color
	p.Material = mat[material or "SmoothPlastic"]
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	p.CanCollide = false
	p.CanTouch = false
	p.CanQuery = false
	p.Massless = true
	p.Anchored = false
	p.CastShadow = tam.Magnitude > 1.5
	p.Parent = padre
	return p
end

-- Accesorios de techo: h(pos, tam, color, material, clase, giro). Miden unas 3 unidades y apoyan en y = 0
local TECHO: { [string]: (any) -> () } = {
	parrilla = function(h) for i = -2, 2 do h(V(i * .9, .35, 0), V(.15, .15, 5), "1a1c20") end for _, z in { -2.4, 0, 2.4 } do h(V(0, .3, z), V(4.2, .15, .15), "1a1c20") end end,
	maletas = function(h) h(V(-.8, .7, -.6), V(2.2, 1.3, 1.6), "8a5a34", "Fabric") h(V(1.1, .6, -.4), V(1.3, 1, 2.2), "b3120e", "Fabric") h(V(0, .55, 1.3), V(3, 1, 1.2), "1f6a3c", "Fabric") h(V(-.6, 1.6, -.5), V(1.6, .6, 1.4), "f2b705", "Fabric") end,
	taxi = function(h) h(V(0, .55, 0), V(2.8, .9, 1), "ffd21f", "Neon") h(V(0, .1, 0), V(3, .2, 1.2), "15171b") end,
	sirena = function(h) h(V(0, .15, 0), V(4, .3, 1), "15171b") h(V(-1.1, .55, 0), V(1.7, .6, .9), "ff2a2a", "Neon") h(V(1.1, .55, 0), V(1.7, .6, .9), "2f6bff", "Neon") end,
	faros = function(h) h(V(0, .3, 0), V(5, .25, .25), "15171b") for i = -2, 2 do h(V(i, .75, 0), V(.5, .85, .85), "15171b", nil, "cil", A(0, pi / 2, 0)) h(V(i, .75, -.3), V(.1, .65, .65), "fff4d0", "Neon", "cil", A(0, pi / 2, 0)) end end,
	pato = function(h) h(V(0, .9, .3), V(2, 2, 2), "ffd21f", nil, "bola") h(V(0, 2.1, -.5), V(1.4, 1.4, 1.4), "ffd21f", nil, "bola") h(V(0, 2, -1.3), V(.7, .25, .6), "ff8a1a") for _, s in { -1, 1 } do h(V(s * .4, 2.35, -1.05), V(.28, .28, .28), "101216", nil, "bola") h(V(s * .95, 1, .5), V(.3, .8, 1.3), "f2b705") end end,
	sombrero = function(h) h(V(0, .25, 0), V(.35, 5, 5), "c99a1a", "Fabric", "cil", A(0, 0, pi / 2)) h(V(0, .5, 0), V(.3, 5.2, 5.2), "b3120e", "Fabric", "cil", A(0, 0, pi / 2)) h(V(0, 1.2, 0), V(1.6, 2, 2), "c99a1a", "Fabric", "cil", A(0, 0, pi / 2)) h(V(0, 2.1, 0), V(1.7, 1.7, 1.7), "c99a1a", "Fabric", "bola") h(V(0, .8, 0), V(.35, 2.15, 2.15), "0f9d58", "Fabric", "cil", A(0, 0, pi / 2)) end,
	taco = function(h) for _, s in { -1, 1 } do h(V(s * .7, 1.1, 0), V(.3, 2.4, 3.8), "e8b94f", "Sand", nil, A(0, 0, -s * rad(18))) end h(V(0, 1.2, 0), V(1.1, 1.4, 3.2), "7a3b1c", "Slate") for i = -3, 3 do h(V((i % 2 - .5) * .7, 2.1, i * .45), V(.6, .5, .5), i % 3 == 0 and "d9281e" or "5cb82e") end end,
	pizza = function(h) h(V(0, .3, 0), V(.4, 4.6, 4.6), "c98a3a", "Sand", "cil", A(0, 0, pi / 2)) h(V(0, .45, 0), V(.35, 4.1, 4.1), "ffcf4a", nil, "cil", A(0, 0, pi / 2)) for i = 0, 6 do local a = i * .9 h(V(cos(a) * 1.3, .65, sin(a) * 1.3), V(.15, .8, .8), "b3120e", nil, "cil", A(0, 0, pi / 2)) end end,
	helado = function(h) for i = 0, 4 do h(V(0, .3 + i * .5, 0), V(.5, .7 + i * .32, .7 + i * .32), "d9a05a", "WoodPlanks", "cil", A(0, 0, pi / 2)) end h(V(0, 3.1, 0), V(2.3, 2.3, 2.3), "ffc1d9", nil, "bola") h(V(0, 4.3, 0), V(1.8, 1.8, 1.8), "fff3df", nil, "bola") h(V(0, 5.3, 0), V(.6, .6, .6), "d9281e", nil, "bola") end,
	dona = function(h) for i = 0, 11 do local a = i / 12 * 2 * pi h(V(cos(a) * 1.3, 1.9 + sin(a) * 1.3, 0), V(1.3, 1.3, 1.3), "ff8ac6", nil, "bola") h(V(cos(a) * 1.35, 1.9 + sin(a) * 1.35, -.55), V(.2, .2, .3), i % 3 == 0 and "ffffff" or i % 3 == 1 and "ffd21f" or "2fa8ff") end end,
	["piñata"] = function(h) h(V(0, 2.1, 0), V(1.9, 1.9, 1.9), "ff3fb4", "Fabric", "bola") local c = { "ffd21f", "2fa8ff", "39c54a", "ff6a13", "8b3dff", "ff2a2a" } for i = 1, 6 do local a = i / 6 * 2 * pi h(V(cos(a) * 1.5, 2.1 + sin(a) * 1.5, 0), V(.7, 1.4, .7), c[i], "Fabric", nil, A(0, 0, a - pi / 2)) end end,
	cono = function(h) h(V(0, .15, 0), V(2.2, .3, 2.2), "ff6a13") for i = 0, 5 do h(V(0, .5 + i * .45, 0), V(.46, 1.7 - i * .27, 1.7 - i * .27), i % 3 == 1 and "ffffff" or "ff6a13", nil, "cil", A(0, 0, pi / 2)) end end,
	corona = function(h) h(V(0, .5, 0), V(.8, 3, 3), "e2ae2b", "Metal", "cil", A(0, 0, pi / 2)) for i = 0, 7 do local a = i / 8 * 2 * pi h(V(cos(a) * 1.35, 1.4, sin(a) * 1.35), V(.45, 1.4, .45), "e2ae2b", "Metal") h(V(cos(a) * 1.35, 2.2, sin(a) * 1.35), V(.5, .5, .5), i % 2 == 0 and "d4126e" or "2fd8ff", "Neon", "bola") end end,
	cuernos = function(h) for _, s in { -1, 1 } do h(V(s * 1.3, .6, 0), V(1.6, .9, .9), "f0e6d0") h(V(s * 2.2, 1.2, 0), V(1.4, .7, .7), "f0e6d0", nil, nil, A(0, 0, s * rad(50))) h(V(s * 2.5, 2.1, 0), V(1.1, .4, .4), "3a2a1a", nil, nil, A(0, 0, s * rad(80))) end end,
	gato = function(h) for _, s in { -1, 1 } do h(V(s * 1.4, .9, 0), V(.5, 1.8, 1.8), "2a2c30", "Fabric", "cuna", A(0, s * pi / 2, 0)) h(V(s * 1.35, .7, -.28), V(.3, 1.1, 1.1), "ff8ac6", nil, "cuna", A(0, s * pi / 2, 0)) end end,
	aleta = function(h) h(V(0, 1.5, 0), V(.4, 3, 2.8), "5b6b78", nil, "cuna", A(0, 0, 0)) h(V(0, .2, 0), V(1, .4, 3.4), "5b6b78") end,
	cohete = function(h) for _, s in { -1, 1 } do h(V(s * 1.3, .8, 0), V(4, 1.1, 1.1), "e8ecf0", "Metal", "cil", A(0, pi / 2, 0)) h(V(s * 1.3, .8, -2.1), V(1.1, 1.1, 1.1), "c21f1f", nil, "bola") h(V(s * 1.3, .8, 2.2), V(.6, .8, .8), "ff8a1a", "Neon", "cil", A(0, pi / 2, 0)) end end,
	llama = function(h) for i = 0, 6 do local a = 1.2 + sin(i / 6 * pi) * 1.9 h(V(0, a / 2, -2.4 + i * .8), V(.45, a, .8), i % 2 == 0 and "ff5a1a" or "ffb020", "Neon", "cuna") end end,
	nopal = function(h) h(V(0, 1.4, 0), V(1.1, 2.8, 1.1), "2f7d3b") h(V(1, 1.7, 0), V(1.2, .6, .6), "2f7d3b") h(V(1.4, 2.4, 0), V(.6, 1.2, .6), "2f7d3b") h(V(-1, 1.2, 0), V(1.2, .6, .6), "2f7d3b") h(V(-1.4, 1.8, 0), V(.6, 1.1, .6), "2f7d3b") h(V(0, 3, 0), V(.7, .7, .7), "ff3f8e", nil, "bola") end,
	ajolote = function(h) h(V(0, 1.2, -.4), V(2.4, 2, 2), "ffb3cf") h(V(0, .8, 1.4), V(1.3, 1.1, 2.4), "ffb3cf") for _, s in { -1, 1 } do for i = -1, 1 do h(V(s * 1.7, 1.5 + i * .5, -.1), V(1.1, .25, .25), "ff5fa0", nil, nil, A(0, 0, s * i * .5)) end h(V(s * .8, 1.4, -1.42), V(.35, .35, .2), "101216") end h(V(0, .9, -1.42), V(.8, .12, .1), "8a2f50") end,
	calavera = function(h) h(V(0, 1.9, 0), V(2.6, 2.6, 2.6), "f3efe2", nil, "bola") h(V(0, .7, -.3), V(1.6, .9, 1.4), "f3efe2") for _, s in { -1, 1 } do h(V(s * .55, 1.9, -1.05), V(.8, .8, .5), "101216", nil, "bola") h(V(s * .55, 1.9, -1.28), V(.25, .25, .2), "ff3fb4", "Neon") end for i = -2, 2 do h(V(i * .28, .65, -1.02), V(.06, .6, .06), "101216") end end,
	hongo = function(h) h(V(0, .9, 0), V(1.8, 1.3, 1.3), "f3e4c6", nil, "cil", A(0, 0, pi / 2)) h(V(0, 1.9, 0), V(1, 3.6, 3.6), "d9281e", nil, "cil", A(0, 0, pi / 2)) h(V(0, 2.4, 0), V(2.6, 2.6, 2.6), "d9281e", nil, "bola") for i = 0, 5 do local a = i * 1.05 h(V(cos(a) * 1.45, 2.3, sin(a) * 1.45), V(.7, .7, .7), "ffffff", nil, "bola") end end,
	sandia = function(h) h(V(0, 1.3, 0), V(4, 2.4, 2.4), "1f7a34", nil, "cil") for i = -1, 1 do h(V(i * 1.1, 1.3, 0), V(.35, 2.45, 2.45), "0c4a1e", nil, "cil") end h(V(2.02, 1.3, 0), V(.1, 2.1, 2.1), "ff4a5a", nil, "cil") end,
	tele = function(h) h(V(0, 1.2, 0), V(3, 2.2, 2), "7a4b22", "Wood") h(V(-.3, 1.25, -1.02), V(2, 1.6, .1), "7cc4ff", "Neon") h(V(1.15, 1.6, -1.05), V(.35, .35, .15), "d9d3c0") for _, s in { -1, 1 } do h(V(s * .6, 3, 0), V(.1, 1.8, .1), "aeb5bd", "Metal", nil, A(0, 0, -s * .5)) end end,
	bocinas = function(h) for _, s in { -1, 1 } do h(V(s * 1.2, 1.2, 0), V(2, 2.4, 1.6), "15171b") h(V(s * 1.2, .9, -.85), V(.15, 1.4, 1.4), "3a3f46", nil, "cil", A(0, pi / 2, 0)) h(V(s * 1.2, 1.95, -.85), V(.15, .6, .6), "ff3fb4", "Neon", "cil", A(0, pi / 2, 0)) end end,
	canoa = function(h) h(V(0, .7, 0), V(2, .8, 6), "8f3b24", "Wood") h(V(0, .9, 0), V(1.4, .7, 5.2), "3b1d12", "Wood") for _, s in { -1, 1 } do h(V(0, .9, s * 3.5), V(2, 1.2, 1.2), "8f3b24", "Wood", "cuna", A(0, s < 0 and 0 or pi, 0) * A(pi, 0, 0)) end end,
	escalera = function(h) for _, s in { -1, 1 } do h(V(s * .8, .5, 0), V(.2, .3, 7), "f2b705", "Metal") end for i = -3, 3 do h(V(0, .5, i), V(1.6, .15, .15), "f2b705", "Metal") end end,
	ventilador = function(h) h(V(0, .8, 0), V(.3, 1.6, .3), "aeb5bd", "Metal") h(V(0, 1.7, 0), V(.8, .4, .8), "aeb5bd", "Metal") for i = 0, 3 do h(CF(0, 1.8, 0) * A(0, i * pi / 2, 0) * CF(1.6, 0, 0), V(2.6, .12, .6), "2fa8ff") end end,
	dado = function(h) h(V(0, 1.5, 0), V(2.6, 2.6, 2.6), "f4f4f4", nil, nil, A(0, .5, 0)) for _, p in { { -.6, -.6 }, { .6, .6 }, { 0, 0 }, { -.6, .6 }, { .6, -.6 } } do h(CF(0, 1.5, 0) * A(0, .5, 0) * CF(p[1], p[2], -1.28), V(.5, .5, .15), "c21f1f") end end,
	diamante = function(h) h(V(0, 1.8, 0), V(2, 2, 2), "7fe9ff", "Neon", nil, A(rad(45), 0, rad(35))) h(V(0, .2, 0), V(1.6, .4, 1.6), "e2ae2b", "Metal") end,
	ovni = function(h) h(V(0, 1.5, 0), V(.6, 4.6, 4.6), "aab2ba", "Metal", "cil", A(0, 0, pi / 2)) h(V(0, 2, 0), V(2.2, 2.2, 2.2), "8affc1", "Neon", "bola") for i = 0, 7 do local a = i / 8 * 2 * pi h(V(cos(a) * 2, 1.25, sin(a) * 2), V(.4, .4, .4), i % 2 == 0 and "ff3fb4" or "ffd21f", "Neon", "bola") end end,
	volcan = function(h) for i = 0, 4 do h(V(0, .35 + i * .6, 0), V(.62, 4 - i * .62, 4 - i * .62), i % 2 == 0 and "3b2a24" or "4a342b", "Basalt", "cil", A(0, 0, pi / 2)) end h(V(0, 3.1, 0), V(.3, 1.2, 1.2), "ff5a1a", "Neon", "cil", A(0, 0, pi / 2)) h(V(.7, 2.2, -.9), V(.4, 1.6, .3), "ff5a1a", "Neon", nil, A(.35, 0, -.2)) end,
	castillo = function(h) h(V(0, 1.2, 0), V(2.6, 2.4, 2.6), "9a9fa6", "Brick") for _, x in { -1.4, 1.4 } do for _, z in { -1.4, 1.4 } do h(V(x, 1.7, z), V(3.4, .9, .9), "7d828a", "Brick", "cil", A(0, 0, pi / 2)) h(V(x, 3.7, z), V(.7, .7, .7), "c21f1f", nil, "bola") end end h(V(0, .8, -1.35), V(.9, 1.4, .1), "3b1d12", "Wood") end,
	ojo = function(h) h(V(0, 1.7, 0), V(3.2, 3.2, 3.2), "f4f1ea", nil, "bola") h(V(0, 1.7, -1.25), V(.8, 1.7, 1.7), "2fb24a", "Neon", "cil", A(0, pi / 2, 0)) h(V(0, 1.7, -1.5), V(.5, .8, .8), "050505", nil, "cil", A(0, pi / 2, 0)) end,
	planeta = function(h) h(V(0, 2.1, 0), V(2.6, 2.6, 2.6), "d98a4a", "Sandstone", "bola") for i = 0, 19 do local a = i / 20 * 2 * pi h(CF(0, 2.1, 0) * A(.35, 0, .2) * A(0, a, 0) * CF(2.2, 0, 0), V(.5, .1, .75), i % 2 == 0 and "f2d29a" or "c9a7ff", "Neon") end end,
	dinosaurio = function(h) h(V(0, 1.6, .4), V(1.4, 1.5, 2.6), "3f9a4a") h(V(0, 2.9, -.9), V(1.1, 1.2, 1.9), "3f9a4a") h(V(0, 2.45, -1.3), V(.9, .2, 1.1), "f4f4f4") h(V(0, 1.5, 2.3), V(.7, .7, 1.8), "3f9a4a") for _, s in { -1, 1 } do h(V(s * .55, .5, .6), V(.6, 1.2, .8), "2f7d3b") h(V(s * .57, 3.2, -1), V(.1, .3, .3), "ffd21f", "Neon") end for i = 0, 4 do h(V(0, 2.5 - i * .1, -.3 + i * .6), V(.25, .6, .5), "f2b705", nil, "cuna") end end,
	espada = function(h) h(V(0, .6, 0), V(2.6, 1.2, 2.4), "6f747a", "Slate") h(V(0, 2.6, 0), V(.5, 3.2, .15), "dfe5ea", "Metal") h(V(0, 4.1, 0), V(1.7, .3, .35), "e2ae2b", "Metal") h(V(0, 4.7, 0), V(.3, 1, .3), "7a1030", "Fabric") h(V(0, 5.3, 0), V(.5, .5, .5), "2fd8ff", "Neon", "bola") end,
	arbol = function(h) h(V(0, .5, 0), V(.5, 1, .5), "5b3a20", "Wood") for i = 0, 3 do h(V(0, 1.3 + i * .75, 0), V(.8, 2.8 - i * .65, 2.8 - i * .65), "1f6a3c", "Grass", "cil", A(0, 0, pi / 2)) end h(V(0, 4.2, 0), V(.5, .5, .5), "ffd21f", "Neon", "bola") for i = 0, 5 do local a = i * 1.3 h(V(cos(a) * 1.2, 1.4 + i * .3, sin(a) * 1.2), V(.3, .3, .3), i % 2 == 0 and "ff2a2a" or "2fa8ff", "Neon", "bola") end end,
	trofeo = function(h) h(V(0, .3, 0), V(1.8, .6, 1.8), "3b1d12", "Wood") h(V(0, 1, 0), V(.8, .5, .5), "e2ae2b", "Metal", "cil", A(0, 0, pi / 2)) h(V(0, 2.2, 0), V(1.8, 2, 2), "e2ae2b", "Metal", "cil", A(0, 0, pi / 2)) for _, s in { -1, 1 } do h(V(s * 1.4, 2.3, 0), V(.3, 1.2, .3), "e2ae2b", "Metal") h(V(s * 1.15, 2.9, 0), V(.6, .25, .3), "e2ae2b", "Metal") h(V(s * 1.15, 1.7, 0), V(.6, .25, .3), "e2ae2b", "Metal") end end,
}
function M.techo(id: string, padre: any, cf: CFrame, esc: number): { any }
	local t, f = {}, TECHO[id]
	if not f then return t end
	f(function(pos: any, tam: Vector3, color: string, material: string?, clase: string?, giro: CFrame?)
		local b: CFrame = typeof(pos) == "CFrame" and pos or CF(pos)
		if giro then b = b * giro end
		local r = b - b.Position
		table.insert(t, pieza(padre, cf, "Techo", tam * esc, CF(b.Position * esc) * r, hex(color), material, clase))
	end)
	return t
end

-- eq = {pintura, rin, techo, estela, luz, humo, titulo...} con claves del catálogo
function M.coche(id: string, eq: any, cf: CFrame, mej: any?): any
	local S = (C.Items["coche:" .. id] or C.Items["coche:chapulin"]) :: any
	eq = eq or {}
	local modelo: any = Instance.new("Model")
	modelo.Name = "Coche"
	local L, W, H, R = S.L, S.W, S.H, S.R
	local ch: any = pieza(modelo, cf, "Chasis", V(W - .6, H, L - 1), CF(), NEGRO)
	ch.CanCollide = true
	ch.CanTouch = true
	ch.CanQuery = true
	ch.Massless = false
	ch.Transparency = 1
	ch.RootPriority = 50
	ch.CustomPhysicalProperties = PhysicalProperties.new(.9 + .12 * ((mej or {}).blindaje or 0), .15, .25, 5, 1)
	modelo.PrimaryPart = ch
	local pin = C.Items["pintura:" .. tostring(eq.pintura)] :: any
	local color: Color3 = pin and pin.color or hex(S.color)
	local material = pin and pin.material or S.metal and "Metal" or "SmoothPlastic"
	local seg: Color3 = S.segundo and hex(S.segundo) or color:Lerp(NEGRO, .55)
	local function p(n: string, tam: Vector3, c: CFrame, col: Color3?, mt: string?, cl: string?) return pieza(modelo, cf, n, tam, c, col or color, mt or (n == "Pintura" and material) or nil, cl) end
	local f, t = -L / 2, L / 2 -- frente y atrás
	local bz = L * .31
	local fo = S.forma
	local hx = H / 2
	-- cuerpo: tres tramos para dejar los huecos de las llantas
	local arc = R + .45
	local bajo = H * .5
	if fo == "buggy" or fo == "hotrod" then
		p("Pintura", V(W * .5, H * .7, L * .8), CF(0, 0, 0))
		p("Pintura", V(W * .44, H * .7, L * .22), CF(0, .05, f + L * .06) * A(0, pi, 0), nil, nil, "cuna")
		p("Marco", V(W * .7, .25, L * .5), CF(0, -hx + .15, 0), NEGRO, "Metal")
		for _, z in { -bz, bz } do p("Eje", V(W - .4, .3, .3), CF(0, -hx + .2, z), CROMO, "Metal") end
	elseif fo == "tractor" then
		p("Pintura", V(W * .42, H, L * .5), CF(0, .3, f + L * .27))
		p("Pintura", V(W * .75, H * .6, L * .42), CF(0, 0, t - L * .24))
		p("Escape", V(2.6, .4, .4), CF(W * .16, H * .5 + 1.5, f + L * .28) * A(0, 0, pi / 2), NEGRO, "Metal", "cil")
		for _, s in { -1, 1 } do p("Pintura", V(1.2, .3, R * 2 + .8), CF(s * (W / 2 - .4), R * .55 + .9, bz)) end
	else
		p("Pintura", V(W, H - bajo, L - .6), CF(0, hx - (H - bajo) / 2, 0))
		p("Pintura", V(W, bajo, math.max(2 * (bz - arc), 1)), CF(0, -hx + bajo / 2, 0))
		p("Pintura", V(W, bajo, math.max(L / 2 - bz - arc, .3)), CF(0, -hx + bajo / 2, f + math.max(L / 2 - bz - arc, .3) / 2 + .1))
		p("Pintura", V(W, bajo, math.max(L / 2 - bz - arc, .3)), CF(0, -hx + bajo / 2, t - math.max(L / 2 - bz - arc, .3) / 2 - .1))
		p("Piso", V(W - 1.6, bajo, L - .9), CF(0, -hx + bajo / 2 + .02, 0), NEGRO)
		p("Friso", V(W + .08, .22, 2 * (bz - arc)), CF(0, -hx + .12, 0), seg)
		for _, s in { -1, 1 } do
			for _, z in { -bz, bz } do -- salpicaderas
				p(S.x4 and "Salpicadera" or "Pintura", V(.5, .32, arc * 2 + .3), CF(s * (W / 2 + .1), hx * .25 + .1, z), S.x4 and NEGRO or color)
				for _, q in { -1, 1 } do p(S.x4 and "Salpicadera" or "Pintura", V(.5, .32, 1), CF(s * (W / 2 + .1), hx * .25 - .28, z + q * (arc + .28)) * A(q * rad(50), 0, 0), S.x4 and NEGRO or color) end
			end
			p("Puerta", V(.06, H * .62, .1), CF(s * W / 2, .1, S.cab[1] + 1.2), NEGRO)
			p("Puerta", V(.06, H * .62, .1), CF(s * W / 2, .1, math.min(S.cab[2] - .4, bz - arc)), NEGRO)
			p("Manija", V(.12, .16, .7), CF(s * (W / 2 + .03), hx * .5, S.cab[1] + 3), CROMO, "Metal")
		end
	end
	-- defensas, parrilla y luces
	local ancho = (fo == "buggy" or fo == "hotrod" or fo == "tractor") and W * .5 or W
	if fo ~= "hotrod" then
		p("Defensa", V(ancho + .2, .7, .8), CF(0, -hx + .45, f), S.x4 and NEGRO or CROMO, "Metal")
		p("Defensa", V(ancho + .2, .7, .8), CF(0, -hx + .45, t), S.x4 and NEGRO or CROMO, "Metal")
	end
	if fo == "angular" then
		p("Faro", V(W * .92, .2, .15), CF(0, hx - .25, f + .25), hex("ffffff"), "Neon")
		p("Calavera", V(W * .92, .2, .15), CF(0, hx - .25, t - .25), hex("ff1a1a"), "Neon")
	else
		p("Parrilla", V(ancho * .48, H * .34, .15), CF(0, hx * .2, f + .26), NEGRO)
		for i = -2, 2 do p("Parrilla", V(ancho * .08, H * .28, .08), CF(i * ancho * .09, hx * .2, f + .17), CROMO, "Metal") end
		for _, s in { -1, 1 } do
			local red = fo == "redondo" or fo == "abierto" or fo == "caja" or fo == "hotrod"
			p("Faro", red and V(.3, 1, 1) or V(ancho * .2, H * .28, .2), CF(s * ancho * .38, hx * .3, f + .22) * (red and A(0, pi / 2, 0) or CF()), hex("fff4d0"), "Neon", red and "cil" or nil)
			p("Calavera", V(ancho * .12, H * .36, .2), CF(s * ancho * .42, hx * .25, t - .24), hex("ff2a1a"), "Neon")
		end
		if fo ~= "buggy" and fo ~= "hotrod" then p("Placa", V(1.7, .7, .1), CF(0, -hx * .1, t - .24), hex("f4f4f4")) end
	end
	-- cabina
	local c = S.cab
	local z0, z1, hc, wp, wm = c[1], c[2], c[3], c[4], c[5]
	local W2 = ancho == W and W - .7 or W * .6
	local yc = hx + hc / 2
	local techoZ, techoL = (z0 + wp + z1 - wm) / 2, math.max(z1 - wm - z0 - wp, .6)
	if fo == "angular" then
		p("Vidrio", V(W2, hc, wp), CF(0, yc, z0 + wp / 2) * A(0, 0, 0), VIDRIO, "Glass", "cuna")
		p("Pintura", V(W2, hc, wm), CF(0, yc, z0 + wp + wm / 2) * A(0, pi, 0), nil, nil, "cuna")
		techoZ, techoL = z0 + wp + .6, 1.4
	elseif fo == "buggy" or fo == "abierto" or fo == "hotrod" then
		for _, s in { -1, 1 } do
			for _, z in { z0 + .3, z1 - .2 } do p("Barra", V(.32, hc, .32), CF(s * (W2 / 2 - .15), yc, z), NEGRO, "Metal") end
			p("Barra", V(.32, .32, z1 - z0), CF(s * (W2 / 2 - .15), hx + hc, (z0 + z1) / 2), NEGRO, "Metal")
		end
		for _, z in { z0 + .3, (z0 + z1) / 2, z1 - .2 } do p("Barra", V(W2, .32, .32), CF(0, hx + hc, z), NEGRO, "Metal") end
		p("Vidrio", V(W2 - .4, hc * .55, .12), CF(0, hx + hc * .3, z0 + .3), VIDRIO, "Glass").Transparency = .6
		p("Volante", V(.15, 1.1, 1.1), CF(-W2 * .2, hx + .7, z0 + 1.1) * A(0, pi / 2, 0) * A(0, 0, .5), NEGRO, nil, "cil")
		techoZ, techoL = (z0 + z1) / 2, z1 - z0
	else
		local vf = p("Vidrio", V(W2, hc, wp), CF(0, yc, z0 + wp / 2), VIDRIO, "Glass", "cuna")
		local vm = p("Vidrio", V(W2 - .1, hc - .3, techoL), CF(0, yc, techoZ), VIDRIO, "Glass")
		local va = p("Vidrio", V(W2, hc, wm), CF(0, yc, z1 - wm / 2) * A(0, pi, 0), VIDRIO, "Glass", "cuna")
		for _, v in { vf, vm, va } do v.Transparency = .35 end
		p("Pintura", V(W2 + .1, .35, techoL + .3), CF(0, hx + hc, techoZ))
		for _, s in { -1, 1 } do
			local n = fo == "van" and 4 or fo == "caja" and 3 or 2
			for i = 0, n do p("Pintura", V(.22, hc, .3), CF(s * W2 / 2, yc, z0 + wp + techoL * i / n)) end
			p("Pintura", V(.24, math.sqrt(hc * hc + wp * wp), .28), CF(s * W2 / 2, yc, z0 + wp / 2) * A(math.atan2(wp, hc), 0, 0))
			p("Pintura", V(.24, math.sqrt(hc * hc + wm * wm), .28), CF(s * W2 / 2, yc, z1 - wm / 2) * A(-math.atan2(wm, hc), 0, 0))
			p("Espejo", V(.7, .5, .3), CF(s * (W / 2 + .35), hx + .45, z0 + 1), S.x4 and NEGRO or color)
		end
	end
	if fo == "pickup" then
		p("Caja", V(W - .9, .1, t - z1 - .7), CF(0, hx + .03, (z1 + t) / 2), NEGRO)
		for _, s in { -1, 1 } do p("Pintura", V(.4, 1, t - z1 - .3), CF(s * (W / 2 - .2), hx + .45, (z1 + t) / 2 - .1)) end
		p("Pintura", V(W, 1, .4), CF(0, hx + .45, t - .4))
	end
	if fo == "muscle" or fo == "super" or S.segundo and (fo == "compacto" or fo == "sedan" and not S.techo) then
		for _, s in { -1, 1 } do
			p("Franja", V(.8, .06, z0 - f - .2), CF(s * .75, hx + .02, (z0 + f) / 2), seg)
			p("Franja", V(.8, .06, techoL), CF(s * .75, hx + hc + .19, techoZ), seg)
		end
	elseif S.segundo and (fo == "van" or fo == "sedan" or fo == "caja" or fo == "pickup") then
		for _, s in { -1, 1 } do p("Franja", V(.06, H * .28, L * .97), CF(s * (W / 2 + .02), hx * .62, 0), seg) end
	end
	if fo == "muscle" or fo == "hotrod" then
		p("Motor", V(2.2, 1.2, 2.6), CF(0, hx + .5, f + L * .22), CROMO, "Metal")
		for i = -1, 1 do for _, s in { -1, 1 } do p("Motor", V(1, .45, .45), CF(s * 1.3, hx + .5, f + L * .22 + i * .8) * A(0, 0, s * .6), CROMO, "Metal", "cil") end end
	end
	if S.aleron then
		p("Aleron", V(W - .3, .2, 1.4), CF(0, hx + 1.7, t - 1), NEGRO)
		for _, s in { -1, 1 } do p("Aleron", V(.2, 1.7, .8), CF(s * W * .32, hx + .85, t - 1), NEGRO) end
	end
	if fo == "caja" or fo == "abierto" then
		p("Refaccion", V(1, R * 1.7, R * 1.7), CF(0, hx * .6, t + .3) * A(0, pi / 2, 0), NEGRO, nil, "cil")
		p("Refaccion", V(1.05, R * .8, R * .8), CF(0, hx * .6, t + .3) * A(0, pi / 2, 0), CROMO, "Metal", "cil")
	end
	if S.barra then
		p("Barra", V(W - 1, .4, .4), CF(0, hx + hc + .5, techoZ - techoL / 2 + .2), NEGRO, "Metal")
		for i = -2, 2 do p("Faro", V(.3, .75, .75), CF(i * 1.1, hx + hc + .8, techoZ - techoL / 2) * A(0, pi / 2, 0), hex("fff4d0"), "Neon", "cil") end
		for _, s in { -1, 1 } do p("Snorkel", V(.35, hc + .6, .35), CF(s * (W2 / 2 + .25), yc, z0 + .4), NEGRO) end
	end
	if S.cuernos then for _, s in { -1, 1 } do p("Cuerno", V(1.8, .7, .7), CF(s * 1.6, hx + .7, f + .8) * A(0, 0, s * .4), hex("f0e6d0"), nil, "cil") p("Cuerno", V(1.3, .4, .4), CF(s * 2.7, hx + 1.5, f + .8) * A(0, 0, s * 1.1), hex("f0e6d0"), nil, "cil") end end
	if fo == "tanque" then
		p("Torreta", V(1.3, 4.6, 4.6), CF(0, hx + hc + .5, techoZ) * A(0, 0, pi / 2), color, nil, "cil")
		p("Canon", V(7, .7, .7), CF(0, hx + hc + .6, techoZ - 4.6) * A(0, pi / 2, 0), color, "Metal", "cil")
		for _, s in { -1, 1 } do p("Oruga", V(1.6, .4, L * .86), CF(s * (W / 2 - .2), hx * .3 + .5, 0), NEGRO, "DiamondPlate") end
	end
	if S.secreto then
		for _, s in { -1, 1 } do for i = 0, 2 do p("Garra", V(.08, .22, 3.4 - i * .5), CF(s * (W / 2 + .05), hx * .35 - i * .45, bz - 3.6) * A(rad(24), 0, 0), hex("d9281e"), "Neon") end end
		p("Franja", V(W * .5, .08, z0 - f - .6), CF(0, hx + .03, (z0 + f) / 2), seg)
		p("Malacate", V(2.4, .8, .8), CF(0, -hx + .7, f - .5), hex("d9281e"), "Metal", "cil")
	end
	-- luces de verdad (solo adelante, baratas)
	local foco: any = p("Foco", V(.2, .2, .2), CF(0, 0, f - .2), hex("ffffff"))
	foco.Transparency = 1
	local sp: any = Instance.new("SpotLight")
	sp.Name = "Luz"
	sp.Face = Enum.NormalId.Front
	sp.Angle = 75
	sp.Range = 58
	sp.Brightness = 2.4
	sp.Color = hex("fff0cc")
	sp.Enabled = false
	sp.Parent = foco
	-- techo
	local tid = eq.techo or S.techo
	if tid and tid ~= "" then M.techo(tid, modelo, cf * CF(0, hx + hc + (S.barra and .3 or .15), techoZ + (S.barra and 1 or 0)), math.clamp(W2 / 6.6, .7, 1.1)) end
	-- llantas
	local rin = (C.Items["rin:" .. tostring(eq.rin)] or { color = CROMO, rayos = 5, material = "Metal" }) :: any
	for i = 1, 4 do
		local s, z = (i % 2 == 1) and -1 or 1, i <= 2 and -bz or bz
		local w = S.x4 and 1.7 or 1.25
		local pos = V(s * (W / 2 - (fo == "buggy" and -.1 or .35)), -hx + .2 - S.S, z)
		local rr = (fo == "tractor" and i <= 2) and R * .7 or R
		if rr ~= R then pos -= V(0, R - rr, 0) end
		local l: any = pieza(modelo, cf, "Llanta" .. i, V(w, rr * 2, rr * 2), CF(pos), NEGRO, "Rubber", "cil")
		local hijos = {}
		local function q(tam, c2, col, mt, cl) table.insert(hijos, pieza(modelo, cf * CF(pos), "Rin", tam, c2, col, mt, cl)) end
		q(V(w + .06, rr * 1.25, rr * 1.25), CF(), NEGRO:Lerp(rin.color, .25), "Metal", "cil")
		for k = 1, rin.rayos do q(V(w + .16, rr * .6, math.min(.32, 2.2 / rin.rayos)), A(k / rin.rayos * 2 * pi, 0, 0) * CF(0, rr * .32, 0), rin.color, rin.material) end
		q(V(w + .24, rr * .36, rr * .36), CF(), rin.color, rin.material, "cil")
		if S.x4 then for k = 1, 10 do local a = k / 10 * 2 * pi hijos[#hijos + 1] = pieza(modelo, cf * CF(pos), "Taco", V(w + .02, .3, .5), A(a, 0, 0) * CF(0, rr, 0), NEGRO, "Rubber") end end
		local wd: any = Instance.new("Weld")
		wd.Name = "Suspension"
		wd.Part0, wd.Part1, wd.C0 = ch, l, CF(pos)
		wd.Parent = l
		for _, h in hijos do
			local ww: any = Instance.new("Weld")
			ww.Part0, ww.Part1, ww.C0 = l, h, l.CFrame:ToObjectSpace(h.CFrame)
			ww.Parent = h
			h:SetAttribute("Rueda", true)
		end
		l:SetAttribute("Base", pos + V(0, S.S, 0))
	end
	for _, h in modelo:GetChildren() do
		if h ~= ch and h:IsA("BasePart") and not h:FindFirstChildOfClass("Weld") then
			local wd: any = Instance.new("Weld")
			wd.Part0, wd.Part1, wd.C0 = ch, h, ch.CFrame:ToObjectSpace(h.CFrame)
			wd.Parent = h
		end
	end
	-- luz de abajo
	local lz = C.Items["luz:" .. tostring(eq.luz)] :: any
	if lz then
		local pl: any = Instance.new("PointLight")
		pl.Name = "Abajo"
		pl.Color, pl.Range, pl.Brightness, pl.Shadows = lz.color, 14, 3, false
		pl.Parent = ch
		if lz.pulso then modelo:SetAttribute("Pulso", true) end
	end
	-- estela y humo
	local es = C.Items["estela:" .. tostring(eq.estela)] :: any
	if es then
		for _, s in { -1, 1 } do
			local a0, a1: any = Instance.new("Attachment"), Instance.new("Attachment") :: any
			a0.Position, a1.Position = V(s * W * .4, 0, t - .4), V(s * W * .4, .9, t - .4)
			a0.Parent, a1.Parent = ch, ch
			local tr: any = Instance.new("Trail")
			tr.Attachment0, tr.Attachment1 = a0, a1
			tr.Color = ColorSequence.new(es.color, es.color2)
			tr.Transparency = NumberSequence.new(.1, 1)
			tr.Lifetime, tr.LightEmission, tr.MinLength = .7, .8, .4
			tr.Parent = ch
		end
	end
	local hu = C.Items["humo:" .. tostring(eq.humo)] :: any
	for i = 3, 4 do
		local at: any = Instance.new("Attachment")
		at.Name = "Humo" .. i
		at.Position = V((i == 3 and -1 or 1) * W * .4, -hx - S.S - R * .7, bz)
		at.Parent = ch
		local pe: any = Instance.new("ParticleEmitter")
		pe.Name = "Humo"
		pe.Texture = "rbxasset://textures/particles/smoke_main.dds"
		pe.Color = ColorSequence.new(hu and hu.color or hex("c9ad7a"))
		pe.Size = NumberSequence.new(1.2, 5)
		pe.Transparency = NumberSequence.new(.45, 1)
		pe.Lifetime = NumberRange.new(.5, 1.1)
		pe.Speed = NumberRange.new(2, 6)
		pe.SpreadAngle = Vector2.new(40, 40)
		pe.Rate, pe.Enabled = 34, false
		pe.Parent = at
	end
	if pin and pin.anim then modelo:SetAttribute("Anim", pin.anim) end
	return modelo, S, V(0, hx + hc, techoZ)
end

-- Criatura del modo Terror: flaca, altísima y encorvada
function M.monstruo(): any
	local m: any = Instance.new("Model")
	m.Name = "Monstruo"
	local piel, h0 = hex("b9ab98"), CF()
	local r: any = pieza(m, h0, "Raiz", V(1, 1, 1), CF(0, 9, 0), piel)
	r.Transparency = 1
	m.PrimaryPart = r
	local function o(n, tam, c, col, mt, cl) return pieza(m, h0, n, tam, c, col or piel, mt or "Leather", cl) end
	o("Torso", V(2.2, 5, 1.3), CF(0, 9.6, -.3) * A(-.25, 0, 0))
	for i = 0, 4 do for _, s in { -1, 1 } do o("Costilla", V(1.1, .18, 1.5), CF(s * .65, 8.4 + i * .7, -.55) * A(-.25, 0, s * .2), hex("8f8271")) end end
	o("Cuello", V(.7, 2, .7), CF(0, 12.6, -1.4) * A(-.6, 0, 0))
	o("Cabeza", V(1.7, 2.5, 1.9), CF(0, 14, -2.2))
	o("Boca", V(1, 1.4, .3), CF(0, 13.3, -3.1), hex("120304"))
	for i = -2, 2 do o("Diente", V(.14, .45, .14), CF(i * .2, 13.85, -3.2), hex("e8dcc0")) o("Diente", V(.12, .35, .12), CF(i * .2, 12.75, -3.2), hex("e8dcc0")) end
	for _, s in { -1, 1 } do
		o("Cuenca", V(.6, .5, .3), CF(s * .42, 14.5, -3.05), hex("050304"))
		o("Ojo", V(.2, .2, .15), CF(s * .42, 14.5, -3.2), hex("fff2c0"), "Neon", "bola")
		o(s < 0 and "BrazoI" or "BrazoD", V(.55, 5, .55), CF(s * 1.6, 9.2, -.8) * A(.25, 0, s * .12))
		o(s < 0 and "BrazoI" or "BrazoD", V(.45, 5, .45), CF(s * 2, 4.9, -1) * A(-.3, 0, 0))
		for k = -1, 1 do o(s < 0 and "BrazoI" or "BrazoD", V(.12, 1.6, .12), CF(s * 2 + k * .22, 1.9, -1.5) * A(-.5, 0, k * .2), hex("2a2420")) end
		o(s < 0 and "PiernaI" or "PiernaD", V(.8, 4, .8), CF(s * .7, 5.4, 0) * A(-.2, 0, 0))
		o(s < 0 and "PiernaI" or "PiernaD", V(.6, 4, .6), CF(s * .7, 1.9, .2) * A(.2, 0, 0))
	end
	for _, h in m:GetChildren() do h.Anchored = true end
	return m
end
return M
