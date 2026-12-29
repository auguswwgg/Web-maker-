--!strict
-- Pantallas: marcador, tienda, garaje, misiones, pase, regalos y ajustes
local Players = game:GetService("Players")
local MS: any = game:GetService("MarketplaceService")
local UIS: any = game:GetService("UserInputService")
local TS = game:GetService("TweenService")
local rep = game:GetService("ReplicatedStorage")
local C = require(rep:WaitForChild("Fieras"):WaitForChild("Catalogo"))
local E = require(rep.Fieras.Economia)
local Modelo = require(rep.Fieras.Modelo)
local Manejo = require(script.Parent.Manejo)
local Visual = require(script.Parent.Visual)
local yo: any = Players.LocalPlayer
local M = { datos = nil :: any, ronda = nil :: any, pide = nil :: any }
local U2, OFF, ESC = UDim2.new, UDim2.fromOffset, UDim2.fromScale
local function hex(h: string) return Color3.fromHex(h) end
local FONDO, CARTA, CARTA2, AMAR, TINTA, GRIS, VERDE, ROJO = hex("14161a"), hex("22262d"), hex("2e343d"), hex("ffd21f"), hex("14161a"), hex("a9b1bd"), hex("2fb24a"), hex("d9281e")
local FU, FN, FT = Enum.Font.GothamBold, Enum.Font.GothamMedium, Enum.Font.Bangers

local function n(cl: string, p: any, hijos: { any }?): any
	local e: any = Instance.new(cl)
	if e:IsA("GuiObject") then e.BorderSizePixel = 0 e.BackgroundColor3 = CARTA end
	if e:IsA("TextLabel") or e:IsA("TextButton") or e:IsA("TextBox") then e.Font, e.TextColor3, e.TextSize, e.Text = FU, Color3.new(1, 1, 1), 15, "" end
	if e:IsA("GuiButton") then e.AutoButtonColor = true end
	for k, v in p do if k ~= "Parent" then e[k] = v end end
	for _, h in hijos or {} do h.Parent = e end
	if p.Parent then e.Parent = p.Parent end
	return e
end
local function red(r: number?): any return n("UICorner", { CornerRadius = UDim.new(0, r or 10) }) end
local function borde(c: Color3, g: number?): any return n("UIStroke", { Color = c, Thickness = g or 2, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }) end
local function margen(x: number, y: number?): any local a, b = UDim.new(0, x), UDim.new(0, y or x) return n("UIPadding", { PaddingLeft = a, PaddingRight = a, PaddingTop = b, PaddingBottom = b }) end
local function texto(p: any): any p.BackgroundTransparency = p.BackgroundTransparency or 1 return n("TextLabel", p) end
local function fila(sep: number, vertical: boolean?): any return n("UIListLayout", { FillDirection = vertical and Enum.FillDirection.Vertical or Enum.FillDirection.Horizontal, Padding = UDim.new(0, sep), SortOrder = Enum.SortOrder.LayoutOrder, VerticalAlignment = vertical and Enum.VerticalAlignment.Top or Enum.VerticalAlignment.Center }) end
local function clic(b: any, f: () -> ()) b.Activated:Connect(function() Visual.suena("clic", 1, .35) f() end) return b end
local function miles(v: number): string
	local s = tostring(math.floor(v))
	while true do local r, k = string.gsub(s, "^(-?%d+)(%d%d%d)", "%1,%2") s = r if k == 0 then return s end end
end

local pg = yo:WaitForChild("PlayerGui")
pg.ScreenOrientation = Enum.ScreenOrientation.LandscapeSensor
local gui = n("ScreenGui", { Name = "Fieras", ResetOnSpawn = false, IgnoreGuiInset = false, ZIndexBehavior = Enum.ZIndexBehavior.Sibling, DisplayOrder = 5, Parent = pg })
M.gui = gui
-- ---------- marcador ----------
local arriba = n("Frame", { Name = "Arriba", BackgroundTransparency = 1, Position = OFF(8, 4), Size = OFF(330, 98), Parent = gui })
local monBtn = n("TextButton", { Name = "Monedas", Size = OFF(150, 38), BackgroundColor3 = FONDO, TextXAlignment = Enum.TextXAlignment.Left, TextSize = 18, TextColor3 = AMAR, Parent = arriba }, { red(19), margen(12, 0), texto({ Name = "Mas", AnchorPoint = Vector2.new(1, .5), Position = U2(1, 6, .5, 0), Size = OFF(26, 26), Text = "+", TextSize = 22, BackgroundTransparency = 0, BackgroundColor3 = VERDE }) })
red(13).Parent = monBtn.Mas
local nivel = n("Frame", { Name = "Nivel", Position = OFF(158, 0), Size = OFF(130, 38), BackgroundColor3 = FONDO, Parent = arriba }, { red(19), margen(12, 5), texto({ Name = "T", Size = U2(1, 0, 0, 16), TextSize = 13, TextXAlignment = Enum.TextXAlignment.Left }), n("Frame", { Name = "B", Position = U2(0, 0, 1, -8), Size = U2(1, 0, 0, 7), BackgroundColor3 = CARTA2 }, { red(4), n("Frame", { Name = "L", Size = ESC(0, 1), BackgroundColor3 = AMAR }, { red(4) }) }) })
local botones = n("Frame", { Name = "Botones", BackgroundTransparency = 1, Position = OFF(0, 46), Size = OFF(330, 50), Parent = arriba }, { fila(6) })
local estado = n("Frame", { Name = "Estado", AnchorPoint = Vector2.new(.5, 0), Position = U2(.5, 40, 0, 4), Size = OFF(250, 48), BackgroundColor3 = FONDO, BackgroundTransparency = .15, Parent = gui }, { red(12), texto({ Name = "A", Position = OFF(0, 4), Size = U2(1, 0, 0, 22), TextSize = 17 }), texto({ Name = "B", Position = OFF(0, 25), Size = U2(1, 0, 0, 18), TextSize = 13, TextColor3 = GRIS, Font = FN }) })
local avisos = n("Frame", { Name = "Avisos", AnchorPoint = Vector2.new(.5, 0), Position = U2(.5, 40, 0, 58), Size = OFF(420, 120), BackgroundTransparency = 1, Parent = gui }, { n("UIListLayout", { HorizontalAlignment = Enum.HorizontalAlignment.Center, Padding = UDim.new(0, 5) }) })
local cuenta = texto({ Name = "Cuenta", AnchorPoint = Vector2.new(.5, .5), Position = ESC(.5, .4), Size = OFF(500, 130), Font = FT, TextSize = 110, TextColor3 = AMAR, TextStrokeTransparency = 0, Visible = false, Parent = gui })
local veloc = n("Frame", { Name = "Velocidad", AnchorPoint = Vector2.new(.5, 1), Position = U2(.5, 0, 1, -8), Size = OFF(190, 56), BackgroundColor3 = FONDO, BackgroundTransparency = .2, Parent = gui }, { red(14), texto({ Name = "V", Size = U2(.5, 0, 1, 0), Font = FT, TextSize = 44, Text = "0" }), texto({ Name = "K", Position = ESC(.5, .06), Size = U2(.5, 0, .4, 0), TextSize = 13, TextColor3 = GRIS, Text = "km/h", TextXAlignment = Enum.TextXAlignment.Left }), texto({ Name = "D", Position = ESC(.5, .46), Size = U2(.5, 0, .4, 0), TextSize = 13, TextColor3 = AMAR, TextXAlignment = Enum.TextXAlignment.Left }) })
local nbar = n("Frame", { Name = "Nitro", AnchorPoint = Vector2.new(.5, 1), Position = U2(.5, 0, 1, -68), Size = OFF(190, 10), BackgroundColor3 = FONDO, Visible = false, Parent = gui }, { red(5), n("Frame", { Name = "L", Size = ESC(1, 1), BackgroundColor3 = hex("ff6a13") }, { red(5) }) })
local COL = { oro = AMAR, rojo = hex("ff5a4a"), verde = hex("5fe07a"), azul = hex("6fa8ff") }
function M.aviso(t: string, col: string?)
	local l = texto({ Size = OFF(0, 30), AutomaticSize = Enum.AutomaticSize.X, BackgroundTransparency = .12, BackgroundColor3 = FONDO, Text = t, TextSize = 16, TextColor3 = COL[col or ""] or Color3.new(1, 1, 1), Parent = avisos })
	red(9).Parent = l
	margen(14, 0).Parent = l
	task.delay(3.6, function() l:Destroy() end)
	local k = {}
	for _, q in avisos:GetChildren() do if q:IsA("TextLabel") then table.insert(k, q) end end
	if #k > 3 then k[1]:Destroy() end
