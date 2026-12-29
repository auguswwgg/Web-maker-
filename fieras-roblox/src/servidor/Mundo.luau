--!strict
-- Construye el valle, la plaza y los adornos
local rep = game:GetService("ReplicatedStorage")
local R = require(rep.Fieras.Relieve)
local M = {}
local V, CF, A = Vector3.new, CFrame.new, CFrame.Angles
local function hex(h: string) return Color3.fromHex(h) end
local mat = Enum.Material :: any
M.dist, M.alto = {}, {}
local LADO = R.MITAD / 2 -- celdas de 4: índice -192..191

function M.parte(padre: any, tam: Vector3, cf: CFrame, color: string, material: string?, clase: string?): any
	local p: any = Instance.new(clase == "cuna" and "WedgePart" or "Part")
	p.Anchored = true
	p.Size, p.CFrame, p.Color, p.Material = tam, cf, hex(color), mat[material or "SmoothPlastic"]
	p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
	if clase == "cil" then p.Shape = Enum.PartType.Cylinder elseif clase == "bola" then p.Shape = Enum.PartType.Ball end
	p.Parent = padre
	return p
end
local parte = M.parte

local function clave(i: number, j: number) return (i + 256) * 1024 + j + 256 end
-- reparte la distancia al camino en las celdas cercanas
function M.prepara()
	for k = 0, R.N * 3 - 1 do
		local a, b = R.punto(k // 3), R.punto(k // 3 + 1)
		local p = a:Lerp(b, k % 3 / 3)
		local ci, cj = math.floor(p.X / 4), math.floor(p.Z / 4)
		for i = ci - 16, ci + 16 do
			for j = cj - 16, cj + 16 do
				local x, z = i * 4 + 2 - p.X, j * 4 + 2 - p.Z
				local d = math.sqrt(x * x + z * z)
				local c = clave(i, j)
				if d < (M.dist[c] or 64) then M.dist[c], M.alto[c] = d, p.Y end
			end
		end
	end
end
function M.altura(x: number, z: number): (number, number)
	local c = clave(math.floor(x / 4), math.floor(z / 4))
	local d = M.dist[c] or 99
	return R.altura(x, z, d, M.alto[c] or 20), d
end

function M.terreno(pausa: () -> ())
	local T: any = workspace.Terrain
	T:Clear()
	local AIRE, G = Enum.Material.Air, Enum.Material
	local MB: { any } = { { G.Grass, G.LeafyGrass, G.Ground }, { G.Sand, G.Sandstone, G.Sandstone }, { G.Snow, G.Glacier, G.Rock }, { G.Basalt, G.Slate, G.CrackedLava } }
	local N, Y0, NY = 32, -16, 44
	for ci = -LADO / 2, LADO / 2 - N, N do
		for cj = -LADO / 2, LADO / 2 - N, N do
			local ms, os = {}, {}
			local hs = {}
			for a = 1, N do
				hs[a] = {}
				for b = 1, N do
					local i, j = ci + a - 1, cj + b - 1
					local x, z = i * 4 + 2, j * 4 + 2
					local d = M.dist[clave(i, j)] or 99
					local h = R.altura(x, z, d, M.alto[clave(i, j)] or 20)
					local set = MB[R.bioma(x, z)]
					local n = math.noise(x / 32, z / 32, 9)
					local m = h > 74 and G.Rock or n > .28 and set[2] or n < -.42 and set[3] or set[1]
					if d < R.ANCHO then m = d < R.ANCHO - 3 and G.Asphalt or G.Ground end
					if x * x + z * z < R.PLAZA ^ 2 then m = G.Pavement end
					hs[a][b] = { h, m }
				end
			end
			for a = 1, N do
				ms[a], os[a] = {}, {}
				for y = 1, NY do
					local my, oy = table.create(N, AIRE), table.create(N, 0)
					local base = Y0 + (y - 1) * 4
					for b = 1, N do
						local q = hs[a][b]
						local o = math.clamp((q[1] - base) / 4, 0, 1)
						if o > 0 then
							my[b] = base < q[1] - 9 and G.Rock or q[2]
							oy[b] = o
						end
					end
					ms[a][y], os[a][y] = my, oy
				end
			end
			local reg = Region3.new(V(ci * 4, Y0, cj * 4), V((ci + N) * 4, Y0 + NY * 4, (cj + N) * 4))
			T:WriteVoxels(reg, 4, ms, os)
			pausa()
		end
	end
end

function M.arbol(padre: any, x: number, y: number, z: number, b: number, e: number, g: number)
	local o = CF(x, y, z) * A(0, g, 0)
	local dv = A(0, 0, math.pi / 2)
	if b == 1 or b == 3 then
		parte(padre, V(6 * e, 1.7 * e, 1.7 * e), o * CF(0, 2.5 * e, 0) * dv, "5b3a20", "Wood", "cil")
		for i = 0, 2 do local p = parte(padre, V(5 * e, (11 - i * 3) * e, (11 - i * 3) * e), o * CF(0, (7 + i * 4.2) * e, 0) * dv, b == 3 and (i == 2 and "f4f8fb" or "8fb0a8") or i % 2 == 0 and "2c6b35" or "3a8244", b == 3 and "Snow" or "Grass", "cil") p.CanCollide = false end
	elseif b == 2 then
		parte(padre, V(11 * e, 2.6 * e, 2.6 * e), o * CF(0, 5 * e, 0) * dv, "3f7d3b", "Grass", "cil")
		for _, s in { -1, 1 } do
			local h = (s > 0 and 5 or 3.4) * e
			parte(padre, V(3 * e, 1.7 * e, 1.7 * e), o * CF(s * 2 * e, h, 0), "3f7d3b", "Grass", "cil").CanCollide = false
			parte(padre, V(4.2 * e, 1.7 * e, 1.7 * e), o * CF(s * 3.3 * e, h + 1.7 * e, 0) * dv, "3f7d3b", "Grass", "cil").CanCollide = false
		end
	else
		for i = 0, 3 do local a = i * 1.7 + g parte(padre, V(2.4 * e, (6 + i * 3) * e, 2.2 * e), o * CF(math.cos(a) * 2 * e, (2 + i) * e, math.sin(a) * 2 * e) * A(.2, a, .22), i % 3 == 0 and "ff5a1a" or "241d1d", i % 3 == 0 and "Neon" or "Basalt") end
	end
end
function M.rampa(padre: any, cf: CFrame, w: number, h: number, l: number, color: string)
	parte(padre, V(w, h, l), cf * CF(0, h / 2, 0) * A(0, math.pi, 0), color, "WoodPlanks", "cuna")
	for _, s in { -1, 1 } do parte(padre, V(.6, h, l), cf * CF(s * (w / 2 + .3), h / 2 + .25, 0) * A(0, math.pi, 0), "ffd21f", "SmoothPlastic", "cuna") end
end

function M.adornos(padre: any, rng: any, pausa: () -> ())
	local puestos = 0
	for k = 1, 1500 do
		local x, z = rng:NextNumber(-690, 690), rng:NextNumber(-690, 690)
		local y, d = M.altura(x, z)
		if d > R.ANCHO + 12 and x * x + z * z > (R.PLAZA + 24) ^ 2 and y < 80 then
			local b = R.bioma(x, z)
			if rng:NextNumber() < (b == 2 and .3 or b == 4 and .4 or .62) then
				M.arbol(padre, x, y - 1, z, b, rng:NextNumber(.75, 1.7), rng:NextNumber(0, 6.28))
			elseif rng:NextNumber() < .35 then
				local s = rng:NextNumber(2, 9)
				parte(padre, V(s, s * .7, s * 1.2), CF(x, y, z) * A(rng:NextNumber(0, 1), rng:NextNumber(0, 6), rng:NextNumber(0, 1)), b == 2 and "b98a5a" or b == 3 and "c9d6e0" or b == 4 and "2a2424" or "7a7f78", b == 3 and "Ice" or "Slate")
			end
			puestos += 1
			if puestos >= 760 then break end
		end
		if k % 60 == 0 then pausa() end
	end
	-- a un lado del camino: postes y flechas
	for i = 0, R.N - 1, 5 do
		for _, s in { -1, 1 } do
			local cf = R.marco(i, s * (R.ANCHO + 1.5), 0)
			parte(padre, V(.8, 4, .8), cf * CF(0, 1.4, 0), i % 10 == 0 and "d9281e" or "f4f4f4")
		end
	end
	for i = 30, R.N - 1, 60 do
		M.rampa(padre, R.marco(i, 8, -.4), 13, 5, 22, "a8703a")
	end
	pausa()
	-- parque de saltos fuera del camino
	for k = 0, 23 do
		local a = k / 24 * 2 * math.pi + .1
		local r = 235 + (k % 3) * 45
		local x, z = math.cos(a) * r, math.sin(a) * r
		local y, d = M.altura(x, z)
		if d > 50 then M.rampa(padre, CF(x, y - .6, z) * A(0, -a, 0), 16, 7 + k % 3 * 3, 26, k % 2 == 0 and "b3120e" or "0b3f9e") end
	end
	pausa()
end

function M.plaza(padre: any)
	local y = 20
	-- arco de entrada, tribunas y tarimas
	for k = 0, 3 do
		local g = CF(0, y, 0) * A(0, k * math.pi / 2, 0)
		for _, s in { -1, 1 } do parte(padre, V(4, 26, 4), g * CF(s * 22, 13, -112), "14161a", "DiamondPlate") parte(padre, V(1, 26, 1), g * CF(s * 22, 13, -114.5), "ffd21f", "Neon") end
		local tb = parte(padre, V(48, 8, 3), g * CF(0, 28, -112), "14161a")
		for _, cara in { Enum.NormalId.Front, Enum.NormalId.Back } do
			local sg: any = Instance.new("SurfaceGui")
			sg.Face, sg.SizingMode, sg.PixelsPerStud = cara, Enum.SurfaceGuiSizingMode.PixelsPerStud, 20
			local tl: any = Instance.new("TextLabel")
			tl.Size, tl.BackgroundTransparency, tl.TextScaled = UDim2.fromScale(1, 1), 1, true
			tl.Font, tl.TextColor3, tl.Text = Enum.Font.Bangers, hex("ffd21f"), "FIERAS 4x4 RALLY"
			tl.Parent, sg.Parent = sg, tb
		end
	end
	for k = 0, 7 do
		local g = CF(0, y, 0) * A(0, k * math.pi / 4 + math.pi / 8, 0)
		M.rampa(padre, g * CF(0, -.2, -72) * A(0, k % 2 == 0 and 0 or math.pi, 0), 15, 6 + k % 2 * 3, 22, k % 2 == 0 and "d9500f" or "0c8f95")
	end
	parte(padre, V(1, 60, 60), CF(0, y + .3, 0) * A(0, 0, math.pi / 2), "22262d", "DiamondPlate", "cil")
	parte(padre, V(1.1, 34, 34), CF(0, y + .32, 0) * A(0, 0, math.pi / 2), "ffd21f", "SmoothPlastic", "cil")
	for k = 0, 23 do
		local a = k / 24 * 2 * math.pi
		if k % 6 ~= 0 and k % 6 ~= 5 and k % 6 ~= 1 then
			local g = CF(math.cos(a) * 124, y, math.sin(a) * 124) * A(0, -a - math.pi / 2, 0)
			for e = 0, 2 do parte(padre, V(26, 3, 5), g * CF(0, 1.5 + e * 3, 2 + e * 5), e % 2 == 0 and "3a3f46" or "d9281e") end
		end
	end
end

function M.lugar(n: number): CFrame -- donde aparecen los coches
	local a = n * 2.4
	return CF(math.cos(a) * 36, 27, math.sin(a) * 36) * A(0, -a - math.pi / 2, 0)
end

function M.luz()
	local L: any = game:GetService("Lighting")
	L.ClockTime, L.Brightness, L.GlobalShadows = 16.2, 2.6, true
	L.OutdoorAmbient, L.Ambient = hex("8a93a8"), hex("5a5f70")
	L.EnvironmentDiffuseScale, L.EnvironmentSpecularScale = 1, 1
	local function pon(cl: string, d: any) local e: any = Instance.new(cl) for k, v in d do e[k] = v end e.Parent = L end
	pon("Atmosphere", { Density = .3, Offset = .2, Color = hex("cfd8e6"), Decay = hex("e2a272"), Glare = .3, Haze = 1.4 })
	pon("BloomEffect", { Intensity = .5, Size = 22, Threshold = 1.6 })
	pon("ColorCorrectionEffect", { Contrast = .08, Saturation = .14, TintColor = hex("fff6ea") })
	pon("SunRaysEffect", { Intensity = .06, Spread = .7 })
end
return M
