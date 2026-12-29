--!strict
-- Crea el coche de cada jugador, lo sienta y lo mueve
local rep = game:GetService("ReplicatedStorage")
local PS: any = game:GetService("PhysicsService")
local Modelo = require(rep.Fieras.Modelo)
local C = require(rep.Fieras.Catalogo)
local E = require(rep.Fieras.Economia)
local D = require(script.Parent.Datos)
local Mundo = require(script.Parent.Mundo)
local U = { de = {} :: { [any]: any }, carpeta = nil :: any }
local V, CF = Vector3.new, CFrame.new

function U.inicia()
	U.carpeta = Instance.new("Folder")
	U.carpeta.Name = "Autos"
	U.carpeta.Parent = workspace
	PS:RegisterCollisionGroup("Personas")
	PS:CollisionGroupSetCollidable("Personas", "Default", false)
	PS:CollisionGroupSetCollidable("Personas", "Personas", false)
end
function U.quita(j: any)
	local m = U.de[j]
	U.de[j] = nil
	if m then
		local h = j.Character and j.Character:FindFirstChildOfClass("Humanoid")
		if h then h.Sit = false end
		m:Destroy()
	end
end
local function dueno(j: any, m: any)
	pcall(function() if m.Parent and not m.PrimaryPart.Anchored then m.PrimaryPart:SetNetworkOwner(j) end end)
end
function U.crea(j: any, cf: CFrame?): any
	local d = D.de(j)
	local per = j.Character
	local h = per and per:FindFirstChildOfClass("Humanoid")
	local raiz = per and per:FindFirstChild("HumanoidRootPart")
	if not d or not h or not raiz or h.Health <= 0 then return nil end
	local viejo = U.de[j]
	local donde = cf or viejo and viejo.PrimaryPart and viejo.PrimaryPart.CFrame + V(0, 3, 0) or Mundo.lugar(j.UserId % 12)
	local fijo = viejo and viejo:GetAttribute("Fijo")
	U.quita(j)
	local mej = C.efectivo(d.mejoras[d.coche], function(u) return j:GetAttribute("Pase_B_" .. u) == true end)
	local m, S, arriba = Modelo.coche(d.coche, d.equipo, donde, mej)
	local ch = m.PrimaryPart
	m:SetAttribute("Dueno", j.UserId)
	m:SetAttribute("Coche", d.coche)
	for _, u in C.Mejoras do m:SetAttribute("M_" .. u[1], mej[u[1]] or 0) end
	m:SetAttribute("NitroB", j:GetAttribute("Pase_B_nitro"))
	if fijo then m:SetAttribute("Fijo", true) ch.Anchored = true end
	pcall(function() per:ScaleTo(.72) end)
	for _, p in per:GetDescendants() do
		if p:IsA("BasePart") then p.CollisionGroup = "Personas" p.Massless = true end
	end
	h.JumpHeight, h.JumpPower = 0, 0
	local s: any = Instance.new("Seat")
	s.Name = "Asiento"
	s.Size = V(1.6, .3, 1.6)
	s.Transparency, s.CanCollide, s.CanTouch, s.Massless = 1, false, false, true
	s.CFrame = ch.CFrame * CF(-S.W * .19, math.max(arriba.Y - 3.35, -S.H / 2), arriba.Z)
	local w: any = Instance.new("Weld")
	w.Part0, w.Part1, w.C0 = ch, s, ch.CFrame:ToObjectSpace(s.CFrame)
	w.Parent, s.Parent = s, m
	-- nombre y título
	local bb: any = Instance.new("BillboardGui")
	bb.Name, bb.Size, bb.StudsOffsetWorldSpace, bb.MaxDistance, bb.LightInfluence = "Nombre", UDim2.fromOffset(170, 38), V(0, arriba.Y + 4.4, 0), 170, 0
	local tl: any = Instance.new("TextLabel")
	tl.Size, tl.BackgroundTransparency, tl.RichText, tl.TextScaled = UDim2.fromScale(1, 1), 1, true, true
	tl.Font, tl.TextColor3, tl.TextStrokeTransparency = Enum.Font.GothamBold, Color3.new(1, 1, 1), .4
	local t = C.Items["titulo:" .. tostring(d.equipo.titulo)] :: any
	tl.Text = (t and '<font color="#' .. C.Rareza[t.rareza]:ToHex() .. '">' .. t.nombre .. "</font>\n" or "") .. j.DisplayName .. "  ·  Nv " .. C.nivel(d.xp)
	tl.Parent, bb.Parent = bb, ch
	local cl: any = Instance.new("Sound")
	cl.Name, cl.SoundId, cl.Volume, cl.RollOffMaxDistance = "Claxon", E.Sonidos.claxon, .9, 220
	local k = C.Items["claxon:" .. tostring(d.equipo.claxon)] :: any
	cl.PlaybackSpeed = k and k.tono or 1.6
	cl.Parent = ch
	m.Parent = U.carpeta
	U.de[j] = m
	raiz.CFrame = s.CFrame + V(0, 2, 0)
	s:Sit(h)
	dueno(j, m)
	s:GetPropertyChangedSignal("Occupant"):Connect(function()
		task.wait(.3)
		if U.de[j] == m and not s.Occupant and h.Health > 0 and m.Parent then s:Sit(h) dueno(j, m) end
	end)
	return m
end
function U.mueve(j: any, cf: CFrame, fijo: boolean?)
	local m = U.de[j]
	if not m or not m.PrimaryPart then return end
	local ch = m.PrimaryPart
	pcall(function() ch:SetNetworkOwner(nil) end)
	ch.Anchored = true
	m:PivotTo(cf)
	ch.AssemblyLinearVelocity, ch.AssemblyAngularVelocity = V(0, 0, 0), V(0, 0, 0)
	m:SetAttribute("Fijo", fijo or nil)
	if not fijo then U.suelta(j) end
end
function U.suelta(j: any)
	local m = U.de[j]
	if m and m.PrimaryPart then
		m:SetAttribute("Fijo", nil)
		m.PrimaryPart.Anchored = false
		dueno(j, m)
	end
end
function U.pos(j: any): Vector3?
	local m = U.de[j]
	return m and m.PrimaryPart and m.PrimaryPart.Position or nil
end
return U