end
local function pide(nombre: string, a: any?, b: any?): boolean
	local ok, t, ir = M.pide(nombre, a, b)
	if type(t) == "string" then M.aviso(t, ok and "oro" or "rojo") end
	if ir == "faltan" then M.abre("robux") elseif ir == "pase" then M.abre("pase") end
	return ok
end

-- ---------- panel ----------
local velo = n("TextButton", { Name = "Velo", Size = ESC(1, 1), BackgroundColor3 = Color3.new(0, 0, 0), BackgroundTransparency = .45, AutoButtonColor = false, Visible = false, ZIndex = 10, Parent = gui })
local panel = n("Frame", { Name = "Panel", AnchorPoint = Vector2.new(.5, .5), Position = ESC(.5, .5), Size = ESC(.94, .94), BackgroundColor3 = FONDO, Parent = velo }, { red(16), borde(AMAR, 2), n("UISizeConstraint", { MaxSize = Vector2.new(980, 620) }) })
local titulo = texto({ Position = OFF(18, 8), Size = U2(1, -240, 0, 34), Font = FT, TextSize = 32, TextColor3 = AMAR, TextXAlignment = Enum.TextXAlignment.Left, Parent = panel })
local mon2 = texto({ AnchorPoint = Vector2.new(1, 0), Position = U2(1, -62, 0, 10), Size = OFF(170, 30), TextSize = 18, TextColor3 = AMAR, TextXAlignment = Enum.TextXAlignment.Right, Parent = panel })
local cerrar = n("TextButton", { AnchorPoint = Vector2.new(1, 0), Position = U2(1, -8, 0, 6), Size = OFF(44, 38), BackgroundColor3 = ROJO, Text = "X", TextSize = 20, Parent = panel }, { red(10) })
local tabs = n("ScrollingFrame", { Position = OFF(12, 50), Size = U2(1, -24, 0, 40), BackgroundTransparency = 1, ScrollBarThickness = 0, CanvasSize = OFF(0, 0), AutomaticCanvasSize = Enum.AutomaticSize.X, ScrollingDirection = Enum.ScrollingDirection.X, Parent = panel }, { fila(6) })
local cuerpo = n("ScrollingFrame", { Position = OFF(12, 96), Size = U2(1, -24, 1, -106), BackgroundTransparency = 1, ScrollBarThickness = 6, ScrollBarImageColor3 = AMAR, CanvasSize = OFF(0, 0), AutomaticCanvasSize = Enum.AutomaticSize.Y, ScrollingDirection = Enum.ScrollingDirection.Y, Parent = panel })
M.pagina, M.tab = nil :: any, "coche"
local turno = 0
function M.cierra() velo.Visible = false M.pagina = nil Manejo.menu = false turno += 1 end
clic(cerrar, M.cierra)
velo.Activated:Connect(function(i: any)
	local p, s = panel.AbsolutePosition, panel.AbsoluteSize
	if i.Position.X < p.X or i.Position.X > p.X + s.X or i.Position.Y < p.Y or i.Position.Y > p.Y + s.Y then M.cierra() end
end)
local function limpia(rejilla: Vector2?)
	for _, h in cuerpo:GetChildren() do h:Destroy() end
	local hay = tabs:FindFirstChildOfClass("TextButton") ~= nil
	cuerpo.Position, cuerpo.Size = OFF(12, hay and 96 or 52), U2(1, -24, 1, hay and -106 or -62)
	if rejilla then n("UIGridLayout", { CellSize = OFF(rejilla.X, rejilla.Y), CellPadding = OFF(8, 8), SortOrder = Enum.SortOrder.LayoutOrder, HorizontalAlignment = Enum.HorizontalAlignment.Center, Parent = cuerpo }) else fila(8, true).Parent = cuerpo end
end
local function pestanas(l: { any }, cual: string, f: (string) -> ())
	for _, h in tabs:GetChildren() do if h:IsA("TextButton") then h:Destroy() end end
	for i, t in l do
		clic(n("TextButton", { LayoutOrder = i, Size = OFF(0, 36), AutomaticSize = Enum.AutomaticSize.X, Text = t[2], TextSize = 15, BackgroundColor3 = t[1] == cual and AMAR or CARTA, TextColor3 = t[1] == cual and TINTA or Color3.new(1, 1, 1), Parent = tabs }, { red(9), margen(14, 0) }), function() f(t[1]) end)
	end
