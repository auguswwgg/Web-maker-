-- Corre la interfaz con servicios de mentiras y saca el árbol de cada pantalla
local A = require("./arnes")
local r, task, serde, fs, proc = require("@lune/roblox"), require("@lune/task"), require("@lune/serde"), require("@lune/fs"), require("@lune/process")
local senal = function() local l = {} return { Connect = function(_, f) table.insert(l, f) end, Fire = function(_, ...) for _, f in l do f(...) end end } end
local reg, prop = r.implementMethod, r.implementProperty
local clics = {}
prop("GuiButton", "Activated", function(b) local s = senal() return { Connect = function(_, f) table.insert(clics, { b, f }) end } end)
prop("GuiObject", "InputBegan", function() return senal() end)
prop("GuiObject", "InputEnded", function() return senal() end)
reg("Instance", "GetPropertyChangedSignal", function() return senal() end)
reg("TextBox", "IsFocused", function() return false end)
reg("Sound", "Play", function() end)
prop("ViewportFrame", "CurrentCamera", function() return nil end, function() end)
prop("Workspace", "CurrentCamera", function() return nil end, function() end)
reg("Model", "PivotTo", function() end)
local pg = r.Instance.new("PlayerGui") pg.Parent = A.juego:GetService("StarterGui")
local at = { Pase_B_motor = true, Meta = nil }
local yo = { UserId = 1, DisplayName = "Ana", WaitForChild = function() return pg end, GetAttribute = function(_, k) return at[k] end }
local UIS = setmetatable({ TouchEnabled = true, GetLastInputType = function() return r.Enum.UserInputType.Touch end, GetFocusedTextBox = function() end, IsKeyDown = function() return false end }, { __index = function(t, k) local s = senal() rawset(t, k, s) return s end })
local serv = { Players = { LocalPlayer = yo }, UserInputService = UIS, RunService = { PreSimulation = senal() }, MarketplaceService = { GetProductInfo = function() return { PriceInRobux = 129 } end }, TweenService = {}, ReplicatedStorage = A.juego:GetService("ReplicatedStorage"), Lighting = A.juego:GetService("Lighting") }
reg("Instance", "WaitForChild", function(s, n) return s:FindFirstChild(n) end)
A.global = { game = { GetService = function(_, n) return assert(serv[n], n) end }, workspace = A.juego:GetService("Workspace"), task = setmetatable({ wait = function() end, delay = function() end, defer = function(f) f() end, spawn = function(f, ...) f(...) end }, { __index = task }), RaycastParams = { new = function() return {} end }, Vector2 = setmetatable({}, { __index = r.Vector2 }) }
local C, E = A.pide(A.f.Catalogo), A.pide(A.f.Economia)
for i, p in E.Pases do p.id = i < 9 and i or 0 end
for i, p in E.Productos do p.id = 100 + i end
local Manejo = A.pide(A.cli.Manejo)
Manejo.fis = { nivNitro = 4, nitro = .7 }
Manejo.vel = 96
local UI = A.pide(A.cli.Interfaz)
local err = 0
UI.pide = function(n) if n == "tabla" then return true, { { "AnaRally", 250300 }, { "Beto4x4", 120400 }, { "Caro", 88000 } } end return true end
local tiene = { ["coche:chapulin"] = true, ["coche:arenero"] = true, ["pintura:roja"] = true, ["techo:pato"] = true }
local d = { monedas = 12850, nivel = 7, xp = 60, falta = 160, tiene = tiene, coche = "arenero", equipo = { techo = "pato" }, mejoras = { arenero = { motor = 3, nitro = 1, susp = 5 } }, misiones = { { tipo = "jugar", n = 2, meta = 3, txt = "Juega 3 rondas", premio = 250 }, { tipo = "ganar", n = 1, meta = 1, txt = "Gana 1 ronda", premio = 300 }, { tipo = "moneda", n = 40, meta = 40, txt = "Junta 40 monedas del valle", premio = 200, cobrada = true } }, pase = { xp = 430, premium = false, g = { ["1"] = true }, p = {} }, diario = { puede = true, racha = 2 }, regalos = { n = 1, seg = 610 }, doble = 0, est = { jugadas = 9, ganadas = 3, monedasTotal = 20400 }, unicas = {}, ajustes = {}, ahora = 0 }
UI.claxon = function() end
prop("GuiObject", "AbsolutePosition", function() return r.Vector2.new(20, 20) end) prop("GuiObject", "AbsoluteSize", function() return r.Vector2.new(700, 300) end)
UI.recibe(d)
local function esc(u) return { u.X.Scale, u.X.Offset, u.Y.Scale, u.Y.Offset } end
local function dump(e)
	local cl = e.ClassName
	local o = { c = cl, n = e.Name, h = {} }
	if e:IsA("GuiObject") then
		if not e.Visible then return nil end
		o.p, o.s, o.a = esc(e.Position), esc(e.Size), { e.AnchorPoint.X, e.AnchorPoint.Y }
		o.z = e.ZIndex
		o.bg, o.bt, o.o, o.r = "#" .. e.BackgroundColor3:ToHex(), e.BackgroundTransparency, e.LayoutOrder, e.Rotation
		o.au = e.AutomaticSize.Name
		if e:IsA("TextLabel") or e:IsA("TextButton") or e:IsA("TextBox") then
			o.t, o.ts, o.tc, o.f, o.x, o.w, o.tr = e.Text ~= "" and e.Text or e:IsA("TextBox") and e.PlaceholderText or "", e.TextSize, "#" .. e.TextColor3:ToHex(), e.Font.Name, e.TextXAlignment.Name, e.TextWrapped, e.TextTruncate.Name
			o.sc = e.TextScaled
		end
		if cl == "ScrollingFrame" then o.dir = e.AutomaticCanvasSize.Name end
	elseif cl == "UICorner" then o.v = e.CornerRadius.Offset
	elseif cl == "UIStroke" then o.v, o.k = e.Thickness, "#" .. e.Color:ToHex()
	elseif cl == "UIPadding" then o.v = { e.PaddingLeft.Offset, e.PaddingTop.Offset }
	elseif cl == "UIListLayout" then o.v, o.d, o.ha = e.Padding.Offset, e.FillDirection.Name, e.HorizontalAlignment.Name
	elseif cl == "UIGridLayout" then o.v = { e.CellSize.X.Offset, e.CellSize.Y.Offset, e.CellPadding.X.Offset }
	elseif cl == "UISizeConstraint" then o.v = { e.MaxSize.X, e.MaxSize.Y } end
	if cl ~= "ViewportFrame" then for _, h in e:GetChildren() do local q = dump(h) if q then table.insert(o.h, q) end end end
	return o