end
local function vista(padre: any, it: any, pos: UDim2, tam: UDim2)
	local vf = n("ViewportFrame", { Position = pos, Size = tam, BackgroundTransparency = 1, Ambient = hex("9aa3b5"), LightColor = hex("fff4e0"), LightDirection = Vector3.new(.6, -1, .5), Parent = padre })
	local cam: any = Instance.new("Camera")
	cam.FieldOfView = 26
	local r = 14
	if it.tipo == "coche" then
		local d = M.datos
		local m = Modelo.coche(it.id, d and d.coche == it.id and d.equipo or {}, CFrame.new())
		m.Parent = vf
		r = it.L * 1.5
		cam.CFrame = CFrame.lookAt(Vector3.new(-1.05, .55, -1.35).Unit * r * 1.75, Vector3.new(0, .2, 0))
	else
		local m: any = Instance.new("Model")
		m.Parent = vf
		Modelo.techo(it.id, m, CFrame.new(), 1)
		cam.CFrame = CFrame.lookAt(Vector3.new(-6, 6, -12), Vector3.new(0, 1.6, 0))
	end
	cam.Parent = vf
	vf.CurrentCamera = cam
	return vf
end
local function carta(k: string, orden: number, tienda: boolean): any
	local it, d = C.Items[k] :: any, M.datos
	local rar = C.Rareza[it.rareza]
	local grande = it.tipo == "coche"
	local mio = d.tiene[k]
	local puesto = grande and d.coche == it.id or d.equipo[it.tipo] == it.id
	local b = n("TextButton", { LayoutOrder = orden, BackgroundColor3 = puesto and hex("2b3a22") or CARTA, Text = "" }, { red(12), borde(puesto and AMAR or rar, puesto and 3 or 2) })
	local alto = grande and 94 or 76
	if grande or it.tipo == "techo" then
		task.defer(function() if b.Parent then vista(b, it, OFF(4, 4), U2(1, -8, 0, alto - 4)) end end)
	elseif it.tipo == "titulo" then
		texto({ Position = OFF(6, 6), Size = U2(1, -12, 0, alto - 10), Text = it.nombre, TextWrapped = true, TextSize = 19, Font = FT, TextColor3 = rar, Parent = b })
	elseif it.color then
		local c = n("Frame", { AnchorPoint = Vector2.new(.5, 0), Position = U2(.5, 0, 0, 12), Size = OFF(58, 58), BackgroundColor3 = it.color2 and Color3.new(1, 1, 1) or it.color, Parent = b }, { red(it.tipo == "rin" and 29 or 14) })
		if it.color2 then n("UIGradient", { Color = ColorSequence.new(it.color, it.color2), Rotation = 45, Parent = c }) end
		if it.anim then n("UIGradient", { Color = ColorSequence.new({ ColorSequenceKeypoint.new(0, hex("ff3b2a")), ColorSequenceKeypoint.new(.33, hex("ffd21f")), ColorSequenceKeypoint.new(.66, hex("2fb24a")), ColorSequenceKeypoint.new(1, hex("8b3dff")) }), Rotation = 30, Parent = c }) c.BackgroundColor3 = Color3.new(1, 1, 1) end
		if it.tipo == "rin" then
			n("Frame", { AnchorPoint = Vector2.new(.5, .5), Position = ESC(.5, .5), Size = ESC(.72, .72), BackgroundColor3 = FONDO, Parent = c }, { red(29) })
			for q = 1, math.min(it.rayos, 14) do n("Frame", { AnchorPoint = Vector2.new(.5, .5), Position = ESC(.5, .5), Size = OFF(it.rayos % 2 == 0 and 44 or 5, it.rayos % 2 == 0 and 4 or 0), Rotation = q * 360 / it.rayos, BackgroundColor3 = it.color, Parent = c }) if it.rayos % 2 == 1 then local a = q / it.rayos * 2 * math.pi n("Frame", { AnchorPoint = Vector2.new(.5, .5), Position = U2(.5, math.cos(a) * 11, .5, math.sin(a) * 11), Size = OFF(22, 5), Rotation = math.deg(a), BackgroundColor3 = it.color, Parent = c }) end end
		end
		if it.material and it.tipo == "pintura" then texto({ AnchorPoint = Vector2.new(1, 0), Position = U2(1, -8, 0, 6), Size = OFF(20, 20), Text = "✨", TextSize = 14, Parent = b }) end
	else
		texto({ Position = OFF(0, 10), Size = U2(1, 0, 0, 60), Text = it.tipo == "claxon" and "📣" or "🎉", TextSize = 40, Parent = b })
	end
	texto({ Position = OFF(6, alto), Size = U2(1, -12, 0, 18), Text = it.tipo == "titulo" and C.RarezaNombre[it.rareza] or it.nombre, TextSize = 13, TextTruncate = Enum.TextTruncate.AtEnd, Parent = b })
	if grande then
		for i, s in { { "VEL", it.vel }, { "ACE", it.acel }, { "AGA", it.agarre } } do
			texto({ Position = U2(0, 8, 0, alto + 9 + i * 12), Size = OFF(28, 10), Text = s[1], TextSize = 10, TextColor3 = GRIS, TextXAlignment = Enum.TextXAlignment.Left, Parent = b })
			n("Frame", { Position = U2(0, 38, 0, alto + 11 + i * 12), Size = U2(1, -48, 0, 6), BackgroundColor3 = CARTA2, Parent = b }, { red(3), n("Frame", { Size = ESC(math.min(s[2] / 12, 1), 1), BackgroundColor3 = rar }, { red(3) }) })
		end
	end
	local t, bg = "🪙 " .. miles(it.precio), CARTA2
	if puesto then t, bg = "PUESTO", AMAR elseif mio then t, bg = "Usar", VERDE elseif it.secreto then t = "🔒 Código" elseif it.pase then t = "👑 " .. string.upper(it.pase) elseif it.nivel and d.nivel < it.nivel then t = "🔒 Nivel " .. it.nivel end
	n("TextLabel", { AnchorPoint = Vector2.new(0, 1), Position = U2(0, 6, 1, -6), Size = U2(1, -12, 0, 24), BackgroundColor3 = bg, Text = t, TextSize = 13, TextColor3 = puesto and TINTA or Color3.new(1, 1, 1), Parent = b }, { red(7) })
	clic(b, function()
		if mio then pide("equipar", k) elseif it.pase then M.abre("robux") elseif it.secreto then M.abre("regalos") else M.confirma(it) end
	end)
	b.Parent = cuerpo
	return b
end
-- confirmar compra
local conf = n("Frame", { Name = "Confirma", AnchorPoint = Vector2.new(.5, .5), Position = ESC(.5, .5), Size = OFF(330, 210), BackgroundColor3 = CARTA, Visible = false, ZIndex = 30, Parent = gui }, { red(14), borde(AMAR, 3) })
function M.confirma(it: any)
	for _, h in conf:GetChildren() do if h:IsA("GuiObject") then h:Destroy() end end
	texto({ Position = OFF(12, 14), Size = U2(1, -24, 0, 30), Font = FT, TextSize = 28, TextColor3 = C.Rareza[it.rareza], Text = it.nombre, Parent = conf })
	texto({ Position = OFF(12, 48), Size = U2(1, -24, 0, 60), TextWrapped = true, Font = FN, TextSize = 16, Text = C.RarezaNombre[it.rareza] .. "\n¿Comprar por " .. miles(it.precio) .. " monedas?", Parent = conf })
	clic(n("TextButton", { Position = U2(0, 14, 1, -62), Size = U2(.5, -20, 0, 48), BackgroundColor3 = CARTA2, Text = "No", TextSize = 18, Parent = conf }, { red(10) }), function() conf.Visible = false end)
	clic(n("TextButton", { Position = U2(.5, 6, 1, -62), Size = U2(.5, -20, 0, 48), BackgroundColor3 = VERDE, Text = "Comprar", TextSize = 18, Parent = conf }, { red(10) }), function() conf.Visible = false pide("comprar", it.clave) end)
	conf.Visible = true
end

local pag: { [string]: () -> () } = {}
function pag.tienda()
	titulo.Text = "TIENDA"
	pestanas(C.Tipos, M.tab, function(t) M.tab = t cuerpo.CanvasPosition = Vector2.zero M.pinta() end)
	limpia(M.tab == "coche" and Vector2.new(168, 184) or Vector2.new(124, 126))
	turno += 1
	local yo_, i = turno, 0
	task.spawn(function()
		for _, k in C.Orden do
			local it = C.Items[k] :: any
			if it.tipo == M.tab then
				i += 1
				if turno ~= yo_ then return end
				carta(k, i, true)
				if i % 5 == 0 then task.wait() end
			end
		end
	end)
end
local precios: { [number]: string } = {}
local function precio(p: any, tipo: any, et: any)
	if p.id == 0 then et.Text = "Próximamente" return end
	if precios[p.id] then et.Text = precios[p.id] return end
	et.Text = "Comprar"
	task.spawn(function()
		local ok, i = pcall(function() return MS:GetProductInfo(p.id, tipo) end)
		if ok and i and i.PriceInRobux then precios[p.id] = "R$ " .. miles(i.PriceInRobux) if et.Parent then et.Text = precios[p.id] end end
	end)
end
function pag.garaje()
	titulo.Text = "GARAJE"
	pestanas({ { "mejora", "Mejoras" }, { "mio", "Lo que tengo" } }, M.tab == "mio" and "mio" or "mejora", function(t) M.tab = t M.pinta() end)
	local d = M.datos
	if M.tab == "mio" then
		limpia(Vector2.new(168, 184))
		turno += 1
		local yo_, i = turno, 0
		task.spawn(function() for _, k in C.Orden do if d.tiene[k] then i += 1 if turno ~= yo_ then return end carta(k, i, false) if i % 5 == 0 then task.wait() end end end end)
		return
	end
	M.tab = "mejora"
	limpia()
	local it = C.Items["coche:" .. d.coche] :: any
	local cab = n("Frame", { Size = U2(1, -8, 0, 120), Parent = cuerpo }, { red(12) })
	vista(cab, it, OFF(6, 4), OFF(190, 112))
	texto({ Position = OFF(206, 16), Size = U2(1, -214, 0, 34), Font = FT, TextSize = 30, TextColor3 = C.Rareza[it.rareza], TextXAlignment = Enum.TextXAlignment.Left, Text = it.nombre, Parent = cab })
	texto({ Position = OFF(206, 52), Size = U2(1, -214, 0, 44), Font = FN, TextSize = 14, TextColor3 = GRIS, TextWrapped = true, TextXAlignment = Enum.TextXAlignment.Left, Text = "Clase A: con monedas, solo para este coche.\nClase B: con Robux, +3 niveles en todos tus coches.", Parent = cab })
	for i, u in C.Mejoras do
		local nv = (d.mejoras[d.coche] or {})[u[1]] or 0
		local p = C.MejoraPrecio[nv + 1]
		local esB = yo:GetAttribute("Pase_B_" .. u[1]) == true
		local f = n("Frame", { LayoutOrder = i, Size = U2(1, -8, 0, 62), Parent = cuerpo }, { red(12) })
		texto({ Position = OFF(8, 0), Size = OFF(38, 62), Text = u[4], TextSize = 26, Parent = f })
		texto({ Position = OFF(50, 6), Size = U2(1, -330, 0, 20), Text = u[2], TextSize = 16, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = f })
		texto({ Position = OFF(50, 25), Size = U2(1, -330, 0, 15), Text = u[3], TextSize = 12, Font = FN, TextColor3 = GRIS, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = f })
		for q = 1, 5 + C.CLASE_B do n("Frame", { Position = OFF(50 + (q - 1) * 21 + (q > 5 and 8 or 0), 46), Size = OFF(18, 8), BackgroundColor3 = q > 5 and (esB and hex("3a8bff") or hex("1b2738")) or q <= nv and AMAR or CARTA2, Parent = f }, { red(3) }) end
		clic(n("TextButton", { AnchorPoint = Vector2.new(1, .5), Position = U2(1, -140, .5, 0), Size = OFF(126, 46), BackgroundColor3 = p and VERDE or CARTA2, Text = p and "Clase A\n🪙 " .. miles(p) or "Clase A\nMÁXIMO", TextSize = 13, Parent = f }, { red(9) }), function() if p then pide("mejorar", u[1]) end end)
		local bb = n("TextButton", { AnchorPoint = Vector2.new(1, .5), Position = U2(1, -8, .5, 0), Size = OFF(126, 46), BackgroundColor3 = esB and CARTA2 or hex("2464d6"), Text = "", Parent = f }, { red(9), texto({ Position = OFF(0, 5), Size = U2(1, 0, 0, 18), Text = "Clase B", TextSize = 13 }), texto({ Name = "P", Position = OFF(0, 22), Size = U2(1, 0, 0, 18), TextSize = 13, Text = "Ya la tienes" }) })
		if not esB then for _, q in E.Pases do if q.clave == "B_" .. u[1] then precio(q, Enum.InfoType.GamePass, bb.P) end end end
		clic(bb, function() if not esB then pide("robux", "B_" .. u[1]) end end)
	end