end
local fuera = {}
local function saca(n) UI.paso() fuera[n] = dump(UI.gui) end
UI.rondaCambia({ fase = "voto", t = 8, ops = { { id = "carrera", nombre = "Carrera", icono = "🏁", desc = "Dos vueltas al valle. Gana el primero en llegar.", votos = 2 }, { id = "terror", nombre = "Noche de terror", icono = "👁️", desc = "Junten las 6 baterías y vuelvan a la plaza. Si las alumbran de frente, se detienen un momento.", votos = 1 }, { id = "futbol", nombre = "Fútbol", icono = "⚽", desc = "Dos equipos y un balón gigante. Mete más goles.", votos = 0 } } })
saca("voto")
UI.rondaCambia({ fase = "fin", t = 8, nombre = "Carrera", icono = "🏁", tabla = { { nombre = "Beto", id = 2, lugar = 1, gana = 300, gano = true }, { nombre = "Ana", id = 1, lugar = 2, gana = 220 }, { nombre = "Caro", id = 3, lugar = 3, gana = 170 } } })
UI.aviso("¡Subiste a nivel 7! +150 monedas", "oro")
saca("fin")
UI.rondaCambia({ fase = "juego", t = 75, nombre = "Carrera", icono = "🏁", vivos = 3 })
for _, p in { "tienda", "garaje", "robux", "misiones", "regalos", "pase", "ajustes", "top" } do UI.abre(p) saca(p) end
UI.abre("tienda")
for _, t in C.Tipos do UI.tab = t[1] UI.pinta() if t[1] == "rin" or t[1] == "techo" or t[1] == "titulo" or t[1] == "pintura" then saca("t_" .. t[1]) end end
UI.confirma(C.Items["coche:dragon"]) saca("confirma")
-- todos los botones responden
local n = 0
for _, p in { "tienda", "garaje", "robux", "misiones", "regalos", "pase", "ajustes", "top" } do
	for _, t in p == "garaje" and { "mejora", "mio" } or { "coche" } do
		for i = 1, 400 do
			clics = {}
			UI.pagina, UI.tab = p, t
			UI.pinta()
			local q = clics[i]
			if not q then break end
			local ok, e = pcall(q[2], { Position = r.Vector3.new(30, 30, 0) })
			if not ok then err += 1 print(p, i, tostring(e)) end
			n += 1
		end
	end
end
print("botones probados", n, "errores", err)
fs.writeFile(proc.args[1], serde.encode("json", fuera))