end
function pag.robux()
	titulo.Text = "MONEDAS Y PASES"
	pestanas({}, "", function() end)
	limpia(Vector2.new(206, 150))
	local d = M.datos
	local i = 0
	local function c(p: any, desc: string, tipo: any, ya: boolean)
		i += 1
		local b = n("TextButton", { LayoutOrder = i, BackgroundColor3 = CARTA, Parent = cuerpo }, { red(12), borde(tipo == Enum.InfoType.GamePass and C.Rareza[4] or AMAR, 2), n("UIGradient", { Color = ColorSequence.new(Color3.new(1, 1, 1), hex("9aa0aa")), Rotation = 90 }) })
		texto({ Position = OFF(0, 6), Size = U2(1, 0, 0, 38), Text = p.icono, TextSize = 32, Parent = b })
		texto({ Position = OFF(6, 44), Size = U2(1, -12, 0, 20), Text = p.nombre, TextSize = 15, TextScaled = false, TextTruncate = Enum.TextTruncate.AtEnd, Parent = b })
		texto({ Position = OFF(8, 64), Size = U2(1, -16, 0, 44), Text = desc, Font = FN, TextSize = 13, TextColor3 = GRIS, TextWrapped = true, Parent = b })
		local e = n("TextLabel", { AnchorPoint = Vector2.new(0, 1), Position = U2(0, 8, 1, -8), Size = U2(1, -16, 0, 30), BackgroundColor3 = ya and CARTA2 or VERDE, TextSize = 15, Parent = b }, { red(8) })
		if ya then e.Text = "Ya lo tienes" else precio(p, tipo, e) end
		clic(b, function() if not ya then pide("robux", p.clave) end end)
	end
	for _, p in E.Productos do
		local q: any = p
		local desc = q.monedas and not q.items and miles(q.monedas) .. " monedas" or q.doble and "Lo que ganes vale el doble" or q.items and "5,000 monedas, cresta de llamas, neón verde y estela de fuego. Una sola vez" or "30 premios especiales esta temporada"
		c(q, desc, Enum.InfoType.Product, q.unica and d.unicas[q.clave] or q.pase and d.pase.premium or false)
	end
	for _, p in E.Pases do c(p, p.desc, Enum.InfoType.GamePass, yo:GetAttribute("Pase_" .. p.clave) == true) end
end
local function renglon(i: number, a: string, b: string, k: number, boton: string, activo: boolean, f: () -> ())
	local r = n("Frame", { LayoutOrder = i, Size = U2(1, -8, 0, 60), Parent = cuerpo }, { red(12) })
	texto({ Position = OFF(14, 8), Size = U2(1, -170, 0, 22), Text = a, TextSize = 16, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = r })
	texto({ Position = OFF(14, 28), Size = U2(1, -170, 0, 16), Text = b, Font = FN, TextSize = 13, TextColor3 = GRIS, TextXAlignment = Enum.TextXAlignment.Left, Parent = r })
	n("Frame", { Position = U2(0, 14, 1, -11), Size = U2(1, -176, 0, 5), BackgroundColor3 = CARTA2, Parent = r }, { red(3), n("Frame", { Size = ESC(math.clamp(k, 0, 1), 1), BackgroundColor3 = AMAR }, { red(3) }) })
	clic(n("TextButton", { AnchorPoint = Vector2.new(1, .5), Position = U2(1, -10, .5, 0), Size = OFF(136, 42), BackgroundColor3 = activo and VERDE or CARTA2, TextColor3 = activo and Color3.new(1, 1, 1) or GRIS, Text = boton, Parent = r }, { red(9) }), f)
end
local codigo: any = nil
function pag.misiones()
	titulo.Text = "MISIONES DE HOY"
	pestanas({}, "", function() end)
	limpia()
	for i, m in M.datos.misiones do
		renglon(i, m.txt, ("%d de %d"):format(m.n, m.meta), m.n / m.meta, m.cobrada and "Cobrada" or "🪙 " .. m.premio, not m.cobrada and m.n >= m.meta, function() pide("mision", i) end)
	end
	local e = M.datos.est
	local t = texto({ LayoutOrder = 9, Size = U2(1, -8, 0, 60), Text = ("Rondas jugadas: %d     Ganadas: %d     Monedas en total: %s"):format(e.jugadas, e.ganadas, miles(e.monedasTotal)), TextWrapped = true, TextColor3 = GRIS, Parent = cuerpo })
	t.Font = FN
end
function pag.regalos()
	titulo.Text = "REGALOS Y CÓDIGOS"
	pestanas({}, "", function() end)
	limpia()
	local d = M.datos
	local f = n("Frame", { LayoutOrder = 1, Size = U2(1, -8, 0, 60), Parent = cuerpo }, { red(12) })
	codigo = n("TextBox", { Position = OFF(10, 9), Size = U2(1, -166, 0, 42), BackgroundColor3 = CARTA2, PlaceholderText = "Escribe un código", PlaceholderColor3 = GRIS, ClearTextOnFocus = false, TextSize = 17, Parent = f }, { red(9) })
	clic(n("TextButton", { AnchorPoint = Vector2.new(1, .5), Position = U2(1, -10, .5, 0), Size = OFF(136, 42), BackgroundColor3 = VERDE, Text = "Canjear", Parent = f }, { red(9) }), function() local t = codigo.Text if t ~= "" then pide("codigo", t) end end)
	local r = d.diario
	renglon(2, "Regalo de cada día", ("Racha: %d de 7 días"):format(r.racha), r.racha / 7, r.puede and "🎁 " .. E.Diario[r.racha % 7 + 1] or "Mañana", r.puede, function() pide("diario") end)
	for i, g in E.Regalos do
		local ya = d.regalos.n >= i
		renglon(2 + i, ("Juega %d minutos hoy"):format(g.min), ("Llevas %d min"):format(d.regalos.seg // 60), d.regalos.seg / (g.min * 60), ya and "Cobrado" or "🪙 " .. g.monedas, d.regalos.n == i - 1 and d.regalos.seg >= g.min * 60, function() pide("regalo") end)
	end
end
function pag.pase()
	titulo.Text = "PASE · TEMPORADA " .. E.TEMPORADA
	pestanas({}, "", function() end)
	limpia()
	local d = M.datos
	local p = d.pase
	local nv = p.xp // 100
	renglon(0, "Nivel del pase: " .. math.min(nv, 30), ("%d de 100 para el siguiente. Juega rondas para subir."):format(p.xp % 100), p.xp % 100 / 100, p.premium and "Premium ✔" or "🎟️ Premium", not p.premium, function() if not p.premium then pide("robux", "pase") end end)
	for i, q in C.Pase do
		local f = n("Frame", { LayoutOrder = i, Size = U2(1, -8, 0, 50), BackgroundColor3 = i <= nv and CARTA or hex("1a1d22"), Parent = cuerpo }, { red(10) })
		texto({ Size = OFF(52, 50), Text = tostring(i), Font = FT, TextSize = 26, TextColor3 = i <= nv and AMAR or GRIS, Parent = f })
		for col, v in { g = q.gratis, p = q.premium } :: { [string]: any } do
			local pr = col == "p"
			local ya = (pr and p.p or p.g)[tostring(i)]
			local listo = i <= nv and not ya and (not pr or p.premium)
			local nom = type(v) == "number" and "🪙 " .. miles(v) or (C.Items[v] :: any).nombre
			clic(n("TextButton", { Position = pr and U2(.5, 30, 0, 5) or OFF(58, 5), Size = U2(.5, -38, 0, 40), BackgroundColor3 = listo and VERDE or CARTA2, TextColor3 = ya and GRIS or Color3.new(1, 1, 1), Text = (ya and "✔ " or pr and not p.premium and "🔒 " or "") .. (pr and "Premium: " or "Gratis: ") .. nom, TextSize = 14, TextTruncate = Enum.TextTruncate.AtEnd, Parent = f }, { red(8), margen(6, 0) }), function() pide("pase", i, col) end)
		end
	end
end
M.ajustes = { musica = .5, efectos = 1, giro = 1 }
function M.aplica() Visual.efectos = M.ajustes.efectos Manejo.sens = M.ajustes.giro if M.musica then M.musica.Volume = M.ajustes.musica * .5 end end
function pag.ajustes()
	titulo.Text = "AJUSTES"
	pestanas({}, "", function() end)
	limpia()
	for i, q in { { "musica", "Música", 1 }, { "efectos", "Sonidos", 1 }, { "giro", "Sensibilidad del volante", 2 } } do
		local k = q[1]
		local f = n("Frame", { LayoutOrder = i, Size = U2(1, -8, 0, 56), Parent = cuerpo }, { red(12) })
		texto({ Position = OFF(14, 0), Size = U2(1, -230, 1, 0), Text = q[2], TextSize = 17, TextXAlignment = Enum.TextXAlignment.Left, Parent = f })
		local v = texto({ AnchorPoint = Vector2.new(1, .5), Position = U2(1, -66, .5, 0), Size = OFF(70, 40), TextSize = 17, Text = math.floor(M.ajustes[k] * 100 + .5) .. "%", Parent = f })
		for s, tx in { [-1] = "−", [1] = "+" } do
			clic(n("TextButton", { AnchorPoint = Vector2.new(1, .5), Position = U2(1, s > 0 and -12 or -142, .5, 0), Size = OFF(48, 40), BackgroundColor3 = CARTA2, Text = tx, TextSize = 24, Parent = f }, { red(9) }), function()
				M.ajustes[k] = math.clamp(math.floor((M.ajustes[k] + s * .1) * 10 + .5) / 10, 0, q[3])
				v.Text = math.floor(M.ajustes[k] * 100 + .5) .. "%"
				M.aplica()
				M.sucio = os.clock()
			end)
		end
	end
	local no = yo:GetAttribute("SinRondas") == true
	renglon(5, "Entrar a las rondas", no and "Solo paseas por el valle" or "Juegas en cada ronda", no and 0 or 1, no and "Entrar" or "Solo pasear", true, function() pide("rondas", no) task.wait(.2) M.pinta() end)
	renglon(6, "Regresar a la plaza", "Te lleva al centro del valle", 0, "Regresar", true, function() pide("casa") M.cierra() end)
	texto({ LayoutOrder = 7, Size = U2(1, -8, 0, 50), Font = FN, TextSize = 13, TextColor3 = GRIS, TextWrapped = true, Text = "Teclado: W A S D, Espacio freno de mano, Shift nitro, R enderezar, C cámara, H claxon.  Control: gatillos, palanca, A freno de mano, R1 nitro, Y enderezar, X claxon, B cámara.", Parent = cuerpo })
end
function pag.top()
	titulo.Text = "LOS MEJORES"
	pestanas({}, "", function() end)
	limpia()
	local yo_ = M.pagina
	task.spawn(function()
		local ok, l = M.pide("tabla")
		if M.pagina ~= yo_ then return end
		if not ok or type(l) ~= "table" or #l == 0 then texto({ Size = U2(1, -8, 0, 60), Text = "Todavía no hay nadie en la tabla.", TextColor3 = GRIS, Parent = cuerpo }) return end
		for i, q in l do
			local f = n("Frame", { LayoutOrder = i, Size = U2(1, -8, 0, 44), Parent = cuerpo }, { red(10) })
			texto({ Size = OFF(56, 44), Font = FT, TextSize = 26, TextColor3 = i <= 3 and AMAR or GRIS, Text = tostring(i), Parent = f })
			texto({ Position = OFF(62, 0), Size = U2(1, -240, 1, 0), Text = q[1], TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = f })
			texto({ AnchorPoint = Vector2.new(1, 0), Position = U2(1, -14, 0, 0), Size = OFF(170, 44), Text = "🪙 " .. miles(q[2]), TextColor3 = AMAR, TextXAlignment = Enum.TextXAlignment.Right, Parent = f })
		end
	end)
end
function M.pinta() if M.pagina and M.datos then mon2.Text = "🪙 " .. miles(M.datos.monedas) pag[M.pagina]() end end
function M.abre(p: string)
	if not M.datos then return end
	if M.pagina == p then M.cierra() return end
	if p == "tienda" and not C.Tipos[table.find({ "coche", "pintura", "rin", "techo", "estela", "luz", "humo", "claxon", "festejo", "titulo" }, M.tab) or 99] then M.tab = "coche" end
	M.pagina = p
	Manejo.menu = true
	conf.Visible = false
	velo.Visible = true
	cuerpo.CanvasPosition = Vector2.zero
	M.pinta()
end
local puntos: { [string]: any } = {}
for i, b in { { "tienda", "🛒", "Tienda" }, { "garaje", "🔧", "Garaje" }, { "misiones", "📋", "Misión" }, { "pase", "🎟️", "Pase" }, { "regalos", "🎁", "Regalos" }, { "top", "🏆", "Top" }, { "ajustes", "⚙️", "Ajustes" } } do
	local q = n("TextButton", { Name = b[1], LayoutOrder = i, Size = OFF(41, 46), BackgroundColor3 = FONDO, Parent = botones }, { red(10), texto({ Size = U2(1, 0, 0, 28), Position = OFF(0, 1), Text = b[2], TextSize = 20 }), texto({ Position = U2(0, 0, 1, -16), Size = U2(1, 0, 0, 14), Text = b[3], TextSize = 9, TextColor3 = GRIS }) })
	puntos[b[1]] = n("Frame", { AnchorPoint = Vector2.new(1, 0), Position = U2(1, 2, 0, -2), Size = OFF(12, 12), BackgroundColor3 = ROJO, Visible = false, Parent = q }, { red(6) })
	clic(q, function() M.abre(b[1]) end)
end
clic(monBtn, function() M.abre("robux") end)

function M.recibe(d: any)
	local antes = M.datos
	M.datos = d
	d.pb = ""
	for _, p in E.Pases do if yo:GetAttribute("Pase_" .. p.clave) then d.pb ..= p.clave end end
	monBtn.Text = "🪙 " .. miles(d.monedas)
	nivel.T.Text = "Nivel " .. d.nivel
	nivel.B.L.Size = ESC(math.clamp(d.xp / d.falta, 0, 1), 1)
	if not antes then for k, v in d.ajustes do M.ajustes[k] = v end M.aplica() end
	if antes and d.nivel > antes.nivel then M.aviso("⬆️ ¡Subiste a nivel " .. d.nivel .. "! +150 monedas", "oro") end
	local mi = false
	for _, m in d.misiones do if not m.cobrada and m.n >= m.meta then mi = true end end
	puntos.misiones.Visible = mi
	local g = E.Regalos[d.regalos.n + 1]
	puntos.regalos.Visible = d.diario.puede or g ~= nil and d.regalos.seg >= g.min * 60
	local pa = false
	for i = 1, math.min(d.pase.xp // 100, 30) do if not d.pase.g[tostring(i)] or d.pase.premium and not d.pase.p[tostring(i)] then pa = true end end
	puntos.pase.Visible = pa
	if M.pagina and M.pagina ~= "ajustes" and M.pagina ~= "top" then
		mon2.Text = "🪙 " .. miles(d.monedas)
		-- solo vuelve a pintar si cambió algo que se ve
		local function huella(x: any): string local c = 0 for _ in x.tiene do c += 1 end local s = { c, x.coche, x.pb } for _, t in C.Tipos do table.insert(s, tostring(x.equipo[t[1]])) end for _, u in C.Mejoras do table.insert(s, tostring((x.mejoras[x.coche] or {})[u[1]])) end for _, m in x.misiones do table.insert(s, m.n .. tostring(m.cobrada)) end table.insert(s, x.regalos.n .. tostring(x.diario.puede) .. x.pase.xp .. tostring(x.pase.premium)) for k in x.pase.g do table.insert(s, k) end for k in x.pase.p do table.insert(s, k .. "p") end for k in x.unicas do table.insert(s, k) end return table.concat(s, "|") end
		if not antes or huella(antes) ~= huella(d) then
			if not (M.pagina == "regalos" and codigo and codigo:IsFocused()) then
				local pos = cuerpo.CanvasPosition
				M.pinta()
				task.delay(.15, function() cuerpo.CanvasPosition = pos end)
			end
		end
	end
end

-- ---------- rondas ----------
local voto = n("Frame", { Name = "Voto", AnchorPoint = Vector2.new(.5, 1), Position = U2(.5, 0, 1, -8), Size = OFF(424, 118), BackgroundTransparency = 1, Visible = false, Parent = gui }, { n("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Center, Padding = UDim.new(0, 5), SortOrder = Enum.SortOrder.LayoutOrder }) })
local fin = n("Frame", { Name = "Fin", AnchorPoint = Vector2.new(.5, .5), Position = ESC(.5, .57), Size = OFF(400, 226), BackgroundColor3 = FONDO, BackgroundTransparency = .08, Visible = false, Parent = gui }, { red(14), borde(AMAR, 2) })
local elegido, llaveV, llaveF = 0, "", nil :: any
function M.rondaCambia(e: any)
	M.ronda = e
	local a, b = "Valle libre", "Siguiente ronda en " .. e.t .. " s"
	if e.fase == "voto" then a, b = "🗳️ Vota el modo", e.t .. " s" elseif e.fase == "cuenta" then a, b = e.icono .. " " .. e.nombre, e.desc elseif e.fase == "juego" then a, b = e.icono .. " " .. e.nombre .. "  ·  " .. ("%d:%02d"):format(e.t // 60, e.t % 60), e.texto or yo:GetAttribute("Avance") or ("Quedan " .. e.vivos) elseif e.fase == "fin" then a, b = e.icono .. " " .. e.nombre, "Resultados" end
	estado.A.Text, estado.B.Text = a, b
	estado.B.TextScaled = e.fase == "cuenta"
	cuenta.Visible = e.fase == "cuenta"
	if cuenta.Visible then cuenta.Text = e.t <= 3 and tostring(e.t) or "¿Listos?" if e.t <= 3 then Visual.suena("moneda", .5, .5) end end
	voto.Visible = e.fase == "voto" and not yo:GetAttribute("SinRondas")
	veloc.Visible = not voto.Visible
	if e.fase == "voto" then
		local ll = ""
		for _, o in e.ops do ll ..= o.id end
		if ll ~= llaveV then
			llaveV, elegido = ll, 0
			for _, h in voto:GetChildren() do if h:IsA("GuiObject") then h:Destroy() end end
			for i, o in e.ops do
				local c = n("TextButton", { Name = "V" .. i, LayoutOrder = i, Size = OFF(138, 118), BackgroundColor3 = FONDO, BackgroundTransparency = .05, Parent = voto }, { red(12), borde(CARTA2, 3), texto({ Position = OFF(0, 3), Size = U2(1, 0, 0, 24), Text = o.icono, TextSize = 20 }), texto({ Position = OFF(3, 27), Size = U2(1, -6, 0, 17), Text = o.nombre, TextSize = 14 }), texto({ Position = OFF(6, 45), Size = U2(1, -12, 0, 48), Text = o.desc, Font = FN, TextSize = 10, TextWrapped = true, TextColor3 = GRIS }), texto({ Name = "N", Position = U2(0, 0, 1, -26), Size = U2(1, 0, 0, 22), TextSize = 14, TextColor3 = AMAR }) })
				clic(c, function() elegido = i M.pide("votar", i) for k = 1, 3 do local q = voto:FindFirstChild("V" .. k) if q then q.UIStroke.Color = k == i and AMAR or CARTA2 end end end)
			end
		end
		for i, o in e.ops do local c = voto:FindFirstChild("V" .. i) if c then c.N.Text = o.votos .. (o.votos == 1 and " voto" or " votos") end end
	else llaveV = "" end
	fin.Visible = e.fase == "fin"
	if e.fase == "fin" and llaveF ~= e.tabla[1] then
		llaveF = e.tabla[1]
		for _, h in fin:GetChildren() do if h:IsA("GuiObject") then h:Destroy() end end
		texto({ Position = OFF(0, 8), Size = U2(1, 0, 0, 34), Font = FT, TextSize = 30, TextColor3 = AMAR, Text = "RESULTADOS", Parent = fin })
		local sale = 0
		for i, q in e.tabla do
			local soy = q.id == yo.UserId
			if i <= 5 or soy then
				sale += 1
				local y = 46 + (math.min(sale, 6) - 1) * 29
				local f = n("Frame", { Position = OFF(12, y), Size = U2(1, -24, 0, 26), BackgroundColor3 = soy and hex("3d3a14") or CARTA, Parent = fin }, { red(7) })
				texto({ Size = OFF(40, 26), Text = q.gano and "🏆" or q.lugar .. "º", TextSize = 15, Parent = f })
				texto({ Position = OFF(46, 0), Size = U2(1, -150, 1, 0), Text = q.nombre, TextXAlignment = Enum.TextXAlignment.Left, TextTruncate = Enum.TextTruncate.AtEnd, Parent = f })
				texto({ AnchorPoint = Vector2.new(1, 0), Position = U2(1, -10, 0, 0), Size = OFF(100, 26), Text = "+" .. q.gana .. " 🪙", TextColor3 = AMAR, TextXAlignment = Enum.TextXAlignment.Right, Parent = f })
			end
		end
	end
end

-- ---------- controles táctiles ----------
local tact = n("Frame", { Name = "Tactil", Size = ESC(1, 1), BackgroundTransparency = 1, Visible = false, ZIndex = 0, Parent = gui })
local function boton(k: string, tx: string, pos: UDim2, an: Vector2, t: number, col: Color3)
	local b = n("TextButton", { Name = k, AnchorPoint = an, Position = pos, Size = OFF(t, t), BackgroundColor3 = col, BackgroundTransparency = .35, Text = tx, TextSize = #tx > 4 and t * .24 or t * .3, AutoButtonColor = false, Parent = tact }, { red(t // 4) })
	local dedo: any = nil
	local tq: any = Manejo.toque
	b.InputBegan:Connect(function(i: any) if i.UserInputType == Enum.UserInputType.Touch or i.UserInputType == Enum.UserInputType.MouseButton1 then dedo = i tq[k] = true b.BackgroundTransparency = .05 end end)
	local function suelta(i: any) if i == dedo then dedo = nil tq[k] = false b.BackgroundTransparency = .35 end end
	b.InputEnded:Connect(suelta)
	UIS.InputEnded:Connect(suelta)
end
boton("izq", "◀", U2(0, 16, 1, -16), Vector2.new(0, 1), 84, CARTA2)
boton("der", "▶", U2(0, 110, 1, -16), Vector2.new(0, 1), 84, CARTA2)
boton("gas", "GAS", U2(1, -16, 1, -16), Vector2.new(1, 1), 92, VERDE)
boton("freno", "FRENO", U2(1, -118, 1, -16), Vector2.new(1, 1), 72, ROJO)
boton("mano", "✋", U2(1, -126, 1, -98), Vector2.new(1, 1), 56, CARTA2)
boton("nitro", "🔥", U2(1, -26, 1, -118), Vector2.new(1, 1), 70, hex("ff6a13"))
local extra = n("Frame", { Name = "Extra", AnchorPoint = Vector2.new(1, 0), Position = U2(1, -8, 0, 4), Size = OFF(156, 44), BackgroundTransparency = 1, Parent = gui }, { n("UIListLayout", { FillDirection = Enum.FillDirection.Horizontal, HorizontalAlignment = Enum.HorizontalAlignment.Right, Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder }) })
function M.vista() Manejo.vista = Manejo.vista % 3 + 1 end
for i, q in { { "📷", M.vista }, { "📣", function() M.claxon() end }, { "🔄", Manejo.volver } } do clic(n("TextButton", { LayoutOrder = i, Size = OFF(44, 44), BackgroundColor3 = FONDO, BackgroundTransparency = .15, Text = q[1], TextSize = 20, Parent = extra }, { red(11) }), q[2]) end
local function tactil()
	local t = UIS.TouchEnabled and UIS:GetLastInputType() ~= Enum.UserInputType.Gamepad1 and UIS:GetLastInputType() ~= Enum.UserInputType.Keyboard
	tact.Visible = t and not velo.Visible
end
UIS.LastInputTypeChanged:Connect(tactil)
velo:GetPropertyChangedSignal("Visible"):Connect(function() tactil() local tq: any = Manejo.toque for k in tq do tq[k] = false end end)
tactil()
function M.paso()
	veloc.V.Text = tostring(math.floor(math.abs(Manejo.vel) * 1.1 + .5))
	local m, c = yo:GetAttribute("Meta"), Manejo.coche
	veloc.D.Text = m and c and c:FindFirstChild("Chasis") and "📍 " .. math.floor((m - c.Chasis.Position).Magnitude * .28) .. " m" or ""
	local fi = Manejo.fis
	local hay = fi ~= nil and fi.nivNitro > 0
	nbar.Visible = hay and veloc.Visible
	tact.nitro.Visible = hay
	if hay then nbar.L.Size = ESC(math.clamp(fi.nitro, 0, 1), 1) nbar.L.BackgroundColor3 = fi.nitro > .12 and (yo:GetAttribute("Pase_B_nitro") and hex("3a8bff") or hex("ff6a13")) or GRIS end
	if M.sucio and os.clock() - M.sucio > 1.5 then M.sucio = nil M.pide("ajustes", M.ajustes) end
end
return M
